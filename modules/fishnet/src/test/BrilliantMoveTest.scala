package lila.fishnet

import chess.{ Ply, Position }
import chess.eval.Score
import chess.format.{ Fen, Uci }
import chess.variant.Standard

import JsonApi.Request.Evaluation
import lila.mon.extensions.*

final class BrilliantMoveTest extends munit.FunSuite:

  private def pos(fen: String): Position = Fen.read(Standard, Fen.Full(fen)).get
  private def move(uci: String): Uci = Uci(uci).get
  private def evaluation(pv: List[String], score: Option[Score] = Some(Score.cp(0))) =
    Evaluation(pv.map(move), score, None, None, None, None)

  private val whitePosition = pos("7k/7n/4p3/8/3R4/8/8/K6N w - - 0 1")
  private val whiteMove = move("d4d5")
  private val before = evaluation(List("d4d5"))
  private val after = evaluation(List("e6d5"))

  test("a sound offered rook with no equal recapture is brilliant"):
    assert(BrilliantMove(whitePosition, whiteMove, before, after, Ply(1)))

  test("requires a score, the best move, and a legal capturing principal variation"):
    assert(!BrilliantMove(whitePosition, whiteMove, before, after.copy(score = None), Ply(1)))
    assert(!BrilliantMove(whitePosition, whiteMove, before.copy(pv = Nil), after, Ply(1)))
    assert(!BrilliantMove(whitePosition, whiteMove, before, evaluation(List("h7h6")), Ply(1)))
    assert(!BrilliantMove(whitePosition, whiteMove, before, evaluation(List("e6d5", "a1a8")), Ply(1)))
    assert(!BrilliantMove(whitePosition, whiteMove, before, after.copy(score = Some(Score.cp(101))), Ply(1)))

  test("a profitable recapture is not a sacrifice"):
    val p = pos("6bk/p6n/8/2R5/3R4/8/8/K6N w - - 0 1")
    assert(!BrilliantMove(p, whiteMove, before, evaluation(List("g8d5", "c5d5")), Ply(1)))

  test("the evaluation threshold uses the mover's perspective"):
    val p = pos("k6n/8/8/3r4/8/4P3/7N/7K b - - 0 1")
    val played = move("d5d4")
    val previous = evaluation(List("d5d4"))
    assert(BrilliantMove(p, played, previous, evaluation(List("e3d4"), Some(Score.cp(100))), Ply(2)))
    assert(!BrilliantMove(p, played, previous, evaluation(List("e3d4"), Some(Score.cp(101))), Ply(2)))

  test("an already attacked piece is not a new sacrifice"):
    val p = pos("7k/b6n/4p3/8/3R4/8/8/K6N w - - 0 1")
    val played = move("d4d5")
    assert(!BrilliantMove(p, played, before, after, Ply(1)))

  test("defenders can capture by jumping over an occupied square"):
    val p = pos("7k/5q1n/4p3/8/3R4/8/8/K6N w - - 0 1")
    assert(BrilliantMove(p, whiteMove, before, evaluation(List("f7d5")), Ply(1)))

  test("pinned captures are not legal sacrifice continuations"):
    val p = pos("4k3/7n/4p3/8/3R4/8/8/K3R2N w - - 0 1")
    assert(!BrilliantMove(p, whiteMove, before, after, Ply(1)))

  test("promotion captures include the promoted piece's material gain"):
    val p = pos("7k/7n/8/8/8/8/3Rp2N/7K w - - 0 1")
    val played = move("d2d1")
    assert(BrilliantMove(p, played, evaluation(List("d2d1")), evaluation(List("e2d1r")), Ply(1)))

  test("server analysis retains a brilliant move without an alternative variation"):
    given Executor = scala.concurrent.ExecutionContextOpportunistic
    val fen = Fen.Full("7k/7n/4p3/8/3R4/8/8/K6N w - - 0 1")
    val work = Work.Analysis(
      Work.Id("workid"),
      Work.Sender(UserId("user"), None, false, false),
      Work.Game("abcd1234", Some(fen), None, Standard, "d4d5"),
      Ply(0),
      0,
      None,
      None,
      Nil,
      nowInstant,
      Some(Work.Origin.manualRequest)
    )
    val evals = List(before, after).map(JsonApi.Request.Evaluation.EvalOrSkip.Evaluated(_))
    val analysis = AnalysisBuilder(FishnetEvalCache.mock)(Client.offline, work, None, evals)
      .await(1.second, "brilliant analysis")
    assert(analysis.infos.head.brilliant)
    assertEquals(analysis.advices.head.judgment, lila.tree.Advice.Judgement.Brilliant)
    assertEquals(analysis.infos.head.variation, Nil)

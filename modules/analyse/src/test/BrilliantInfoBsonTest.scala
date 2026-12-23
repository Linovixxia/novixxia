package lila.analyse

import chess.Ply
import chess.eval.{ Score, WhiteScore }
import chess.format.pgn.SanStr
import lila.tree.{ Advice, Analysis, Engine, Eval, Info }

final class BrilliantInfoBsonTest extends munit.FunSuite:

  test("brilliant markers round-trip without changing older analyses"):
    val plain = Info(Ply(1), Eval(Some(WhiteScore.fromWhite(Score.cp(20))), None), Nil)
    val brilliant = Info(Ply(2), Eval(Some(WhiteScore.fromWhite(Score.cp(-10))), None), Nil, true)
    val withVariation = Info(Ply(3), Eval(Some(WhiteScore.fromWhite(Score.cp(50))), None), List(SanStr("Rd4")))
    val infos = List(plain, brilliant, withVariation)
    val encoded = AnalyseBsonHandlers.InfoBson.encodeList(infos)
    assertEquals(AnalyseBsonHandlers.InfoBson.decodeList(encoded, Ply(0)), Some(infos))
    assertEquals(AnalyseBsonHandlers.InfoBson.decodeList("20", Ply(0)), Some(List(plain)))

  test("a brilliant move without an alternative receives a glyph and comment"):
    val info = Info(Ply(1), Eval(Some(WhiteScore.fromWhite(Score.cp(20))), None), Nil, true)
    val analysis = Analysis(Analysis.Id(GameId("abcd1234")), None, List(info), Ply(0), nowInstant, Engine.unknown)
    val advice = analysis.advices.head
    assertEquals(advice.judgment, Advice.Judgement.Brilliant)
    assertEquals(advice.judgment.glyph.symbol, "!!")
    assert(!advice.makeComment(false).value.contains("was best"))

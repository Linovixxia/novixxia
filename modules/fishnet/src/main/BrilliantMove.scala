package lila.fishnet

import chess.{ Bishop, King, Knight, Move, Pawn, Ply, Position, Queen, Role, Rook, Square }
import chess.eval.{ Score, WhiteScore }
import chess.format.Uci

import JsonApi.Request.Evaluation

// A bounded, same-square exchange heuristic, not a proof of a forced sacrifice.
private[fishnet] object BrilliantMove:

  def apply(
      position: Position,
      played: Uci,
      before: Evaluation,
      after: Evaluation,
      ply: Ply
  ): Boolean =
    val acceptable = after.score.exists: score =>
      WhiteScore(score, ply.turn).pov(position.color) match
        case Score.Cp(cp) => cp.centipawns >= -100
        case Score.Mate(mate) => mate.positive
        case Score.MateGiven => true
    if !(position.variant.standard || position.variant.fromPosition) ||
      !acceptable || !before.score.isDefined || !before.cappedPv.headOption.contains(played)
    then false
    else
      played match
        case uci: Uci.Move =>
          position.move(uci).toOption.exists: move =>
            val role = move.piece.role
            role != Pawn && role != King &&
            !position.copy(color = !position.color).legalMoves.exists(_.capture.contains(move.orig)) &&
            continuation(move, after.cappedPv)
        case _ => false

  private def continuation(move: Move, pv: List[Uci]): Boolean =
    val after = move.after
    pv.headOption match
      case Some(uci: Uci.Move) =>
        val validPv = pv.foldLeft(Option(after)): (pos, next) =>
          pos.flatMap: p =>
            next match
              case m: Uci.Move if !p.end => p.move(m).toOption.map(_.after)
              case _ => None
        validPv.isDefined && after.move(uci).toOption.exists: capture =>
          capture.capture.contains(move.dest) &&
          !capture.after.end &&
          exchange(capture.after, move.dest, move.color).exists: subsequent =>
            val initialGain =
              move.capture.flatMap(move.before.pieceAt).fold(0)(p => value(p.role))
            initialGain - value(move.piece.role) - promotionGain(capture) + subsequent < 0
      case _ => false

  // Either player may stop if another legal move exists; unknown continuations are rejected.
  private def exchange(position: Position, target: Square, sacrificer: chess.Color): Option[Int] =
    var budget = 128
    def search(pos: Position, depth: Int): Option[Int] =
      budget -= 1
      if budget < 0 || pos.end then None
      else
        val legal = pos.legalMoves
        val captures = legal.filter(_.capture.contains(target))
        if captures.isEmpty then Some(0)
        else if depth == 0 then None
        else
          val sign = if pos.color == sacrificer then 1 else -1
          val scores = captures.map: move =>
            val captured = move.capture.flatMap(pos.pieceAt).fold(0)(p => value(p.role))
            search(move.after, depth - 1).map(_ + sign * (captured + promotionGain(move)))
          if scores.exists(_.isEmpty) then None
          else
            val options = if legal.size > captures.size then 0 :: scores.flatten else scores.flatten
            Some(if sign == 1 then options.max else options.min)
    search(position, 4)

  private def promotionGain(move: Move): Int =
    move.promotion.fold(0)(role => value(role) - value(Pawn))

  private def value(role: Role): Int = role match
    case Pawn => 1
    case Knight => 2
    case Queen => 3
    case Rook => 5
    case Bishop => 6
    case King => 0

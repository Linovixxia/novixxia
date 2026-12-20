package lila.game

import chess.{ ByColor, Color, Game as ChessGame, Ply, Rated, Square, Status }
import chess.format.pgn.SanStr
import chess.variant.Standard
import reactivemongo.api.bson.{ BSONBinary, BSONDocument }

import lila.core.game.{ Game, Player, Source, newGame }
import lila.core.id.GamePlayerId
import lila.db.dsl.bdoc
import lila.game.Game.BSONFields as F
import lila.game.GameExt.*

class NovixxiaPersistenceTest extends munit.FunSuite:

  private def initial: Game =
    newGame(
      ChessGame(Standard),
      ByColor(c => Player(GamePlayerId(if c == Color.White then "aaaa" else "bbbb"), c, aiLevel = none)),
      rated = Rated.No,
      source = Source.Api,
      pgnImport = none
    ).sloppy.copy(status = Status.Started)

  private def play(game: Game, moves: (Square, Square)*): Game =
    moves.foldLeft(game): (g, move) =>
      g.copy(chess = g.chess(move._1, move._2).toOption.get._1)

  private def legacy(game: Game, sans: Vector[SanStr]): BSONDocument =
    val bytes = PgnStorage.Huffman.encode(sans)
    val oldFields = Set(F.oldPgn, F.binaryPieces, F.positionHashes, F.unmovedRooks, F.castleLastMove)
    val fields = BSONHandlers.gameHandler.write(game).elements.collect:
      case element if !oldFields(element.name) => element.name -> element.value
    bdoc(fields) ++
      BSONDocument(F.huffmanPgn -> BSONBinary(bytes.value, lila.db.ByteArray.subtype))

  private def applyDiff(doc: BSONDocument, diff: GameDiff.Diff): BSONDocument =
    val (sets, unsets) = diff
    val changed = (sets ++ unsets).map(_._1).toSet
    val unchanged = doc.elements.collect:
      case element if !changed(element.name) => element.name -> element.value
    bdoc(unchanged ++ sets)

  test("new games and Novixxia-only moves survive BSON round trips"):
    val start = initial
    val game = play(start, Square.D3 -> Square.D4, Square.D6 -> Square.D5)
    val doc = BSONHandlers.gameHandler.write(game)
    assert(!doc.contains(F.huffmanPgn))
    assert(doc.contains(F.oldPgn))
    val loaded = BSONHandlers.gameHandler.read(doc)
    assertEquals(loaded.position.pieces, game.position.pieces)
    assertEquals(loaded.sans, game.sans)
    assertEquals(loaded.history.lastMove, game.history.lastMove)
    val updated = BSONHandlers.gameHandler.read(
      applyDiff(BSONHandlers.gameHandler.write(start), GameDiff(start, game))
    )
    assertEquals(updated.position.pieces, game.position.pieces)
    assertEquals(updated.sans, game.sans)
    assertEquals(updated.ply, game.ply)

  test("resignation update migrates an unchanged legacy position"):
    val game = initial
    val doc = legacy(game, Vector.empty)
    val loaded = BSONHandlers.gameHandler.read(doc)
    assertEquals(loaded.position.pieces, game.position.pieces)
    val resigned = loaded.finish(Status.Resign, Some(Color.Black))
    val (sets, unsets) = GameDiff(loaded, resigned)
    assert(unsets.exists(_._1 == F.huffmanPgn))
    for field <- List(F.oldPgn, F.binaryPieces, F.positionHashes, F.unmovedRooks, F.castleLastMove) do
      assert(sets.exists(_._1 == field), clues(field))
    val migrated = BSONHandlers.gameHandler.read(applyDiff(doc, (sets, unsets)))
    assertEquals(migrated.position.pieces, game.position.pieces)
    assertEquals(migrated.sans, game.sans)
    val reloaded = BSONHandlers.gameHandler.read(BSONHandlers.gameHandler.write(resigned))
    assertEquals(reloaded.status, Status.Resign)
    assertEquals(reloaded.position.pieces, game.position.pieces)

  test("legacy Huffman moves are replayed on the Novixxia board"):
    val game = play(initial, Square.E3 -> Square.E4, Square.D6 -> Square.D5)
    val doc = legacy(game, Vector(SanStr("e4"), SanStr("d5")))
    val loaded = BSONHandlers.gameHandler.read(doc)
    assertEquals(loaded.position.pieces, game.position.pieces)
    assertEquals(loaded.history.lastMove, game.history.lastMove)
    assertEquals(loaded.ply, Ply(2))
    val migrated = BSONHandlers.gameHandler.read(applyDiff(doc, GameDiff(loaded, loaded)))
    assertEquals(migrated.position.pieces, game.position.pieces)
    assertEquals(migrated.sans, game.sans)
    assertEquals(migrated.history.lastMove, game.history.lastMove)

  test("legacy moves illegal in Novixxia fail explicitly"):
    val game = play(initial, Square.E3 -> Square.E4, Square.D6 -> Square.D5)
    val error = intercept[IllegalStateException]:
      BSONHandlers.gameHandler.read(legacy(game, Vector(SanStr("e4"), SanStr("c5"))))
    assert(error.getMessage.contains("Cannot replay stored game"))

import { opposite, squareFile, squareRank } from 'chessops';
import type { Color, Move, Outcome, Piece, Square } from 'chessops';
import { bishopAttacks, kingAttacks, pawnAttacks, rookAttacks } from 'chessops/attacks';
import { Position, Castles, type Context } from 'chessops/chess';
import type { Setup } from 'chessops/setup';
import { SquareSet } from 'chessops/squareSet';

const orthogonalStep = (square: Square): SquareSet =>
  kingAttacks(square).intersect(rookAttacks(square, SquareSet.empty()));

const diagonalStep = (square: Square): SquareSet => kingAttacks(square).diff(orthogonalStep(square));

const diagonalJump = (square: Square): SquareSet => {
  let result = SquareSet.empty();
  for (const df of [-2, 2])
    for (const dr of [-2, 2]) {
      const file = squareFile(square) + df;
      const rank = squareRank(square) + dr;
      if (file >= 0 && file < 8 && rank >= 0 && rank < 8) result = result.with(rank * 8 + file);
    }
  return result;
};

const attacks = (piece: Piece, square: Square, occupied: SquareSet): SquareSet => {
  switch (piece.role) {
    case 'pawn':
      return pawnAttacks(piece.color, square);
    case 'knight':
      return orthogonalStep(square);
    case 'queen':
      return diagonalStep(square).union(diagonalJump(square));
    case 'rook':
      return rookAttacks(square, occupied);
    case 'bishop':
      return bishopAttacks(square, occupied).union(orthogonalStep(square));
    case 'king':
      return kingAttacks(square);
  }
};

// Learn positions may omit kings, so they cannot use the normal setup validator.
export class NovixxiaPosition extends Position {
  constructor(setup?: Setup) {
    super('chess');
    if (setup) {
      this.setupUnchecked(setup);
      this.castles = Castles.empty();
      this.epSquare = undefined;
    }
  }

  clone(): NovixxiaPosition {
    return super.clone() as NovixxiaPosition;
  }

  kingAttackers(square: Square, attacker: Color, occupied: SquareSet): SquareSet {
    let result = SquareSet.empty();
    for (const from of this.board[attacker].intersect(occupied)) {
      const piece = this.board.get(from);
      if (piece && attacks(piece, from, occupied).has(square)) result = result.with(from);
    }
    return result;
  }

  ctx(): Context {
    const king = this.board.kingOf(this.turn);
    return {
      king,
      blockers: SquareSet.empty(),
      checkers:
        king === undefined
          ? SquareSet.empty()
          : this.kingAttackers(king, opposite(this.turn), this.board.occupied),
      variantEnd: false,
      mustCapture: false,
    };
  }

  pseudoDests(square: Square): SquareSet {
    const piece = this.board.get(square);
    if (!piece || piece.color !== this.turn) return SquareSet.empty();
    const enemy = this.board[opposite(piece.color)];
    let dests: SquareSet;
    if (piece.role === 'pawn') {
      dests = pawnAttacks(piece.color, square).intersect(enemy);
      const forward = square + (piece.color === 'white' ? 8 : -8);
      if (forward >= 0 && forward < 64 && !this.board.occupied.has(forward)) dests = dests.with(forward);
    } else if (piece.role === 'queen') {
      dests = diagonalStep(square).union(diagonalJump(square).intersect(enemy));
    } else dests = attacks(piece, square, this.board.occupied);
    return dests.diff(this.board[piece.color]).diff(this.board.king.intersect(enemy));
  }

  dests(square: Square): SquareSet {
    let legal = this.pseudoDests(square);
    for (const dest of legal) {
      const next = this.clone();
      const piece = next.board.take(square);
      if (!piece) continue;
      next.board.set(dest, piece);
      const king = next.board.kingOf(this.turn);
      if (king !== undefined && next.kingAttackers(king, opposite(this.turn), next.board.occupied).nonEmpty())
        legal = legal.without(dest);
    }
    return legal;
  }

  isLegal(move: Move, ctx?: Context): boolean {
    return !('promotion' in move && move.promotion && move.promotion !== 'rook') && super.isLegal(move, ctx);
  }

  hasInsufficientMaterial(color: Color): boolean {
    if (this.board.king.size() !== 2) return false;
    return this.board[color].diff(this.board.king).size() < 2;
  }

  isCheckmate(ctx?: Context): boolean {
    return !this.isInsufficientMaterial() && super.isCheckmate(ctx);
  }

  isStalemate(ctx?: Context): boolean {
    return !this.isInsufficientMaterial() && super.isStalemate(ctx);
  }

  outcome(ctx?: Context): Outcome | undefined {
    if (this.isInsufficientMaterial()) return { winner: undefined };
    if (this.isCheckmate(ctx) || this.isStalemate(ctx)) return { winner: opposite(this.turn) };
    return undefined;
  }
}

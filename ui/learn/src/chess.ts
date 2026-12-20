import { makeSquare, opposite, parseSquare, type NormalMove, type SquareName } from 'chessops';
import { makeBoardFen, parseFen } from 'chessops/fen';
import { makeSan } from 'chessops/san';

import type { CgMove } from './chessground';
import { NovixxiaPosition } from './novixxia';
import type { PromotionChar, PromotionRole } from './util';

export interface ChessCtrl {
  dests(pos: NovixxiaPosition, opts?: { illegal?: boolean }): Dests;
  setColor(c: Color): void;
  getColor(): Color;
  fen(): string;
  move(orig: SquareName, dest: SquareName, prom?: PromotionRole | PromotionChar | ''): NormalMove | null;
  moves(pos: NovixxiaPosition): NormalMove[];
  occupiedKeys(): SquareName[];
  kingKey(color: Color): SquareName | undefined;
  findCapture(): CgMove | undefined;
  findUnprotectedCapture(): CgMove | undefined;
  checks(): CgMove[] | undefined;
  playRandomMove(): CgMove | undefined;
  get(square: SquareName): Piece | undefined;
  instance: NovixxiaPosition;
  sanHistory(): string[];
  defaultChessMate(): boolean;
}

export default function (fen: string, appleKeys: SquareName[]): ChessCtrl {
  const pos = new NovixxiaPosition(parseFen(fen).unwrap());
  for (const key of appleKeys) pos.board.set(parseSquare(key), { color: opposite(pos.turn), role: 'pawn' });

  const history: string[] = [];
  const dests = (position: NovixxiaPosition, opts?: { illegal?: boolean }): Dests => {
    const result: Dests = new Map();
    for (const square of position.board[position.turn]) {
      const squares = opts?.illegal ? position.pseudoDests(square) : position.dests(square);
      if (squares.nonEmpty()) result.set(makeSquare(square), Array.from(squares, makeSquare));
    }
    return result;
  };
  const moves = (position: NovixxiaPosition): NormalMove[] =>
    Array.from(position.board[position.turn]).flatMap(from =>
      Array.from(position.dests(from), to => {
        const promotion = position.board.pawn.has(from) && (to < 8 || to >= 56) ? 'rook' : undefined;
        return { from, to, promotion };
      }),
    );
  const findCaptures = (position: NovixxiaPosition): NormalMove[] =>
    moves(position).filter(move => position.board.get(move.to));
  const toCgMove = (move: NormalMove): CgMove => ({ orig: makeSquare(move.from), dest: makeSquare(move.to) });
  const kingKey = (color: Color): SquareName | undefined => {
    const square = pos.board.kingOf(color);
    return square === undefined ? undefined : makeSquare(square);
  };

  return {
    dests,
    getColor: () => pos.turn,
    setColor: color => {
      pos.turn = color;
    },
    fen: () => makeBoardFen(pos.board),
    moves,
    move: (orig, dest, prom) => {
      const from = parseSquare(orig);
      const to = parseSquare(dest);
      if (!pos.pseudoDests(from).has(to)) return null;
      const promotes = pos.board.pawn.has(from) && (dest[1] === '1' || dest[1] === '8');
      if (prom && (!promotes || (prom !== 'r' && prom !== 'rook'))) return null;
      const move: NormalMove = { from, to, promotion: promotes ? 'rook' : undefined };
      const legal = pos.dests(from).has(to);
      history.push(makeSan(pos, move));
      pos.play(move);
      return legal ? move : null;
    },
    occupiedKeys: () => Array.from(pos.board.occupied, makeSquare),
    kingKey,
    findCapture: () => {
      const move = findCaptures(pos)[0];
      return move ? toCgMove(move) : undefined;
    },
    findUnprotectedCapture: () => {
      const move = findCaptures(pos).find(capture => {
        const clone = pos.clone();
        clone.play(capture);
        return !findCaptures(clone).some(reply => reply.to === capture.to);
      });
      return move ? toCgMove(move) : undefined;
    },
    checks: () => {
      const king = pos.board.kingOf(pos.turn);
      if (king === undefined) return undefined;
      const checking = Array.from(pos.kingAttackers(king, opposite(pos.turn), pos.board.occupied), from => ({
        orig: makeSquare(from),
        dest: makeSquare(king),
      }));
      return checking.length ? checking : undefined;
    },
    playRandomMove: () => {
      const all = moves(pos);
      if (!all.length) return undefined;
      const move = all[Math.floor(Math.random() * all.length)];
      pos.play(move);
      return toCgMove(move);
    },
    get: key => pos.board.get(parseSquare(key)),
    instance: pos,
    sanHistory: () => history,
    defaultChessMate: () => pos.isCheckmate(),
  };
}

import type { Board, Square, SquareSet } from 'chessops';

import type { Settings } from '@/settingsCtrl';

import {
  boardAnalysisVariants,
  detectCheckable,
  detectPins,
  detectTrapped,
  detectUndefended,
} from './boardAnalysis';
import type { Checkable, Pin, Trapped, Undefended } from './interfaces';

export interface PositionMotifs {
  pins: Pin[];
  undefended: Undefended[];
  checkable: Checkable[];
  trapped: Trapped[];
}

export default class MotifCtrl {
  private readonly cache = new Map<string, PositionMotifs>();

  constructor(private readonly settings: Settings) {}

  supports = (variant: VariantKey): boolean => boardAnalysisVariants.includes(variant);

  any = () =>
    this.settings.showPinnedPieces ||
    this.settings.showCheckableKing ||
    this.settings.showUndefendedPieces ||
    this.settings.showTrappedPieces;

  private readonly cacheKey = (fen: FEN, variant: VariantKey) => {
    const s = this.settings;
    return [
      fen,
      variant,
      s.showPinnedPieces,
      s.showCheckableKing,
      s.showUndefendedPieces,
      s.showTrappedPieces,
    ].join('|');
  };

  detect = (
    fen: FEN,
    board: Board,
    epSquare: Square | undefined,
    castlingRights: SquareSet,
    variant: VariantKey,
  ): PositionMotifs => {
    const cached = this.cache.get(this.cacheKey(fen, variant));
    if (cached) return cached;
    const novixxia = variant === 'standard' || variant === 'fromPosition';
    const ep = novixxia ? undefined : epSquare;
    const motifs = {
      pins: this.detectPins(board, novixxia),
      undefended: this.detectUndefended(board, ep, novixxia),
      checkable: this.detectCheckable(board, ep, castlingRights, novixxia),
      trapped: this.detectTrapped(board, castlingRights, ep, novixxia),
    };
    this.cache.set(this.cacheKey(fen, variant), motifs);
    return motifs;
  };

  private readonly detectPins = (board: Board, novixxia: boolean): Pin[] =>
    this.settings.showPinnedPieces ? detectPins(board, novixxia) : [];
  private readonly detectUndefended = (
    board: Board,
    epSquare: Square | undefined,
    novixxia: boolean,
  ): Undefended[] => (this.settings.showUndefendedPieces ? detectUndefended(board, epSquare, novixxia) : []);
  private readonly detectCheckable = (
    board: Board,
    epSquare: Square | undefined,
    castlingRights: SquareSet,
    novixxia: boolean,
  ): Checkable[] =>
    this.settings.showCheckableKing ? detectCheckable(board, epSquare, castlingRights, novixxia) : [];
  private readonly detectTrapped = (
    board: Board,
    castlingRights: SquareSet,
    epSquare: Square | undefined,
    novixxia: boolean,
  ): Trapped[] =>
    this.settings.showTrappedPieces ? detectTrapped(board, castlingRights, epSquare, novixxia) : [];
}

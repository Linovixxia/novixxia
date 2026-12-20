import type { SquareName } from 'chessops';
import type { VNode } from 'snabbdom';

import type { Shape } from '../chessground';
import type { AssertData } from '../levelCtrl';
import type { ScenarioLevel } from '../scenario';
import bishop from './bishop';
import capture from './capture';
import check1 from './check1';
import checkmate1 from './checkmate1';
import king from './king';
import knight from './knight';
import lone from './lone';
import outOfCheck from './outOfCheck';
import pawn from './pawn';
import queen from './queen';
import rook from './rook';
import setup from './setup';
import stalemate from './stalemate';

export type Level = LevelBase & LevelDefaults;
export type LevelPartial = LevelBase & Partial<LevelDefaults>;

export interface LevelBase {
  goal: string;
  fen: string;
  nbMoves: number;

  success?(data: AssertData): boolean;
  failure?(data: AssertData): boolean;
  scenario?: ScenarioLevel;
  shapes?: Shape[];

  autoCastle?: boolean;
  captures?: number;
  cssClass?: string;
  emptyApples?: boolean;
  explainPromotion?: boolean;
  nextButton?: boolean;
  offerIllegalMove?: boolean;
  pointsForCapture?: boolean;
  showPieceValues?: boolean;
  showFailureFollowUp?: boolean;
}

export interface LevelDefaults {
  id: number;
  apples: string | SquareName[];
  color: Color;
  detectCapture: 'unprotected' | boolean;
}

export interface Stage {
  id: number;
  key: string;
  title: string;
  subtitle: string;
  image: string;
  intro: string;
  complete: string;
  illustration: VNode;
  levels: Level[];
  cssClass?: string;
}

export type StageNoID = Omit<Stage, 'id'>;

interface Categ {
  key: string;
  name: string;
  stages: Stage[];
}

interface RawCateg {
  key: string;
  name: string;
  stages: Omit<Stage, 'id'>[];
}

const rawCategs: RawCateg[] = [
  {
    key: 'chess-pieces',
    name: i18n.learn.novixxiaPieces,
    stages: [rook, bishop, queen, knight, king, pawn],
  },
  {
    key: 'fundamentals',
    name: i18n.learn.fundamentals,
    stages: [capture, check1, outOfCheck, checkmate1],
  },
  {
    key: 'intermediate',
    name: i18n.learn.intermediate,
    stages: [setup, stalemate, lone],
  },
];

let stageId = 1;
export const categs: Categ[] = rawCategs.map(c => ({
  ...c,
  stages: c.stages.map(s => ({ ...s, id: stageId++ })),
}));

const stages: Stage[] = categs.flatMap(c => c.stages);

const stagesByKey: Record<string, Stage> = Object.fromEntries(stages.map(s => [s.key, s]));

const stagesById: Record<number, Stage> = Object.fromEntries(stages.map(s => [s.id, s]));

export const list = stages;
export const byId = stagesById;
export const byKey = stagesByKey;

export function stageIdToCategId(stageId: number): number | undefined {
  const stage = stagesById[stageId];
  if (!stage) return undefined;
  const maybeFound = categs.findIndex(c => c.stages.some(s => s.key === stage.key));
  return maybeFound !== -1 ? maybeFound : undefined;
}

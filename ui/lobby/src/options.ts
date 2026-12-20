import type { GameMode, GameType } from './interfaces';

export const variantsForGameType = (gameType: GameType): VariantKey[] =>
  gameType === 'hook' ? ['standard'] : ['standard', 'fromPosition'];

export const variantsWhereWhiteIsBetter: VariantKey[] = [
  'antichess',
  'atomic',
  'horde',
  'racingKings',
  'threeCheck',
];

export const gameModes: GameMode[] = ['casual', 'rated'];

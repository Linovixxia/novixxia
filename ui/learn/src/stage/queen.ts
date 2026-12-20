import { arrow, assetUrl, pieceImg, toLevel } from '../util';
import type { StageNoID } from './list';

const stage: StageNoID = {
  key: 'novixxiaDefender',
  title: i18n.learn.novixxiaDefender,
  subtitle: i18n.learn.defenderMoves,
  image: assetUrl + 'piece/cburnett/wQ.svg',
  intro: i18n.learn.defenderIntro,
  illustration: pieceImg('queen'),
  levels: [
    {
      goal: i18n.learn.grabAllTheStars,
      fen: '8/8/8/8/3Q4/8/8/8 w - -',
      apples: 'e5 g7 f6',
      nbMoves: 3,
      shapes: [arrow('d4e5'), arrow('e5g7'), arrow('g7f6')],
    },
    {
      goal: i18n.learn.defenderJumpGoal,
      fen: '8/8/8/4P3/3Q4/8/8/8 w - -',
      apples: 'f6',
      nbMoves: 1,
      shapes: [arrow('d4f6')],
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: '8/8/8/8/8/2Q5/8/8 w - -',
      apples: 'd4 e5 g7 f6',
      nbMoves: 4,
    },
  ].map(toLevel),
  complete: i18n.learn.novixxiaLessonComplete,
};
export default stage;

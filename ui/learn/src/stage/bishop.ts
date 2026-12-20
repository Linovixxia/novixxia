import { arrow, assetUrl, pieceImg, toLevel } from '../util';
import type { StageNoID } from './list';

const stage: StageNoID = {
  key: 'novixxiaCircle',
  title: i18n.learn.novixxiaCircle,
  subtitle: i18n.learn.circleMoves,
  image: assetUrl + 'piece/cburnett/wB.svg',
  intro: i18n.learn.circleIntro,
  illustration: pieceImg('bishop'),
  levels: [
    {
      goal: i18n.learn.grabAllTheStars,
      fen: '8/8/8/8/8/5B2/8/8 w - -',
      apples: 'f4 d6',
      nbMoves: 2,
      shapes: [arrow('f3f4'), arrow('f4d6')],
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: '8/8/8/8/3B4/8/8/8 w - -',
      apples: 'd5 b7 e4 e3',
      nbMoves: 4,
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: '8/8/8/8/8/8/8/B7 w - -',
      apples: 'b1 c2 c3 d4',
      nbMoves: 4,
    },
  ].map(toLevel),
  complete: i18n.learn.novixxiaLessonComplete,
};
export default stage;

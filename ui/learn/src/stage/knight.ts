import { arrow, assetUrl, pieceImg, toLevel } from '../util';
import type { StageNoID } from './list';

const stage: StageNoID = {
  key: 'novixxiaSailor',
  title: i18n.learn.novixxiaSailor,
  subtitle: i18n.learn.sailorMoves,
  image: assetUrl + 'piece/cburnett/wN.svg',
  intro: i18n.learn.sailorIntro,
  illustration: pieceImg('knight'),
  levels: [
    {
      goal: i18n.learn.grabAllTheStars,
      fen: '8/8/8/8/4N3/8/8/8 w - -',
      apples: 'e5 f5 f4',
      nbMoves: 3,
      shapes: [arrow('e4e5'), arrow('e5f5'), arrow('f5f4')],
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: '8/8/8/8/8/8/8/N7 w - -',
      apples: 'a2 b2 b3 c3',
      nbMoves: 4,
    },
    {
      goal: i18n.learn.grabAllTheStars,
      fen: '8/8/8/8/3N4/8/8/8 w - -',
      apples: 'c4 c5 d5 e5 e4',
      nbMoves: 5,
    },
  ].map(toLevel),
  complete: i18n.learn.novixxiaLessonComplete,
};
export default stage;

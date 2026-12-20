import { pieceOn } from '../assert';
import { arrow, assetUrl, pieceImg, toLevel } from '../util';
import type { StageNoID } from './list';

const stage: StageNoID = {
  key: 'novixxiaPawn',
  title: i18n.learn.thePawn,
  subtitle: i18n.learn.novixxiaPawnMoves,
  image: assetUrl + 'piece/cburnett/wP.svg',
  intro: i18n.learn.novixxiaPawnIntro,
  illustration: pieceImg('pawn'),
  levels: [
    {
      goal: i18n.learn.novixxiaPawnForward,
      fen: '8/8/8/8/8/8/4P3/8 w - -',
      apples: 'e3 e4',
      emptyApples: true,
      nbMoves: 2,
      shapes: [arrow('e2e3'), arrow('e3e4')],
    },
    {
      goal: i18n.learn.novixxiaPawnCapture,
      fen: '8/8/8/8/8/3P4/8/8 w - -',
      apples: 'e4 f5 g6 h7',
      nbMoves: 4,
      shapes: [arrow('d3e4')],
    },
    {
      goal: i18n.learn.novixxiaPromoteGoal,
      fen: '8/P7/8/8/8/8/8/8 w - -',
      apples: 'a8',
      emptyApples: true,
      nbMoves: 1,
      shapes: [arrow('a7a8')],
      success: pieceOn('R', 'a8'),
    },
    {
      goal: i18n.learn.captureThenPromote,
      fen: '8/8/8/8/8/1P6/8/8 w - -',
      apples: 'c5 d6 e7 f8',
      nbMoves: 5,
      shapes: [arrow('b3b4'), arrow('b4c5')],
    },
  ].map(toLevel),
  complete: i18n.learn.novixxiaLessonComplete,
};
export default stage;

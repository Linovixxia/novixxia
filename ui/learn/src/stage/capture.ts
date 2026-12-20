import { extinct } from '../assert';
import { arrow, assetUrl, roundSvg, toLevel } from '../util';
import type { LevelPartial, StageNoID } from './list';

const imgUrl = assetUrl + 'images/learn/bowman.svg';
const stage: StageNoID = {
  key: 'novixxiaCapture',
  title: i18n.learn.capture,
  subtitle: i18n.learn.takeTheEnemyPieces,
  image: imgUrl,
  intro: i18n.learn.novixxiaCaptureIntro,
  illustration: roundSvg(imgUrl),
  levels: [
    {
      goal: i18n.learn.takeTheBlackPieces,
      fen: '8/2p2p2/8/8/8/2R5/8/8 w - -',
      nbMoves: 2,
      captures: 2,
      shapes: [arrow('c3c7'), arrow('c7f7')],
    },
    {
      goal: i18n.learn.defenderJumpGoal,
      fen: '8/8/5r2/8/3Q3p/8/8/8 w - -',
      nbMoves: 2,
      captures: 2,
      shapes: [arrow('d4f6'), arrow('f6h4')],
    },
    {
      goal: i18n.learn.takeTheBlackPieces,
      fen: '8/8/8/3pp3/3N4/8/8/8 w - -',
      nbMoves: 2,
      captures: 2,
      shapes: [arrow('d4d5'), arrow('d5e5')],
    },
  ].map((l: LevelPartial, i) =>
    toLevel({ ...l, detectCapture: false, pointsForCapture: true, success: extinct('black') }, i),
  ),
  complete: i18n.learn.novixxiaLessonComplete,
};
export default stage;

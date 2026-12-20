import type { AssertData } from '../levelCtrl';
import { arrow, assetUrl, roundSvg, toLevel } from '../util';
import type { StageNoID } from './list';

const imgUrl = assetUrl + 'images/learn/scales.svg';
const stage: StageNoID = {
  key: 'novixxiaLone',
  title: i18n.learn.novixxiaLoneTitle,
  subtitle: i18n.learn.novixxiaLoneSubtitle,
  image: imgUrl,
  intro: i18n.learn.novixxiaLoneIntro,
  illustration: roundSvg(imgUrl),
  levels: [
    {
      goal: i18n.learn.novixxiaLoneGoal,
      fen: '7k/7r/8/4p3/4R3/8/8/K7 w - -',
      shapes: [arrow('e4e5')],
      nbMoves: 1,
      detectCapture: false,
      success: ({ chess }: AssertData) => chess.instance.isInsufficientMaterial(),
    },
  ].map(toLevel),
  complete: i18n.learn.novixxiaLessonComplete,
};
export default stage;

import { arrow, assetUrl, roundSvg, toLevel } from '../util';
import type { StageNoID } from './list';

const imgUrl = assetUrl + 'images/learn/rally-the-troops.svg';
const stage: StageNoID = {
  key: 'novixxiaSetup',
  title: i18n.learn.boardSetup,
  subtitle: i18n.learn.howTheGameStarts,
  image: imgUrl,
  intro: i18n.learn.novixxiaSetupIntro,
  illustration: roundSvg(imgUrl),
  levels: [
    {
      goal: i18n.learn.novixxiaSetupGoal,
      fen: 'nrkrqqbn/ppp2ppp/3pp3/8/8/3PP3/PPP2PPP/NBQQRKRN w - -',
      nbMoves: 1,
      shapes: [arrow('d3d4')],
      detectCapture: false,
    },
  ].map(toLevel),
  complete: i18n.learn.novixxiaLessonComplete,
  cssClass: 'no-go-home',
};
export default stage;

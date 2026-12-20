import { not } from '../assert';
import type { AssertData } from '../levelCtrl';
import { arrow, assetUrl, roundSvg, toLevel } from '../util';
import type { StageNoID } from './list';

const imgUrl = assetUrl + 'images/learn/scales.svg';
const stalemate = ({ chess }: AssertData) => chess.instance.isStalemate();
const stage: StageNoID = {
  key: 'novixxiaStalemate',
  title: i18n.learn.stalemate,
  subtitle: i18n.learn.novixxiaStalemateSubtitle,
  image: imgUrl,
  intro: i18n.learn.novixxiaStalemateIntro,
  illustration: roundSvg(imgUrl),
  levels: [
    {
      goal: i18n.learn.novixxiaStalemateGoal,
      fen: 'k7/2K5/8/2B5/p2p4/P2P4/8/8 w - -',
      shapes: [arrow('c5b6')],
      nbMoves: 1,
      detectCapture: false,
      success: stalemate,
      failure: not(stalemate),
    },
  ].map(toLevel),
  complete: i18n.learn.novixxiaLessonComplete,
};
export default stage;

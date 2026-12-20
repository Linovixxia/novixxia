import { check, not } from '../assert';
import { arrow, assetUrl, roundSvg, toLevel } from '../util';
import type { StageNoID } from './list';

const imgUrl = assetUrl + 'images/learn/winged-sword.svg';
const stage: StageNoID = {
  key: 'novixxiaCheck',
  title: i18n.learn.checkInOne,
  subtitle: i18n.learn.attackTheOpponentsKing,
  image: imgUrl,
  intro: i18n.learn.checkInOneIntro,
  illustration: roundSvg(imgUrl),
  levels: [
    {
      goal: i18n.learn.checkInOneGoal,
      fen: '4k3/pp6/8/8/8/8/7P/R6K w - -',
      shapes: [arrow('a1e1')],
    },
    {
      goal: i18n.learn.checkInOneGoal,
      fen: '8/1pp5/6k1/8/8/3Q4/P7/K7 w - -',
      shapes: [arrow('d3e4')],
    },
  ].map((l, i) =>
    toLevel({ ...l, nbMoves: 1, detectCapture: false, failure: not(check), success: check }, i),
  ),
  complete: i18n.learn.checkInOneComplete,
};
export default stage;

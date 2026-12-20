import { pieceOn } from '../assert';
import { arrow, assetUrl, roundSvg, toLevel } from '../util';
import type { StageNoID } from './list';

const imgUrl = assetUrl + 'images/learn/guards.svg';
const stage: StageNoID = {
  key: 'novixxiaOutOfCheck',
  title: i18n.learn.outOfCheck,
  subtitle: i18n.learn.defendYourKing,
  image: imgUrl,
  intro: i18n.learn.outOfCheckIntro,
  illustration: roundSvg(imgUrl),
  levels: [
    {
      goal: i18n.learn.escapeWithTheKing,
      fen: 'k3r3/p7/8/8/8/8/8/4K3 w - -',
      shapes: [arrow('e8e1', 'red'), arrow('e1f1')],
      nbMoves: 1,
      detectCapture: false,
    },
    {
      goal: i18n.learn.youCanGetOutOfCheckByTaking,
      fen: '7k/7p/8/8/8/2q5/P7/K1R5 w - -',
      shapes: [arrow('c3a1', 'red'), arrow('c1c3')],
      nbMoves: 1,
      detectCapture: false,
      success: pieceOn('R', 'c3'),
    },
  ].map(toLevel),
  complete: i18n.learn.outOfCheckComplete,
};
export default stage;

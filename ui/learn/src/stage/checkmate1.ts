import { mate, not } from '../assert';
import { arrow, assetUrl, roundSvg, toLevel } from '../util';
import type { StageNoID } from './list';

const imgUrl = assetUrl + 'images/learn/guillotine.svg';
const stage: StageNoID = {
  key: 'novixxiaCheckmate',
  title: i18n.learn.mateInOne,
  subtitle: i18n.learn.defeatTheOpponentsKing,
  image: imgUrl,
  intro: i18n.learn.mateInOneIntro,
  illustration: roundSvg(imgUrl),
  levels: [
    {
      goal: i18n.learn.attackYourOpponentsKing,
      fen: 'k7/2K5/7R/8/p2p4/P2P4/8/8 w - -',
      shapes: [arrow('h6a6')],
      nbMoves: 1,
      detectCapture: false,
      failure: not(mate),
      success: mate,
    },
  ].map(toLevel),
  complete: i18n.learn.novixxiaMateComplete,
};
export default stage;

import { makeGame } from '@lichess-org/pgn-viewer/pgn';
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { novixxiaPgn } from '../src/game/novixxiaPgn';

test('embedded PGN viewer uses Novixxia for standard games', () => {
  for (const header of ['', '[Variant "Standard"]\n', '[Variant "From Position"]\n']) {
    const game = makeGame(novixxiaPgn(`${header}1. a3`));
    assert.equal(game.initial.fen, 'nrkrqqbn/ppp2ppp/3pp3/8/8/3PP3/PPP2PPP/NBQQRKRN w - - 0 1');
    assert.equal(game.mainline[0]?.uci, 'a2a3');
  }
  assert.equal(novixxiaPgn('[Variant "Atomic"]\n1. e4'), '[Variant "Atomic"]\n1. e4');
});

import { Chessground } from '@lichess-org/chessground';
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { byKey } from '../src/stage/list';

test('Learn board completes a pawn promotion automatically', async () => {
  Object.assign(site, { sound: { load: () => {}, url: (name: string) => name, play: () => {} } });
  const { LevelCtrl } = await import('../src/levelCtrl');
  const timeouts = await import('../src/timeouts');
  const element = document.createElement('div');
  document.body.appendChild(element);
  const ground = Chessground(element, { animation: { enabled: false } });
  let completed = 0;
  const ctrl = new LevelCtrl(
    f => f(ground),
    byKey.novixxiaPawn.levels[2],
    {
      onComplete: () => {},
      onCompleteImmediate: () => {
        completed++;
      },
    },
    () => {},
  );
  try {
    assert.deepEqual(ground.state.movable.dests?.get('a7'), ['a8']);
    ground.move('a7', 'a8');
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.equal(ground.state.pieces.get('a8')?.role, 'rook');
    assert.equal(ctrl.chess.get('a8')?.role, 'rook');
    assert.equal(ctrl.vm.willComplete, true);
    assert.equal(completed, 1);
    assert.equal(ctrl.promotionCtrl.promoting, false);
  } finally {
    timeouts.clearTimeouts();
    ground.destroy();
    element.remove();
  }
});

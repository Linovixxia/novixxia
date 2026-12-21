import assert from 'node:assert/strict';
import { test } from 'node:test';

import { completeNode } from '../src/tree/node';

test('standard and from-position analysis use Novixxia destinations and outcomes', () => {
  for (const variant of ['standard', 'fromPosition'] as const) {
    const node = completeNode(variant)({ fen: '7k/8/5p2/4P3/3Q4/8/8/K7 w - - 0 1', ply: 0 });
    assert.deepEqual(node.dests().get('d4')?.slice().sort(), ['c3', 'c5', 'e3', 'f6']);
    const stale = completeNode(variant)({ fen: '7k/8/8/8/8/1r6/2r5/K7 w - - 0 1', ply: 0 });
    assert.deepEqual(stale.outcome(), { winner: 'black' });
  }
});

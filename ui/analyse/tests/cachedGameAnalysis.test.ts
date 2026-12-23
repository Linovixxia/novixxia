import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as treeOps from 'lib/tree/ops';
import type { TreeNodeLite } from 'lib/tree/types';

import { discardCachedAnalysis } from '../src/idbTree';

test('cached local evaluations do not replace server analysis or user annotations', () => {
  const brilliant = { id: 3, symbol: '!!', name: 'Brilliant', comp: true };
  const user = { id: 1, symbol: '!', name: 'Good' };
  const server: TreeNodeLite = {
    id: '',
    fen: '',
    ply: 0,
    children: [
      {
        id: 'a',
        fen: '',
        ply: 1,
        children: [],
        eval: { fen: '', knodes: 1, depth: 1, pvs: [], cp: 30 },
        glyphs: [brilliant],
      },
    ],
  };
  const cached: TreeNodeLite = {
    id: '',
    fen: '',
    ply: 0,
    children: [
      {
        id: 'a',
        fen: '',
        ply: 1,
        children: [],
        eval: { fen: '', knodes: 1, depth: 1, pvs: [], cp: -500 },
        ceval: { fen: '', nodes: 1, depth: 1, pvs: [], millis: 1, engineId: 'old', cp: -500 },
        glyphs: [{ id: 4, symbol: '??', name: 'Blunder', comp: true }, user],
        comments: [
          { id: 'l', by: 'engine', text: 'local', comp: true },
          { id: 'u', by: 'user', text: 'note' },
        ],
      },
    ],
  };
  discardCachedAnalysis(cached, server);
  assert.equal(cached.children[0].ceval, undefined);
  treeOps.merge(server, cached);
  assert.equal(server.children[0].eval?.cp, 30);
  assert.deepEqual(server.children[0].glyphs, [brilliant, user]);
  assert.deepEqual(
    server.children[0].comments?.map(comment => comment.text),
    ['note'],
  );
});

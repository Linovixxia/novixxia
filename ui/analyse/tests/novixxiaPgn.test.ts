import assert from 'node:assert/strict';
import { test } from 'node:test';

import importPgn from '../src/pgnImport';

test('standard PGN imports start from the Novixxia position', () => {
  for (const header of ['', '[Variant "Standard"]\n\n', '[Variant "Novixxia"]\n\n']) {
    const data = importPgn(`${header}1. a3`);
    assert.equal(data.game?.variant.key, 'standard');
    assert.equal(data.game?.initialFen, 'nrkrqqbn/ppp2ppp/3pp3/8/8/3PP3/PPP2PPP/NBQQRKRN w - - 0 1');
    assert.equal(data.treeParts?.[1].uci, 'a2a3');
  }
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sanWriter } from '../src/game/sanWriter';

test('disambiguates sailors using orthogonal moves', () => {
  const sans = sanWriter('7k/8/8/8/2N1N3/8/8/K7 w - - 0 1', ['c4d4', 'e4d4']);
  assert.equal(sans.Ncd4, 'c4d4');
  assert.equal(sans.Ned4, 'e4d4');
});

test('disambiguates defender jumping captures', () => {
  const sans = sanWriter('7k/8/8/8/8/3p4/8/1Q3Q1K w - - 0 1', ['b1d3', 'f1d3']);
  assert.equal(sans.Qbxd3, 'b1d3');
  assert.equal(sans.Qfxd3, 'f1d3');
});

test('does not disambiguate a defender jump to an empty square', () => {
  const sans = sanWriter('7k/8/8/8/8/8/2Q5/5Q1K w - - 0 1', ['c2d3']);
  assert.equal(sans.Qd3, 'c2d3');
});

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import makeChess from '../src/chess';
import type { LearnCtrl } from '../src/ctrl';
import type { LearnOpts } from '../src/learn';
import type { AssertData } from '../src/levelCtrl';
import { SideCtrl } from '../src/sideCtrl';
import { byKey } from '../src/stage/list';
import { readKeys } from '../src/util';

const destinations = (fen: string, from: Key): string[] => {
  const chess = makeChess(fen, []);
  return chess.dests(chess.instance).get(from)?.slice().sort() ?? [];
};

describe('Novixxia Learn moves', () => {
  test('sailors move one square orthogonally', () => {
    assert.deepEqual(destinations('8/8/8/8/3N4/8/8/8 w - - 0 1', 'd4'), ['c4', 'd3', 'd5', 'e4']);
  });

  test('defenders jump only to capture, including over an occupied square', () => {
    const fen = '8/8/5p2/4P3/3Q4/8/8/8 w - - 0 1';
    const dests = destinations(fen, 'd4');
    assert.deepEqual(dests, ['c3', 'c5', 'e3', 'f6']);
    const chess = makeChess(fen, []);
    assert.ok(chess.move('d4', 'f6'));
    assert.equal(chess.get('f6')?.role, 'queen');
    assert.equal(chess.get('f6')?.color, 'white');
    assert.equal(chess.get('e5')?.role, 'pawn');
  });

  test('circles slide diagonally and step orthogonally, without jumping', () => {
    const dests = destinations('8/8/8/4P3/3B4/8/8/8 w - - 0 1', 'd4');
    assert.deepEqual(dests, ['a1', 'a7', 'b2', 'b6', 'c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'f2', 'g1']);
  });

  test('pawns never double-step or capture en passant', () => {
    assert.deepEqual(destinations('8/8/8/8/8/3p4/4P3/8 w - - 0 1', 'e2'), ['d3', 'e3']);
    assert.deepEqual(destinations('8/8/8/3pP3/8/8/8/8 w - d6 0 1', 'e5'), ['e6']);
    assert.deepEqual(destinations('8/4p3/3P4/8/8/8/8/8 b - - 0 1', 'e7'), ['d6', 'e6']);
  });

  test('promotion is automatically to a stomper and rejects other promotions', () => {
    const chess = makeChess('8/P7/8/8/8/8/8/8 w - - 0 1', []);
    assert.equal(chess.move('a7', 'a8', 'queen'), null);
    assert.equal(chess.get('a7')?.role, 'pawn');
    assert.equal(chess.move('a7', 'a8')?.promotion, 'rook');
    assert.equal(chess.get('a8')?.role, 'rook');
  });

  test('king safety and jumping defender checks use Novixxia attacks', () => {
    const pinned = makeChess('4r3/8/8/8/8/8/4R3/4K3 w - - 0 1', []);
    assert.equal(pinned.dests(pinned.instance).get('e2')?.includes('d2'), false);
    const checked = makeChess('8/8/6k1/8/4Q3/8/8/K7 b - - 0 1', []);
    assert.equal(checked.instance.isCheck(), true);
    assert.deepEqual(checked.checks(), [{ orig: 'e4', dest: 'g6' }]);
    assert.equal(destinations('8/8/8/8/3q4/8/8/K7 w - - 0 1', 'a1').includes('b2'), false);
  });

  test('lone piece rule, stalemate, and checkmate match Novixxia', () => {
    const lone = makeChess('7k/7r/8/4p3/4R3/8/8/K7 w - - 0 1', []);
    assert.equal(lone.instance.isInsufficientMaterial(), false);
    assert.ok(lone.move('e4', 'e5'));
    assert.equal(lone.instance.isInsufficientMaterial(), true);
    assert.deepEqual(lone.instance.outcome(), { winner: undefined });
    const notLone = makeChess('7k/8/8/8/8/8/8/KRR5 w - - 0 1', []);
    assert.equal(notLone.instance.isInsufficientMaterial(), false);

    const stale = makeChess('k7/2K5/8/2B5/p2p4/P2P4/8/8 w - - 0 1', []);
    assert.ok(stale.move('c5', 'b6'));
    assert.equal(stale.instance.isStalemate(), true);
    assert.deepEqual(stale.instance.outcome(), { winner: 'white' });

    const mate = makeChess('k7/2K5/7R/8/p2p4/P2P4/8/8 w - - 0 1', []);
    assert.ok(mate.move('h6', 'a6'));
    assert.equal(mate.instance.isCheckmate(), true);
    assert.deepEqual(mate.instance.outcome(), { winner: 'white' });
  });

  test('the starting-position lesson uses the Novixxia setup', () => {
    assert.equal(
      byKey.novixxiaSetup.levels[0].fen.split(' ')[0],
      'nrkrqqbn/ppp2ppp/3pp3/8/8/3PP3/PPP2PPP/NBQQRKRN',
    );
    const chess = makeChess(byKey.novixxiaSetup.levels[0].fen, []);
    assert.ok(chess.move('d3', 'd4'));
  });

  test('old chess lesson progress does not break or count toward Novixxia progress', () => {
    const data = { stages: { bishop: { scores: [500] }, castling: { scores: [500] } } };
    const side = new SideCtrl({ data, redraw: () => {} } as LearnCtrl, { stageId: null } as LearnOpts);
    assert.equal(side.progress(), 0);
  });

  test('every published lesson has a legal solution', () => {
    const solutions: Record<string, string[][]> = {
      novixxiaStomper: [
        ['e2e7'],
        ['c7c5', 'c5g5'],
        ['d4a4', 'a4g4', 'g4g3'],
        ['h8h7', 'h7g7', 'g7g1', 'g1g8', 'g8f8'],
        ['d4h4', 'h4a4', 'b7g7', 'g7g3'],
        ['a1d1', 'd1d5', 'f3f2', 'f2f7', 'f7b7', 'b7g7', 'g7g4'],
      ],
      novixxiaCircle: [
        ['f3f4', 'f4d6'],
        ['d4d5', 'd5b7', 'b7e4', 'e4e3'],
        ['a1b1', 'b1c2', 'c2c3', 'c3d4'],
      ],
      novixxiaDefender: [['d4e5', 'e5g7', 'g7f6'], ['d4f6'], ['c3d4', 'd4e5', 'e5g7', 'g7f6']],
      novixxiaSailor: [
        ['e4e5', 'e5f5', 'f5f4'],
        ['a1a2', 'a2b2', 'b2b3', 'b3c3'],
        ['d4c4', 'c4c5', 'c5d5', 'd5e5', 'e5e4'],
      ],
      novixxiaKing: [
        ['d3d4', 'd4d5', 'd5e6'],
        ['e1e2', 'e2e3', 'e3d3', 'd3c2'],
        ['e5d6', 'd6c5', 'c5b5', 'b5c4', 'c4d3', 'd3e3', 'e3f3', 'f3g4'],
      ],
      novixxiaPawn: [
        ['e2e3', 'e3e4'],
        ['d3e4', 'e4f5', 'f5g6', 'g6h7'],
        ['a7a8'],
        ['b3b4', 'b4c5', 'c5d6', 'd6e7', 'e7f8'],
      ],
      novixxiaCapture: [
        ['c3c7', 'c7f7'],
        ['d4f6', 'f6h4'],
        ['d4d5', 'd5e5'],
      ],
      novixxiaCheck: [['a1e1'], ['d3e4']],
      novixxiaOutOfCheck: [['e1f1'], ['c1c3']],
      novixxiaCheckmate: [['h6a6']],
      novixxiaSetup: [['d3d4']],
      novixxiaStalemate: [['c5b6']],
      novixxiaLone: [['e4e5']],
    };
    assert.deepEqual(Object.keys(solutions).sort(), Object.keys(byKey).sort());
    for (const [key, stages] of Object.entries(solutions)) {
      const stage = byKey[key];
      assert.equal(stages.length, stage.levels.length, key);
      stage.levels.forEach((level, index) => {
        const remaining = new Set(readKeys(level.apples));
        const chess = makeChess(level.fen, level.emptyApples ? [] : [...remaining]);
        const solution = stages[index];
        assert.ok(solution.length <= level.nbMoves, `${key} level ${index + 1}: gold score is unreachable`);
        for (const [i, uci] of solution.entries()) {
          const orig = uci.slice(0, 2) as Key;
          const dest = uci.slice(2, 4) as Key;
          assert.ok(chess.move(orig, dest), `${key} level ${index + 1}: illegal ${uci}`);
          remaining.delete(dest);
          if (i < solution.length - 1) chess.setColor(level.color);
        }
        assert.equal(remaining.size, 0, `${key} level ${index + 1}: missed stars`);
        if (level.success) {
          const data: AssertData = {
            chess,
            vm: {
              score: 0,
              completed: false,
              failed: false,
              lastStep: false,
              willComplete: false,
              nbMoves: solution.length,
            },
            scenario: {
              isComplete: () => false,
              isFailed: () => false,
              opponent: () => {},
              player: () => false,
            },
          };
          assert.equal(level.success(data), true, `${key} level ${index + 1}: goal not met`);
          assert.equal(level.failure?.(data) ?? false, false, `${key} level ${index + 1}: marked failed`);
        }
      });
    }
  });
});

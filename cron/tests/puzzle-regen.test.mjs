import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const script = fileURLToPath(new URL('../mongodb-puzzle-regen-paths.js', import.meta.url));
let dir;
let mongo;
let port;

const uri = db => `mongodb://127.0.0.1:${port}/${db}?serverSelectionTimeoutMS=300`;
const shell = (db, ...args) =>
  execFileAsync('mongosh', ['--quiet', '--norc', uri(db), ...args], { timeout: 15000 });
const evaluate = (db, expression) => shell(db, '--eval', expression);
const paths = async db => {
  const { stdout } = await evaluate(db, 'print(JSON.stringify(db.puzzle2_path.find().toArray()))');
  return JSON.parse(stdout);
};

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'novixxia-path-test-'));
  const socket = createServer();
  await new Promise(resolve => socket.listen(0, '127.0.0.1', resolve));
  port = socket.address().port;
  await new Promise(resolve => socket.close(resolve));
  mongo = spawn('mongod', [
    '--bind_ip', '127.0.0.1', '--port', String(port), '--dbpath', dir, '--quiet', '--nounixsocket'
  ], { stdio: 'ignore' });
  let spawnError;
  mongo.on('error', error => { spawnError = error; });
  for (let i = 0; i < 30; i++) {
    if (spawnError) throw spawnError;
    if (mongo.exitCode !== null) throw new Error(`Test mongod exited: ${mongo.exitCode}`);
    try {
      await evaluate('admin', 'db.runCommand({ping: 1})');
      return;
    } catch {
      await sleep(100);
    }
  }
  throw new Error('Test mongod did not start');
});

after(async () => {
  if (mongo && mongo.exitCode === null && mongo.signalCode === null) {
    const exited = new Promise(resolve => mongo.once('exit', resolve));
    mongo.kill('SIGTERM');
    await exited;
  }
  if (dir) await rm(dir, { recursive: true, force: true });
});

test('five puzzles without openings produce selectable paths', async () => {
  const puzzles = Array.from({ length: 5 }, (_, i) => ({
    _id: `puz0${i}`, glicko: { r: 1500, d: 500 }, themes: [], vote: 1
  }));
  await evaluate('small', `db.puzzle2_puzzle.insertMany(${JSON.stringify(puzzles)})`);
  await shell('small', '--file', script);
  const result = await paths('small');
  for (const tier of ['top', 'good', 'all']) {
    const matching = result.filter(p =>
      p.theme === 'mix' && p.tier === tier && p.min <= `mix|${tier}|1500` && p.max >= `mix|${tier}|1500`
    );
    assert.ok(matching.length, `missing selectable ${tier} path`);
    if (tier === 'all') assert.deepEqual(new Set(matching.flatMap(p => p.ids)), new Set(puzzles.map(p => p._id)));
  }
  const firstGeneration = result[0].gen;
  await shell('small', '--file', script);
  const regenerated = await paths('small');
  assert.ok(regenerated.length);
  assert.ok(regenerated.every(p => p.gen !== firstGeneration));
});

test('one puzzle produces an all-tier path', async () => {
  await evaluate('single', 'db.puzzle2_puzzle.insertOne({_id: "only1", glicko: {r: 1500, d: 500}, themes: [], vote: 1})');
  await shell('single', '--file', script);
  const result = await paths('single');
  assert.ok(result.some(p => p.theme === 'mix' && p.tier === 'all' && p.ids.includes('only1') &&
    p.min <= 'mix|all|1500' && p.max >= 'mix|all|1500'));
});

test('sparse rating buckets cover the rating range for themes and openings', async () => {
  const puzzles = [700, 1500, 2300].flatMap((rating, group) =>
    Array.from({ length: 5 }, (_, i) => ({
      _id: `p${group}${i}aa`, glicko: { r: rating, d: 500 }, themes: ['fork'],
      opening: ['novixxiaOpening'], vote: 1
    }))
  );
  await evaluate('sparse', `db.puzzle2_puzzle.insertMany(${JSON.stringify(puzzles)})`);
  await shell('sparse', '--file', script);
  const result = await paths('sparse');
  for (const theme of ['mix', 'fork', 'novixxiaOpening']) {
    for (const tier of ['top', 'good', 'all']) {
      const selected = result.filter(p => p.theme === theme && p.tier === tier);
      assert.ok(selected.length, `missing ${theme} ${tier} paths`);
      for (let rating = 100; rating <= 9999; rating++) {
        const key = `${theme}|${tier}|${String(rating).padStart(4, '0')}`;
        assert.ok(selected.some(p => p.min <= key && p.max >= key), `uncovered ${key}`);
      }
      for (const path of selected) {
        assert.ok(path.ids.length);
        for (const id of path.ids) {
          const rating = puzzles.find(p => p._id === id).glicko.r;
          const key = `${theme}|${tier}|${String(rating).padStart(4, '0')}`;
          assert.ok(path.min <= key && path.max >= key, `wrong rating range for ${id}`);
        }
      }
    }
  }
});

test('distinct fractional buckets with the same integer rating have unique path IDs', async () => {
  const puzzles = Array.from({ length: 1000 }, (_, i) => ({
    _id: `fraction${i}`, glicko: { r: 1500 + i / 10000, d: 500 }, themes: ['fork'], vote: 1
  }));
  await evaluate('fractional', `db.puzzle2_puzzle.insertMany(${JSON.stringify(puzzles)})`);
  await shell('fractional', '--file', script);
  const result = await paths('fractional');
  assert.ok(result.filter(p => p.theme === 'fork' && p.tier === 'all').length > 1);
});

test('an empty puzzle collection does not erase existing paths', async () => {
  await evaluate('empty', 'db.puzzle2_path.insertOne({_id: "existing", gen: 1})');
  await assert.rejects(shell('empty', '--file', script));
  assert.equal((await paths('empty'))[0]._id, 'existing');
});

test('no eligible puzzles does not erase existing paths', async () => {
  await evaluate('ineligible', `
    db.puzzle2_path.insertOne({_id: "existing", gen: 1});
    db.puzzle2_puzzle.insertOne({_id: "bad01", glicko: {r: 1500, d: 500}, themes: [], vote: 1, issue: true});
  `);
  await assert.rejects(shell('ineligible', '--file', script));
  assert.equal((await paths('ineligible'))[0]._id, 'existing');
});

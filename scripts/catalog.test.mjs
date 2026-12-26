import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { readCatalog } from '../src/catalog.ts';

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'hayashi-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'data'));
  const file = join(cwd, 'data/sake.sqlite');
  copyFileSync('data/sake.sqlite', file);
  const run = (...args) => execFileSync(process.execPath, [resolve('scripts/catalog.mjs'), ...args],
    { cwd, encoding: 'utf8', stdio: 'pipe' });
  return { file, run };
}

test('every listed sake has a valid photo, brand and region', () => {
  const { bottles, regions, brands } = readCatalog();
  assert.ok(bottles.length);
  assert.ok(brands.every(b => b.photo));
  assert.deepEqual(new Set(bottles.map(b => b.brand)), new Set(brands.map(b => b.id)));
  assert.deepEqual(new Set(bottles.map(b => b.area.id)), new Set(regions.map(r => r.id)));
});

test('the editor changes just the requested sake and preserves Japanese text', t => {
  const { file, run } = fixture(t);
  const catalog = readCatalog(file);
  const bottle = catalog.bottles[0];
  const tasting = "林のおすすめ · pear's sweetness";
  run('set', bottle.id, 'tasting_note', tasting);
  assert.equal(JSON.parse(run('show', bottle.id)).tasting_note, tasting);
  bottle.taste = tasting;
  assert.deepEqual(readCatalog(file), catalog);
  assert.throws(() => run('set', bottle.id, 'id', 'new-id'));
  assert.throws(() => run('set', 'unknown sake', 'tasting_note', tasting));
});

test('the featured guide follows the sake record and filters follow shelf membership', t => {
  const { file, run } = fixture(t);
  const { notes, bottles } = readCatalog(file);
  run('set', notes[0].slug, 'tasting_note', 'A change to the featured sake.');
  assert.equal(readCatalog(file).notes[0].summary, 'A change to the featured sake.');
  const db = new DatabaseSync(file);
  try {
    db.prepare('UPDATE sakes SET catalog_position = NULL WHERE brand_id = ?').run(bottles[0].brand);
    assert.ok(!readCatalog(file).brands.some(b => b.id === bottles[0].brand));
    db.prepare("UPDATE sakes SET photo = '../invalid.webp' WHERE catalog_position IS NOT NULL").run();
    assert.throws(() => readCatalog(file), /invalid photo/);
  } finally {
    db.close();
  }
});

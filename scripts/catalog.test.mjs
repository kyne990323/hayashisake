import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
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

test('prefecture choices use the official name order and follow the listed bottles', t => {
  const { file } = fixture(t);
  const db = new DatabaseSync(file);
  try {
    const names = db.prepare('SELECT id, name, name_ja AS ja FROM prefectures ORDER BY position').all();
    assert.equal(names.length, 47);
    assert.deepEqual(names.slice(14, 16).map(p => [p.name, p.ja]), [['Niigata','新潟'], ['Toyama','富山']]);
    const { bottles, prefectures } = readCatalog(file);
    const ids = new Set(bottles.map(b => b.maker.prefectureId));
    assert.deepEqual(prefectures.map(p => p.id), names.map(p => p.id).filter(id => ids.has(id)));
    const update = db.prepare('UPDATE brands SET prefecture=?, prefecture_ja=? WHERE id=?');
    update.run('Toyama', '富山県', bottles[0].brand);
    const revised = readCatalog(file);
    assert.ok(revised.prefectures.some(p => p.id === 'toyama'));
    assert.equal(revised.bottles[0].maker.prefectureId, 'toyama');
    update.run('Toyama', '新潟県', bottles[0].brand);
    assert.throws(() => readCatalog(file), /prefecture names/);
  } finally {
    db.close();
  }
});

test('each selectable brand has a distinct sourced logo, separate from product art', t => {
  const { file } = fixture(t);
  const { brands, bottles } = readCatalog(file);
  const marks = new Set(brands.map(b => b.photo));
  assert.equal(marks.size, brands.length);
  assert.ok(brands.every(b => b.logoSource.startsWith('https://')));
  assert.ok(bottles.every(b => !marks.has(b.photo)));
  const db = new DatabaseSync(file);
  try {
    db.prepare('UPDATE brands SET label_photo=? WHERE id=?').run(bottles[0].photo, brands[0].id);
    assert.throws(() => readCatalog(file), /brand mark/);
  } finally {
    db.close();
  }
});

test('reviewed bottle outlines stay paired with their Kagataya originals', () => {
  const { bottles } = readCatalog();
  const outlines = JSON.parse(readFileSync('src/bottle-outlines.json', 'utf8'));
  for (const bottle of bottles) {
    const shape = outlines[bottle.id];
    assert.ok(shape, 'Trace the listed bottle ' + bottle.id);
    assert.equal(new URL(bottle.sourceImage).pathname.split('/').pop(), shape.image);
    assert.match(shape.path, /^M[\d .MLQC]+Z$/);
    assert.ok(shape.top > 0 && shape.top < shape.bottom && shape.bottom <= 800);
    assert.ok(shape.center > 0 && shape.center < 533);
  }
});

test('the editor changes just the requested sake and preserves Japanese text', t => {
  const { file, run } = fixture(t);
  const catalog = readCatalog(file);
  const bottle = catalog.bottles[0];
  const tasting = "林のおすすめ · pear's sweetness";
  run('set', bottle.id, 'tasting_note', tasting);
  assert.equal(JSON.parse(run('show', bottle.id)).tasting_note, tasting);
  bottle.taste = tasting;
  for (const guide of catalog.notes.filter(g => g.slug === bottle.id)) guide.summary = tasting;
  assert.deepEqual(readCatalog(file), catalog);
  assert.throws(() => run('set', bottle.id, 'id', 'new-id'));
  assert.throws(() => run('set', 'unknown sake', 'tasting_note', tasting));
});

test('Kagataya entries preserve the source distinctions and missing measurements', () => {
  const { bottles, notes } = readCatalog();
  const byCode = code => bottles.find(b => Number(b.code) === code);
  assert.equal(new Set(bottles.map(b => b.source)).size, bottles.length);
  assert.ok(notes.every(n => bottles.some(b => b.id === n.slug)));
  assert.equal(byCode(7006).abv, '16% to under 17%');
  assert.equal(byCode(1081).polish, '50% / 55%');
  assert.equal(byCode(1678).polish, '35% and 50% blend');
  assert.equal(byCode(6833).polish, 'Undisclosed');
  assert.equal(byCode(7625).polish, null);
  assert.equal(byCode(6458).smv, '+8前後');
  assert.equal(byCode(7251).type, 'Junmai');
});

test('a swapped bottle photo or missing product record stops the build', t => {
  const { file } = fixture(t);
  const db = new DatabaseSync(file);
  const [a,b] = readCatalog(file).bottles;
  try {
    const update = db.prepare('UPDATE sakes SET photo=? WHERE id=?');
    update.run(b.photo, a.id);
    assert.throws(() => readCatalog(file), /Check the source/);
    update.run(a.photo, a.id);
    db.prepare('DELETE FROM sources WHERE sake_id=?').run(a.id);
    assert.throws(() => readCatalog(file), /Check the source/);
  } finally {
    db.close();
  }
});

test('the featured bottle follows the sake record and filters follow shelf membership', t => {
  const { file, run } = fixture(t);
  const { notes, bottles } = readCatalog(file);
  run('set', notes[0].slug, 'tasting_note', 'A change to the featured sake.');
  assert.equal(readCatalog(file).notes[0].summary, 'A change to the featured sake.');
  const db = new DatabaseSync(file);
  try {
    db.prepare('UPDATE sakes SET catalog_position = NULL WHERE brand_id = ?').run(bottles[0].brand);
    assert.ok(!readCatalog(file).brands.some(b => b.id === bottles[0].brand));
    db.prepare('UPDATE sakes SET catalog_position = NULL WHERE id = ?').run(notes[0].slug);
    const revised = readCatalog(file);
    assert.ok(revised.bottles.some(b => b.id === revised.notes[0].slug));
    assert.notEqual(revised.notes[0].slug, notes[0].slug);
    db.prepare("UPDATE sakes SET photo = '../invalid.webp' WHERE catalog_position IS NOT NULL").run();
    assert.throws(() => readCatalog(file), /invalid photo/);
  } finally {
    db.close();
  }
});

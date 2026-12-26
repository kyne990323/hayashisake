import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';

const file = 'data/sake.sqlite';
const [command = 'list', id, field, value, ...extra] = process.argv.slice(2);
const fields = ['name', 'name_ja', 'style', 'tasting_note', 'description', 'pairing', 'pairing_ja'];

function run(db) {
  if (command === 'list' && !id) {
    console.table(db.prepare(`
      SELECT s.id, b.name AS brand, s.name, b.prefecture, s.catalog_position AS position
      FROM sakes s JOIN brands b ON s.brand_id = b.id
      ORDER BY s.catalog_position NULLS LAST, s.id
    `).all());
    return;
  }
  if (command === 'show' && id && !field) {
    const row = db.prepare(`
      SELECT s.*, b.name AS brand, b.brewery, b.prefecture, r.name AS region
      FROM sakes s JOIN brands b ON b.id = s.brand_id JOIN regions r ON r.id = b.region_id
      WHERE s.id = ?
    `).get(id);
    if (!row) throw new Error('Unknown sake ID.');
    const guide = db.prepare('SELECT * FROM tasting_guides WHERE sake_id = ?').get(id);
    const source = db.prepare('SELECT * FROM sources WHERE sake_id = ?').get(id);
    const specs = db.prepare('SELECT * FROM specifications WHERE sake_id = ?').get(id);
    console.log(JSON.stringify({ ...row, guide, source, specs }, null, 2));
    return;
  }
  if (command === 'set' && fields.includes(field) && value?.trim() && !extra.length) {
    // Only the column name comes from the fixed list. Both inputs are bound values.
    const result = db.prepare(`UPDATE sakes SET ${field} = ? WHERE id = ?`).run(value.trim(), id);
    if (!result.changes) throw new Error('Unknown sake ID.');
    console.log(`Updated ${field} for ${id} locally.`);
    return;
  }
  throw new Error('Use list, show <id>, or set <id> <field> "<value>". Fields include ' + fields.join(', '));
}

if (!existsSync(file)) throw new Error('Run this command in the project folder containing data/sake.sqlite.');
const db = new DatabaseSync(file, { readOnly: command !== 'set' });
try {
  run(db);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  db.close();
}

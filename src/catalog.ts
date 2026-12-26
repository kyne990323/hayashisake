import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

type Region = { id: string; en: string; ja: string };
type Brand = {
  id: string; name: string; ja: string; brewery: string;
  region: string; prefecture: string; place: string; photo: string;
};
type Bottle = {
  id: string; brand: string; name: string; ja: string; edition: string;
  type: string; taste: string; detail: string; pairing: string; dish: string; photo: string;
};
type Guide = {
  slug: string; short: string; kanji: string; title: string; subtitle: string; japanese: string;
  brewery: string; region: string; prefecture: string; rice: string; dish: string; dishJa: string;
  summary: string; first: string; pairing: string; finish: string; palette: string;
  firstShort: string; finishShort: string;
};

// Server-side only. Each dev refresh or static build reads the current database.
export function readCatalog(file = 'data/sake.sqlite') {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    if (db.prepare('PRAGMA foreign_key_check').get()) {
      throw new Error('Broken relationship in data/sake.sqlite. Check the brand, region and sake IDs.');
    }
    const regions = db.prepare(`
      SELECT id, name AS en, name_ja AS ja FROM regions
      ORDER BY position
    `).all() as Region[];
    const brands = db.prepare(`
      SELECT b.id, b.name, b.name_ja AS ja, b.brewery, b.prefecture,
             b.prefecture_ja AS place, b.region_id AS region,
             coalesce(b.label_photo, s.photo) AS photo
      FROM brands b JOIN sakes s ON s.brand_id = b.id
      WHERE s.catalog_position IS NOT NULL
      GROUP BY b.id ORDER BY min(s.catalog_position)
    `).all() as Brand[];
    const rows = db.prepare(`
      SELECT id, brand_id AS brand, name, name_ja AS ja, edition, style AS type,
             tasting_note AS taste, description AS detail, pairing, pairing_ja AS dish, photo
      FROM sakes WHERE catalog_position IS NOT NULL ORDER BY catalog_position
    `).all() as Bottle[];
    for (const b of [...brands, ...rows]) {
      if (!/^[a-z0-9_-]+\.(webp|png|jpe?g|avif)$/i.test(b.photo) ||
          !existsSync(join(process.cwd(), 'public/sake', b.photo))) {
        throw new Error(`Missing or invalid photo for ${b.id} in public/sake: ${b.photo}`);
      }
    }
    const bottles = rows.map(b => {
      const maker = brands.find(brand => brand.id === b.brand)!;
      const area = regions.find(region => region.id === maker.region)!;
      return { ...b, maker, area, title: [maker.name, b.edition].filter(Boolean).join(' ') };
    });

    const notes = db.prepare(`
      SELECT s.id AS slug, b.name AS short, b.name_ja AS kanji,
             trim(b.name || ' ' || s.edition) AS title, s.name AS subtitle,
             b.name_ja || ' ' || s.name_ja AS japanese, b.brewery,
             b.prefecture AS region, b.prefecture_ja AS prefecture, g.rice,
             s.pairing AS dish, s.pairing_ja AS dishJa, s.tasting_note AS summary,
             g.first_sip AS first, g.pairing_note AS pairing, g.finish, g.palette,
             g.first_sip_short AS firstShort, g.finish_short AS finishShort
      FROM tasting_guides g JOIN sakes s ON s.id = g.sake_id
      JOIN brands b ON b.id = s.brand_id ORDER BY g.position
    `).all() as Guide[];
    if (!notes.length) throw new Error('The homepage requires a featured tasting guide.');
    const areas = regions.filter(r => brands.some(b => b.region === r.id));
    return { regions: areas, brands, bottles, notes };
  } finally {
    db.close();
  }
}

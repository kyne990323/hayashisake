import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

type Region = { id: string; en: string; ja: string };
type Prefecture = { id: string; name: string; ja: string };
type Brand = {
  id: string; name: string; ja: string; brewery: string;
  region: string; prefectureId: string; prefecture: string; place: string; photo: string; breweryJa: string; logoSource: string;
};
type Bottle = {
  id: string; brand: string; name: string; ja: string; edition: string;
  type: string; taste: string; detail: string; pairing: string; dish: string; photo: string;
  source: string; sourceName: string; sourceLabel: string; sourceImage: string; code: string;
  volume: number; alcohol: string; rice: string | null; polishing: string | null;
  smv: string | null; acidity: string | null; amino: string | null; yeast: string | null;
  treatment: string; storage: string; chart: string; sourceStyle: string;
};
type Feature = {
  slug: string; title: string; subtitle: string; japanese: string; brewery: string; region: string;
  summary: string; firstShort: string; finishShort: string;
};

// Kagataya's ranges have an exclusive upper limit. Preserve that limit in the English copy.
function strength(value: string) {
  const range = value.match(/^(\d+(?:\.\d+)?)以上(\d+(?:\.\d+)?)未満$/);
  if (range) return range[1] + '% to under ' + range[2] + '%';
  if (/^\d+(?:\.\d+)?(?:\(原酒\))?$/.test(value)) return value.replace('(原酒)', '') + '%';
  return value;
}

function polish(value: string | null) {
  if (!value) return null;
  if (value === '非公開') return 'Undisclosed';
  const blend = value.match(/^精米歩合(\d+)と精米歩合(\d+)のブレンド$/);
  if (blend) return blend[1] + '% and ' + blend[2] + '% blend';
  if (/^\d+(?:\/\d+)*$/.test(value)) return value.split('/').map(v => v + '%').join(' / ');
  return value;
}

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
    const prefectures = db.prepare(`
      SELECT id, name, name_ja AS ja FROM prefectures ORDER BY position
    `).all() as Prefecture[];
    const brands = db.prepare(`
      SELECT b.id, b.name, b.name_ja AS ja, b.brewery, b.brewery_ja AS breweryJa, b.prefecture,
             b.prefecture_ja AS place, lower(b.prefecture) AS prefectureId, b.region_id AS region,
             b.label_photo AS photo, b.label_source AS logoSource
      FROM brands b JOIN sakes s ON s.brand_id = b.id
      WHERE s.catalog_position IS NOT NULL
      GROUP BY b.id ORDER BY min(s.catalog_position)
    `).all() as Brand[];
    const rows = db.prepare(`
      SELECT s.id, s.brand_id AS brand, s.name, s.name_ja AS ja, s.edition, s.style AS type,
             s.tasting_note AS taste, s.description AS detail, s.pairing, s.pairing_ja AS dish, s.photo,
             x.url AS source, x.label AS sourceLabel, x.provider AS sourceName, x.image_url AS sourceImage,
             x.product_code AS code, v.volume_ml AS volume, v.type_ja AS sourceStyle, v.alcohol, v.rice, v.polishing, v.yeast,
             v.smv, v.acidity, v.amino_acid AS amino, v.pasteurization AS treatment,
             v.storage, v.taste_chart AS chart
      FROM sakes s LEFT JOIN sources x ON x.sake_id=s.id
      LEFT JOIN specifications v ON v.sake_id=s.id
      WHERE s.catalog_position IS NOT NULL ORDER BY s.catalog_position
    `).all() as Bottle[];
    for (const brand of brands) {
      const origin = prefectures.find(p => p.name === brand.prefecture);
      const shortName = brand.place === '北海道' ? brand.place : brand.place.replace(/[都府県]$/, '');
      if (!origin || origin.ja !== shortName) {
        throw new Error('Check the English and Japanese prefecture names for ' + brand.id);
      }
      if (!brand.photo?.startsWith('https://') || !brand.logoSource?.startsWith('https://') ||
          rows.some(b => b.photo === brand.photo)) {
        throw new Error('Missing or invalid brand mark for ' + brand.id);
      }
    }
    for (const b of rows) {
      if (/^https:\/\/makeshop-multi-images\.akamaized\.net\/kagataya\/itemimages\/\d{12}(?:_[a-zA-Z0-9]+)?\.(?:jpg|png)$/.test(b.photo)) continue;
      if (!/^[a-z0-9_-]+\.(webp|png|jpe?g|avif)$/i.test(b.photo) ||
          !existsSync(join(process.cwd(), 'public/sake', b.photo))) {
        throw new Error(`Missing or invalid photo for ${b.id} in public/sake: ${b.photo}`);
      }
    }
    const bottles = rows.map(b => {
      if (!b.source || b.source !== 'https://www.kagataya.net/shopdetail/' + b.code + '/' ||
          !b.sourceLabel?.endsWith(b.volume + 'ml') || !b.alcohol ||
          (b.photo.startsWith('https:') && (b.photo !== b.sourceImage || !b.photo.includes('/' + b.code)))) {
        throw new Error('Check the source, specifications and photo for ' + b.id);
      }
      const maker = brands.find(brand => brand.id === b.brand)!;
      const area = regions.find(region => region.id === maker.region)!;
      return { ...b, maker, area, abv: strength(b.alcohol), polish: polish(b.polishing),
        title: [maker.name, b.edition].filter(Boolean).join(' ') };
    });

    const notes = db.prepare(`
      SELECT s.id AS slug, trim(b.name || ' ' || s.edition) AS title, s.name AS subtitle,
             b.name_ja || ' ' || s.name_ja AS japanese, b.brewery, b.prefecture AS region,
             s.tasting_note AS summary, g.first_sip_short AS firstShort, g.finish_short AS finishShort
      FROM tasting_guides g JOIN sakes s ON s.id = g.sake_id
      JOIN brands b ON b.id = s.brand_id
      WHERE s.catalog_position IS NOT NULL ORDER BY g.position
    `).all() as Feature[];
    if (!notes.length) throw new Error('The homepage needs a featured bottle from the catalog.');
    const areas = regions.filter(r => brands.some(b => b.region === r.id));
    const listed = prefectures.filter(p => brands.some(b => b.prefectureId === p.id));
    return { regions: areas, prefectures: listed, brands, bottles, notes };
  } finally {
    db.close();
  }
}

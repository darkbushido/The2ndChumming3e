/**
 * Drug icons · TODO 180 — `scripts/data/drug-icons.mjs` (`DrugIcons`) by what a drug is, then how it is taken;
 * drawn in `tools/build-item-icons.mjs` (`DRUG_ICONS`); packs restocked; 0.10.0 migration on stock pictures only.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DrugIcons } from '../scripts/data/drug-icons.mjs';
import { itemIcon, restockImage, isStockImage, allIconNames, TYPE_ART, ICON_DIR } from '../scripts/data/item-icons.mjs';
import { DRUG_ICONS, OUT } from '../tools/build-item-icons.mjs';

export const name = 'drug-icons';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const I = n => `${ICON_DIR}/${n}.svg`;
const drug = (name, vector) => DrugIcons.iconOf({ type: 'drug', name, system: { vector } });

export async function run(t) {
  const cases = [
    ['Jazz', 'Inhalation', 'drug-inhaler'],
    ['Hyper', 'Inhalation or Injection', 'drug-inhaler'],      // the first route written wins
    ['Fugu 5', 'Injection/Ingestion', 'drug-poison'],          // what it is beats how it is taken
    ['Long Haul', 'Injection', 'drug-syringe'],
    ['Anabolic Steroids', 'Ingestion, Injection', 'drug-pill'],
    ['Cram', 'Ingestion, inhalation', 'drug-pill'],
    ['Altyerre', 'Contact', 'drug-patch'],
    ['CS/Tear Gas', 'Contact or inhalation', 'drug-gas'],
    ['Neuro-stun IX', 'Contact or Inhalation', 'drug-gas'],
    ['Ebola Plus (1 dose)', '', 'drug-pathogen'],
    ['Arsenic', 'Ingestion', 'drug-poison'],
    ['Cyanide', 'Ingestion, inhalation, injection', 'drug-poison'],
    ['Something New', '', 'drug-pill'],
  ];
  for (const [n, v, want] of cases) t.is(`drug "${n}" (${v || 'no vector'})`, drug(n, v), want);
  t.is('another type: none', DrugIcons.iconOf({ type: 'gear', name: 'Jazz' }), null);
  t.is('itemIcon routes drugs here', itemIcon({ type: 'drug', name: 'Jazz', system: { vector: 'Inhalation' } }), I('drug-inhaler'));

  const stems = DrugIcons.allNames();
  t.ok('every drug icon is in allIconNames', stems.every(n => allIconNames().includes(n)));
  t.eq('every drug icon is drawn', stems.filter(n => !DRUG_ICONS[n]), []);
  t.eq('every drawn drug icon is used', Object.keys(DRUG_ICONS).filter(n => !stems.includes(n)), []);
  t.eq('every drug icon is on disk', stems.filter(n => !existsSync(join(OUT, `${n}.svg`))), []);

  const off = [], seen = new Set();
  for (const pack of readdirSync(join(ROOT, 'packs-src'))) for (const f of readdirSync(join(ROOT, 'packs-src', pack))) {
    const d = JSON.parse(readFileSync(join(ROOT, 'packs-src', pack, f), 'utf8')).doc;
    if (d?.type !== 'drug') continue;
    const want = itemIcon(d);
    seen.add(want);
    if (isStockImage(d.img) && d.img !== want) off.push(`${pack}: ${d.name} ${d.img}`);
  }
  t.eq('every shipped drug with a stock picture carries its icon (run tools/apply-item-icons.mjs)', off.slice(0, 10), []);
  t.ok('the shipped drugs use every icon', Object.keys(DRUG_ICONS).every(n => seen.has(I(n))));

  const fix = item => DrugIcons.fixItem(item, restockImage);
  const jazz = { type: 'drug', name: 'Jazz', system: { vector: 'Inhalation' } };
  t.eq('an owned drug on the old texture moves to its icon', fix({ ...jazz, img: TYPE_ART.drug }), { img: I('drug-inhaler') });
  t.is('…one someone chose is kept', fix({ ...jazz, img: 'worlds/test/jazz.webp' }), null);
  t.is('…idempotent', fix({ ...jazz, img: I('drug-inhaler') }), null);
  t.is('the migration touches only drugs', fix({ type: 'melee', name: 'Katana', img: TYPE_ART.melee, system: { category: 'EDG' } }), null);
  const mig = readFileSync(join(ROOT, 'scripts', 'SR3EMigrations.js'), 'utf8');
  t.ok('a 0.10.0 migration runs DrugIcons.fixItem with restockImage', /version: '0\.10\.0',[\s\S]{0,700}DrugIcons\.fixItem\(item, restockImage\)/.test(mig));
}

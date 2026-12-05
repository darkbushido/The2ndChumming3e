/**
 * Firearm silhouettes · TODO 181 — one per weapon class, `scripts/data/firearm-icons.mjs` (`FirearmIcons`), drawn in
 * `tools/build-item-icons.mjs` (`FIREARM_ICONS`); packs restocked; the 0.10.0 migration moves owned copies (stock only).
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FirearmIcons, FIREARM_ICON_OF } from '../scripts/data/firearm-icons.mjs';
import { itemIcon, restockImage, isStockImage, TYPE_ART, ICON_DIR } from '../scripts/data/item-icons.mjs';
import { FIREARM_ICONS, OUT } from '../tools/build-item-icons.mjs';

export const name = 'firearm-icons';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const I = n => `${ICON_DIR}/${n}.svg`;
const gun = category => FirearmIcons.iconOf({ type: 'firearm', name: 'X', system: { category } });

export async function run(t) {
  // The TODO's list: holdout / light / medium / heavy / very heavy pistol, MP, SMG, carbine, AR, sport, sniper, shotgun, MGs, minigun, GL.
  const cases = {
    HOPist: 'firearm-pistol-holdout', LPist: 'firearm-pistol-light', MPist: 'firearm-pistol-light', HPist: 'firearm-pistol-heavy',
    VHP: 'firearm-pistol-very-heavy', MaPist: 'firearm-machine-pistol', SMG: 'firearm-smg', Carb: 'firearm-carbine', LCarb: 'firearm-carbine',
    AsRf: 'firearm-assault-rifle', SptR: 'firearm-sporting-rifle', Snip: 'firearm-sniper-rifle', ShtG: 'firearm-shotgun',
    LMG: 'firearm-lmg', MMG: 'firearm-heavy-mg', HMG: 'firearm-heavy-mg', MinG: 'firearm-minigun', GrLn: 'firearm-grenade-launcher',
  };
  for (const [cat, want] of Object.entries(cases)) t.is(`category ${cat}`, gun(cat), want);
  t.ok('a carbine is not an assault rifle', gun('Carb') !== gun('AsRf'));
  t.ok('a very heavy pistol is not a heavy pistol', gun('VHP') !== gun('HPist'));
  t.is('an unknown category: none (the painted texture stays)', gun('ZZZ'), null);
  t.is('another type: none', FirearmIcons.iconOf({ type: 'melee', system: { category: 'HPist' } }), null);
  t.is('itemIcon routes firearms here', itemIcon({ type: 'firearm', name: 'X', system: { category: 'Carb' } }), I('firearm-carbine'));

  const stems = [...new Set(Object.values(FIREARM_ICON_OF))];
  t.eq('every mapped silhouette is drawn', stems.filter(n => !FIREARM_ICONS[n]), []);
  t.eq('every drawn silhouette is mapped', Object.keys(FIREARM_ICONS).filter(n => !stems.includes(n)), []);
  t.eq('every silhouette is on disk', stems.filter(n => !existsSync(join(OUT, `${n}.svg`))), []);

  const off = [], seen = new Set();
  for (const pack of readdirSync(join(ROOT, 'packs-src'))) for (const f of readdirSync(join(ROOT, 'packs-src', pack))) {
    const d = JSON.parse(readFileSync(join(ROOT, 'packs-src', pack, f), 'utf8')).doc;
    if (d?.type !== 'firearm') continue;
    const want = itemIcon(d);
    if (want) seen.add(want);
    if (want && isStockImage(d.img) && d.img !== want) off.push(`${pack}: ${d.name} ${d.img}`);
  }
  t.eq('every shipped firearm with a stock picture carries its class icon (run tools/apply-item-icons.mjs)', off.slice(0, 10), []);
  // No shipped gun is coded Carb/VHP today (the HK G38 and AUG-CSL carbines are filed SptR upstream): the new
  // silhouettes reach a GM's own items. The packs still show a dozen-plus distinct classes.
  t.ok('the shipped firearms use many silhouettes, not one', seen.size >= 15);

  const fix = item => FirearmIcons.fixItem(item, restockImage);
  const carb = { type: 'firearm', name: 'Ares Alpha', system: { category: 'Carb' } };
  t.eq('an owned carbine on the old assault-rifle icon moves to the carbine', fix({ ...carb, img: I('firearm-assault-rifle') }), { img: I('firearm-carbine') });
  t.eq('…on the old texture too', fix({ ...carb, img: TYPE_ART.firearm }), { img: I('firearm-carbine') });
  t.is('…one someone chose is kept', fix({ ...carb, img: 'worlds/test/alpha.webp' }), null);
  t.is('…idempotent', fix({ ...carb, img: I('firearm-carbine') }), null);
  t.is('the migration touches only firearms', fix({ type: 'melee', name: 'Katana', img: TYPE_ART.melee, system: { category: 'EDG' } }), null);
  const mig = readFileSync(join(ROOT, 'scripts', 'SR3EMigrations.js'), 'utf8');
  t.ok('a 0.10.0 migration runs FirearmIcons.fixItem with restockImage', /version: '0\.10\.0',[\s\S]{0,700}FirearmIcons\.fixItem\(item, restockImage\)/.test(mig));
}

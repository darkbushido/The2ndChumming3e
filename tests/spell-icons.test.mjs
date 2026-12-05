/**
 * Spell circles · TODO 186 — `scripts/data/spell-icons.mjs` (`SpellIcons`): colour by category, glyph by sub-kind,
 * ring by Mana/Physical; drawn in `tools/build-item-icons.mjs` (`SPELL_ICONS`); 0.10.0 migration on stock pictures only.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SpellIcons } from '../scripts/data/spell-icons.mjs';
import { itemIcon, restockImage, isStockImage, allIconNames, TYPE_ART, ICON_DIR } from '../scripts/data/item-icons.mjs';
import { SPELL_ICONS, SPELL_COLOR, OUT } from '../tools/build-item-icons.mjs';

export const name = 'spell-icons';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const I = n => `${ICON_DIR}/${n}.svg`;
const spell = (category, type) => SpellIcons.iconOf({ type: 'spell', name: 'X', system: { category, type } });

export async function run(t) {
  t.is('Manabolt: combat, mana', spell('Combat', 'Mana'), 'spell-combat-mana');
  t.is('Powerbolt: combat, physical', spell('Combat', 'Physical'), 'spell-combat-physical');
  t.is('Detect Life: detection, mana', spell('Detection', 'Mana'), 'spell-detection-mana');
  t.is('Heal: health, mana', spell('Health', 'Mana'), 'spell-health-mana');
  t.is('Invisibility: illusion, mana', spell('Illusion', 'Mana'), 'spell-illusion-mana');
  t.is('Fireball: elemental, physical', spell('Elemental', 'Physical'), 'spell-elemental-physical');
  t.is('Levitate: telekinetic', spell('Telekinetic', 'Physical'), 'spell-telekinetic-physical');
  t.is('Control Actions: control', spell('Control', 'Mana'), 'spell-control-mana');
  t.is('Armor: transformation', spell('Transformation', 'Physical'), 'spell-transformation-physical');
  t.is('a category is read case-blind', spell('  COMBAT ', 'mana'), 'spell-combat-mana');
  t.is('no category: a plain manipulation circle', spell('', 'Physical'), 'spell-manipulation-physical');
  t.is('no type reads as physical', spell('Health', ''), 'spell-health-physical');
  t.is('another type: none', SpellIcons.iconOf({ type: 'skill', system: { category: 'Combat' } }), null);
  t.is('itemIcon routes spells here', itemIcon({ type: 'spell', name: 'Manabolt', system: { category: 'Combat', type: 'Mana' } }), I('spell-combat-mana'));

  // The colour is the category; the Manipulation sub-kinds wear Manipulation's colour (TODO 186).
  const color = n => SPELL_ICONS[n][0];
  t.is('combat is red', color('spell-combat-mana'), SPELL_COLOR.combat);
  t.ok('every Manipulation sub-kind is in Manipulation\'s colour',
    ['control', 'elemental', 'telekinetic', 'transformation'].every(k => color(`spell-${k}-physical`) === SPELL_COLOR.manipulation));
  t.is('the five categories have five colours', new Set(Object.values(SPELL_COLOR)).size, 5);
  t.ok('mana and physical rings differ', SPELL_ICONS['spell-health-mana'][1] !== SPELL_ICONS['spell-health-physical'][1]);

  const stems = SpellIcons.allNames();
  t.is('18 circles: 9 kinds × mana/physical', stems.length, 18);
  t.ok('every circle is in allIconNames', stems.every(n => allIconNames().includes(n)));
  t.eq('every circle is drawn', stems.filter(n => !SPELL_ICONS[n]), []);
  t.eq('every circle is on disk', stems.filter(n => !existsSync(join(OUT, `${n}.svg`))), []);

  const off = [], unknown = [];
  for (const pack of readdirSync(join(ROOT, 'packs-src'))) for (const f of readdirSync(join(ROOT, 'packs-src', pack))) {
    const d = JSON.parse(readFileSync(join(ROOT, 'packs-src', pack, f), 'utf8')).doc;
    if (d?.type !== 'spell') continue;
    const want = itemIcon(d);
    if (isStockImage(d.img) && d.img !== want) off.push(`${pack}: ${d.name} ${d.img}`);
    if (d.system?.category && !['combat', 'detection', 'health', 'illusion', 'manipulation', 'control', 'elemental', 'telekinetic', 'transformation'].includes(d.system.category.toLowerCase())) unknown.push(d.system.category);
  }
  t.eq('every shipped spell with a stock picture carries its circle (run tools/apply-item-icons.mjs)', off.slice(0, 10), []);
  t.eq('every shipped spell category has a glyph', [...new Set(unknown)], []);

  const fix = item => SpellIcons.fixItem(item, restockImage);
  const bolt = { type: 'spell', name: 'Manabolt', system: { category: 'Combat', type: 'Mana' } };
  t.eq('an owned spell on the old texture moves to its circle', fix({ ...bolt, img: TYPE_ART.spell }), { img: I('spell-combat-mana') });
  t.is('…one someone chose is kept', fix({ ...bolt, img: 'worlds/test/bolt.webp' }), null);
  t.is('…idempotent', fix({ ...bolt, img: I('spell-combat-mana') }), null);
  t.is('the migration touches only spells', fix({ type: 'melee', name: 'Katana', img: TYPE_ART.melee, system: { category: 'EDG' } }), null);
  const mig = readFileSync(join(ROOT, 'scripts', 'SR3EMigrations.js'), 'utf8');
  t.ok('a 0.10.0 migration runs SpellIcons.fixItem with restockImage', /version: '0\.10\.0',[\s\S]{0,700}SpellIcons\.fixItem\(item, restockImage\)/.test(mig));
}

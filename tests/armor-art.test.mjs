/**
 * Per-model armour pictures · TODO 306 — the PICTURES set matches styles/armor/, a pictured model shows on the designer's
 * card and goes onto the imported item (read on the book name, not the design's), the silhouette fallback, and the ComfyUI
 * prompt batch.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { ArmorArt, PICTURES, PICTURE_DIR, slug } from '../scripts/data/armor-art.mjs';
import { ArmorDesignerView as V } from '../scripts/data/armor-designer-view.mjs';
import { GearDesign } from '../scripts/data/gear-design.mjs';
import { batch, lookOf, isModel } from '../tools/armor-art-prompts.mjs';

export const name = 'armor-art';
const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

export async function run(t) {
  const dir = new URL('../styles/armor/', import.meta.url);
  const files = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5)).sort() : [];
  t.eq('PICTURES matches styles/armor/*.webp', [...PICTURES].sort(), files);
  t.ok('styles/armor has its CREDITS.md', existsSync(new URL('CREDITS.md', dir)));
  t.eq('no picture → null', ArmorArt.pictureOf('Nothing Drawn Yet'), null);

  // A pictured model, for the length of these checks (the set is empty until the batch lands).
  const jacket = { name: 'Armor Jacket', type: 'armor', img: 'icons/armor-jacket.svg', system: { cost: 900, ballistic: 5, impact: 3, installed: [] } };
  const view = { img: () => 'icons/armor-jacket.svg' };
  t.ok('unpictured card keeps its pack icon', V.pic(view, 'r', jacket).includes('icons/armor-jacket.svg'));
  t.ok('no icon → the kind\'s emoji', V.pic({ img: () => '' }, 'r', jacket).includes('vd-emoji'));
  const s = slug('Armor Jacket');
  PICTURES.add(s);
  try {
    t.eq('pictureOf', ArmorArt.pictureOf('Armor Jacket'), `${PICTURE_DIR}/armor-jacket.webp`);
    t.ok('the designer card shows the model\'s picture', V.pic(view, 'r', jacket).includes(`${PICTURE_DIR}/armor-jacket.webp`));
    const design = { ...GearDesign.blank('test'), kind: 'armor', base: 'r', name: 'Lucky Coat', mods: [] };
    const res = await GearDesign.assembleArmor(design, ref => (ref === 'r' ? structuredClone(jacket) : null));
    t.eq('the imported armour takes the picture, read on the book name', res.armor?.img, `${PICTURE_DIR}/armor-jacket.webp`);
  } finally { PICTURES.delete(s); }
  const plain = await GearDesign.assembleArmor({ ...GearDesign.blank('test'), kind: 'armor', base: 'r', mods: [] }, () => structuredClone(jacket));
  t.eq('unpictured import keeps the pack icon', plain.armor?.img, 'icons/armor-jacket.svg');

  // The web page serves the pictures from its own folder.
  t.ok('the web page points ArmorArt at armor/', /ArmorArt\.dir = 'armor'/.test(src('designer/app.js')));
  t.ok('the page build copies styles/armor', /styles', 'armor'/.test(src('tools/build-designer.mjs')));

  // The ComfyUI batch.
  const b = batch();
  t.ok('the batch covers the shipped armour models, designer grey, no shadow, no wearer',
    b.length > 90 && b.every(e => e.slug && e.prompt.includes('#242422') && e.prompt.includes('no shadow') && /person/.test(e.negative)));
  t.ok('every model gets a look of its own (no fallback)', b.every(e => e.look !== 'armoured garment'));
  t.ok('helmet options and CC mods are not models', !isModel({ type: 'armor', system: { modFor: 'armor' } }) && !b.some(e => /\(Armor\)/.test(e.name)));
  t.eq('a riot shield has a reference photo to look for', lookOf('Riot Shield, Large').reference, 'police riot shield');
  t.ok('camo colour reaches the prompt', b.find(e => e.slug === 'camo-jacket-snow')?.prompt.includes('snow camouflage'));
  t.ok('--all lists every model, pictured or not', batch(undefined, { all: true }).length === b.length + [...PICTURES].filter(p => b.every(e => e.slug !== p)).length);
}

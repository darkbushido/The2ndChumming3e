#!/usr/bin/env node
/**
 * The ComfyUI batch for the armour designer's per-model pictures · TODO 306 (TODO 300's weapon pipeline).
 *
 *   node tools/armor-art-prompts.mjs [out.json] [--all]   write the batch (default dist/armor-art/prompts.json); changes nothing else
 *
 * One entry per armour model in the shipped armour packs with no picture yet (the designer's `armor` kind — helmet
 * options and CC modifications are mods, not models): `{ slug, name, type, page, look, reference, prompt, negative }`.
 * `reference` names a real-world garment to search Wikimedia Commons for (a free-licence photo as ControlNet guidance,
 * never shipped — credit it in styles/armor/CREDITS.md as styles/weapons/CREDITS.md does); '' when the piece is pure 2060s.
 *
 * How the maintainer runs it:
 *   1. node tools/armor-art-prompts.mjs                  → dist/armor-art/prompts.json
 *   2. node tools/comfy-run.mjs dist/armor-art/prompts.json <pngs dir> --ckpt flux1-dev-fp8.safetensors [--count 3]
 *      (writes <slug>-<n>.png); copy each keeper to <keepers dir>/<slug>.png.
 *   3. python tools/key-art.py <keepers dir> styles/armor --keep-orange --tolerance 14
 *      (orange is a clothing colour here, not a gun cap; the low tolerance keeps grey cloth off the grey background)
 *   4. add the slugs to PICTURES in scripts/data/armor-art.mjs — tests/armor-art.test.mjs checks the set matches the files.
 * The prompts never name a real fashion house's look — the picture is an original drawing.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slug, PICTURES } from '../scripts/data/armor-art.mjs';
import { ArmorDesignerView } from '../scripts/data/armor-designer-view.mjs';
import { STYLE as WEAPON_STYLE, NEGATIVE as WEAPON_NEGATIVE } from './weapon-art-prompts.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * The weapon pictures' style, but a garment shown front-on, alone. Flux dev ignores the negative prompt, and asking for an
 * "invisible mannequin" or "no hands" drew a stand with gloves (the first batch, 2026-12-07) — so the prompt names neither.
 */
export const STYLE = WEAPON_STYLE.replace('side view', 'front view, the item alone and empty, isolated cutout')
  .replace('no hands, no people', 'game inventory icon');
export const NEGATIVE = `${WEAPON_NEGATIVE}, person, model, mannequin, face, head, body, skin`;

/**
 * What a piece looks like, by its name — first match wins. `[pattern, look, real-world reference to search for]`.
 * Our own words; a reference is a garment that exists today, used only as a shape guide.
 */
export const LOOKS = [
  [/shield.*electro/i, 'one rectangular grey riot shield seen straight on, copper metal electrode studs and yellow warning stripes along the edges', 'police riot shield'],
  [/shield.*ballistic/i, 'one rectangular matte black ballistic shield seen straight on, narrow viewing slot window', 'ballistic shield'],
  [/shield.*large/i, 'one tall clear polycarbonate police riot shield seen straight on, riveted grip plate', 'police riot shield'],
  [/shield/i, 'small round transparent riot shield', 'police riot shield'],
  [/hardhat/i, 'reinforced industrial hard hat with a visor', 'hard hat'],
  [/military helmet/i, 'full military combat helmet with an opaque visor and sensor mounts', 'combat helmet'],
  [/helmet/i, 'full-face armoured helmet with a tinted visor', 'motorcycle helmet'],
  [/wild hunt.*hvy/i, 'olive drab heavy hunting armour set, bulky padded plate chest rig, shoulder and thigh guards, equipment only', 'military body armor'],
  [/heavy military/i, 'heavy military powered-looking full-body plate armour, segmented plates, sealed joints', 'military body armor'],
  [/medium military/i, 'medium military full-body armour, plates over a padded combat suit', 'military body armor'],
  [/light military|wild hunt.*lgt/i, 'light military body armour: plate carrier over a combat suit, arm and leg guards', 'plate carrier'],
  [/heavy security/i, 'heavy corporate security full-body armour with a high collar, plated limbs', 'riot gear'],
  [/medium security/i, 'medium corporate security armour, plated torso and shoulders over a uniform', 'riot gear'],
  [/light security/i, 'light security armour set, plated vest with shoulder pads and two forearm plates, equipment only', 'police tactical vest'],
  [/vest with plates/i, 'armour vest with visible ceramic trauma plates', 'plate carrier'],
  [/ultra-vest|vest/i, 'sleeveless padded protective vest', 'bulletproof vest'],
  [/diving/i, 'one empty black neoprene scuba diving drysuit with a hood and padded chest panels, laid out flat', 'dry suit'],
  [/chain/i, 'shark-proof chain-mail diving suit', 'chain mail shark suit'],
  [/null suit|second skin|form-?fitting|bodysuit/i, 'one empty zip-up wetsuit-like bodysuit garment laid out flat, flat lay clothing photo layout, subtle woven reinforced panels', 'wetsuit'],
  [/forearm/i, 'pair of armoured forearm guards', 'arm guards'],
  [/gloves?/i, 'pair of tactical gloves', 'tactical gloves'],
  [/camo full suit/i, 'full-body camouflage armour suit with a hood', 'ghillie suit'],
  [/camo jacket/i, 'armoured camouflage jacket', 'camouflage jacket'],
  [/fatigues/i, 'armoured military fatigues, jacket and trousers', 'military uniform'],
  [/massaging liners/i, 'a flat rectangular quilted fabric lining panel with a grid of small embedded electronic pads and thin wires', ''],
  [/restraint melters/i, 'a black wrist cuff band with a tiny chemical cartridge and nozzle', ''],
  [/leather pants|slac|pants/i, 'pair of fabric trousers with subtle reinforced knee panels, laid out flat', 'leather trousers'],
  [/leather jacket/i, 'leather jacket with subtle armour panels', 'leather jacket'],
  [/long coat|greatcoat|coat|lined|london fog|chairman|count|majesty|merlin|profsnl/i, 'long fabric coat with subtle sewn-in padding', 'trench coat'],
  [/tux/i, 'tuxedo jacket and trousers, laid out flat', 'tuxedo'],
  [/blazer/i, 'tailored blazer with subtle reinforced lapels', 'blazer'],
  [/dress|gown/i, 'elegant full-length evening gown, laid out flat', 'evening gown'],
  [/shawl/i, 'draped silk shawl with fringe', 'shawl'],
  [/sweater/i, 'thick knit sweater', 'sweater'],
  [/jumpsuit|coverall/i, 'one-piece work coverall, laid out flat', 'coverall'],
  [/winter/i, 'hooded winter parka', 'parka'],
  [/shirt|shir/i, 'buttoned collared fabric shirt with subtle reinforced stitching', 'dress shirt'],
  [/jacket|jack\b|\bj\./i, 'zip-up street jacket made of fabric, subtle sewn-in padding panels', 'jacket'],
  [/cultural|heritage/i, 'embroidered traditional robe, laid out flat', ''],
  [/olfactory/i, 'a small aerosol spray canister next to a folded dark cloth', ''],
  [/tres chic|fine clothing/i, 'fine business suit, jacket and trousers, laid out flat', 'suit'],
  [/clothing|secure/i, 'a folded hoodie stacked on a folded pair of trousers, neat pile of clothes', ''],
];

/** What sets a named clothing line apart, so its pieces don't all come out alike. Our own words. */
export const LINES = [
  [/dallas/i, 'western cut, tan suede with a pointed yoke'],
  [/london fog/i, 'trench cut in fog grey with a belted waist'],
  [/actioneer/i, 'sharp business cut in navy blue'],
  [/sleeping tiger/i, 'black silk with a gold-orange embroidered traditional japanese tiger crest'],
  [/crimson sky/i, 'deep crimson red'],
  [/industrious/i, 'hi-vis yellow and dark grey workwear'],
  [/rapid transit/i, 'motorcycle riding gear, black with red racing stripes'],
  [/wild hunt/i, 'olive drab hunting gear'],
  [/grand dame/i, 'deep burgundy velvet'],
  [/mortimer/i, 'formal tailoring in dark brown wool'],
  [/armante/i, 'haute couture, ivory and gold trim'],
  [/zo[eé]/i, 'sleek designer fashion in deep teal'],
];

/** The look and reference for an armour name. */
export function lookOf(name) {
  for (const [re, look, ref] of LOOKS) if (re.test(name)) return { look, reference: ref };
  return { look: 'armoured garment', reference: '' };
}

/** A catalogue armour model — not a helmet option or modification (`tools/build-designer.mjs` KIND_OF 'armor'). */
export const isModel = doc => doc?.type === 'armor' && doc?.system?.modFor !== 'armor';

/** The batch: every shipped armour model without a picture, one entry per slug. */
export function batch(root = ROOT, { all = false } = {}) {
  const shipped = new Set((JSON.parse(readFileSync(join(root, 'system.json'), 'utf8')).packs ?? []).map(p => p.name));
  const out = new Map();
  for (const pack of readdirSync(join(root, 'packs-src')).filter(p => /-armor$/.test(p) && shipped.has(p)).sort()) {
    for (const f of readdirSync(join(root, 'packs-src', pack)).filter(x => x.endsWith('.json')).sort()) {
      const { doc } = JSON.parse(readFileSync(join(root, 'packs-src', pack, f), 'utf8'));
      if (!isModel(doc)) continue;
      const s = slug(doc.name);
      if (!s || (!all && PICTURES.has(s)) || out.has(s)) continue;
      const { look, reference } = lookOf(doc.name);
      const colour = /camo.*\(([^)]+)\)/i.exec(doc.name)?.[1];
      const line = LINES.find(([re]) => re.test(doc.name))?.[1];
      const hue = colour ? `, ${colour.toLowerCase()} camouflage pattern` : line ? `, ${line}` : '';
      out.set(s, { slug: s, name: doc.name, type: ArmorDesignerView.typeOf(doc), page: doc.system?.bookPage ?? '', look: look + hue,
        reference, negative: NEGATIVE, prompt: `${look}${hue}, ${STYLE}` });
    }
  }
  return [...out.values()];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const all  = args.includes('--all');
  const file = resolve(args.find(a => a !== '--all') ?? join(ROOT, 'dist', 'armor-art', 'prompts.json'));
  const list = batch(ROOT, { all });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(list, null, 2));
  console.log(`${list.length} armour pictures to draw → ${file}`);
}

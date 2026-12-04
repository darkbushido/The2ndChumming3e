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
 *   2. ComfyUI (Flux dev, the weapon/vehicle workflow): one picture per entry, `prompt` positive, `negative` negative,
 *      saved as <slug>.png in one folder; pick the keepers.
 *   3. python tools/key-art.py <pngs dir> styles/armor   (transparent background, no halo)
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

/** The weapon pictures' style, but a garment shown front-on, empty — no wearer. */
export const STYLE = WEAPON_STYLE.replace('side view', 'front view, displayed as if on an invisible mannequin').replace('no hands, no people', 'no person wearing it, no head, no hands, no people');
export const NEGATIVE = `${WEAPON_NEGATIVE}, person, model, mannequin, face, head, body, skin`;

/**
 * What a piece looks like, by its name — first match wins. `[pattern, look, real-world reference to search for]`.
 * Our own words; a reference is a garment that exists today, used only as a shape guide.
 */
export const LOOKS = [
  [/shield.*electro/i, 'large transparent riot shield with electrified contact strips around the rim and a battery pack', 'police riot shield'],
  [/shield.*ballistic/i, 'heavy opaque ballistic shield with a narrow armoured viewing window', 'ballistic shield'],
  [/shield.*large/i, 'large curved transparent polycarbonate riot shield', 'police riot shield'],
  [/shield/i, 'small round transparent riot shield', 'police riot shield'],
  [/hardhat/i, 'reinforced industrial hard hat with a visor', 'hard hat'],
  [/military helmet/i, 'full military combat helmet with an opaque visor and sensor mounts', 'combat helmet'],
  [/helmet/i, 'full-face armoured helmet with a tinted visor', 'motorcycle helmet'],
  [/heavy military|wild hunt.*hvy/i, 'heavy military powered-looking full-body plate armour, segmented plates, sealed joints', 'military body armor'],
  [/medium military/i, 'medium military full-body armour, plates over a padded combat suit', 'military body armor'],
  [/light military|wild hunt.*lgt/i, 'light military body armour: plate carrier over a combat suit, arm and leg guards', 'plate carrier'],
  [/heavy security/i, 'heavy corporate security full-body armour with a high collar, plated limbs', 'riot gear'],
  [/medium security/i, 'medium corporate security armour, plated torso and shoulders over a uniform', 'riot gear'],
  [/light security/i, 'light corporate security armour, plated vest and forearms over a uniform', 'police tactical vest'],
  [/vest with plates/i, 'armour vest with visible ceramic trauma plates', 'plate carrier'],
  [/ultra-vest|vest/i, 'armoured vest', 'bulletproof vest'],
  [/diving/i, 'armoured diving suit with a sealed hood', 'dry suit'],
  [/chain/i, 'shark-proof chain-mail diving suit', 'chain mail shark suit'],
  [/null suit|second skin|form-?fitting|bodysuit/i, 'skin-tight form-fitting armoured bodysuit, subtle woven panels', 'wetsuit'],
  [/forearm/i, 'pair of armoured forearm guards', 'arm guards'],
  [/gloves?/i, 'pair of tactical gloves', 'tactical gloves'],
  [/camo full suit/i, 'full-body camouflage armour suit with a hood', 'ghillie suit'],
  [/camo jacket/i, 'armoured camouflage jacket', 'camouflage jacket'],
  [/fatigues/i, 'armoured military fatigues, jacket and trousers', 'military uniform'],
  [/massaging liners/i, 'thin padded massaging garment liner with small actuator pads', ''],
  [/restraint melters/i, 'small cuff-mounted chemical pack for melting plastic restraints', ''],
  [/leather pants|slac|pants/i, 'pair of armoured trousers', 'leather trousers'],
  [/leather jacket/i, 'leather jacket with subtle armour panels', 'leather jacket'],
  [/long coat|greatcoat|coat|lined|london fog|chairman|count|majesty|merlin|profsnl/i, 'long armoured coat', 'trench coat'],
  [/tux/i, 'armoured tuxedo, jacket and trousers', 'tuxedo'],
  [/blazer/i, 'armoured blazer', 'blazer'],
  [/dress|gown/i, 'elegant armoured evening dress', 'evening gown'],
  [/shawl/i, 'armoured silk shawl', 'shawl'],
  [/sweater/i, 'armoured knit sweater', 'sweater'],
  [/jumpsuit|coverall/i, 'armoured work jumpsuit', 'coverall'],
  [/winter/i, 'armoured winter parka', 'parka'],
  [/shirt|shir/i, 'armoured shirt', 'dress shirt'],
  [/jacket|jack\b|\bj\./i, 'armoured jacket', 'jacket'],
  [/cultural|heritage/i, 'armoured traditional cultural garment', ''],
  [/olfactory/i, 'olfactory camouflage spray canister and treated cloak', ''],
  [/tres chic|fine clothing/i, 'fine armoured suit, jacket and trousers', 'suit'],
  [/clothing|secure/i, 'everyday armoured street clothing, jacket and trousers', ''],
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
      const hue = colour ? `, ${colour.toLowerCase()} camouflage pattern` : '';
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

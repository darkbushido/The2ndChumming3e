/**
 * Cyberware and bioware pictures · TODO 185 — `scripts/data/implant-icons.mjs` picks the implant, `tools/build-item-icons.mjs`
 * draws it, `tools/apply-item-icons.mjs` points the packs at it, and the 0.10.0 migration moves owned copies (stock only).
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ImplantIcons } from '../scripts/data/implant-icons.mjs';
import { itemIcon, restockImage, isStockImage, allIconNames, TYPE_ART, ICON_DIR } from '../scripts/data/item-icons.mjs';
import { IMPLANT_ICONS, OUT } from '../tools/build-item-icons.mjs';

export const name = 'implant-icons';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const I = n => `${ICON_DIR}/${n}.svg`;
const cy = (name, cyberwareCategory) => ImplantIcons.iconOf({ type: 'cyberware', name, system: { cyberwareCategory } });
const bio = (name, biowareCategory) => ImplantIcons.iconOf({ type: 'bioware', name, system: { biowareCategory } });

export async function run(t) {
  /* ── Cyberware: by location and function ──────────────────────────────────────── */
  const cyberCases = [
    ['Eyes, Low-Light', 'Eyeware', 'cyber-eye'],
    ['Eye, Datajack', 'Eyeware', 'cyber-eye'],               // the category is the location: an eye, though it names a datajack
    ['Ear Dampener', 'Earware', 'cyber-ear'],
    ['Cosmetic Modification', 'Earware', 'cyber-ear'],
    ['Radio [3]', 'Communications', 'cyber-comm'],
    ['Hand Razors', 'Cyberweapons', 'melee-cyber'],
    ['Datajack', 'Headware', 'cyber-datajack'],
    ['Chipjack, Multi-slot 2', 'Headware', 'cyber-datajack'],
    ['Encephalon', 'Headware', 'cyber-skull'],
    ['Tooth Compartment', 'Headware', 'cyber-skull'],
    ['Vehicle Control Rig [2]', 'Rigger', 'cyber-datajack'],
    ['CybDeck CMT Avatar', 'Matrixware', 'cyber-datajack'],
    ['Wired Reflexes [2]', 'Bodyware', 'cyber-spine'],
    ['Move-by-Wire', 'Bodyware', 'cyber-spine'],
    ['Bone Lace, Titanium', 'Bodyware', 'cyber-torso'],
    ['Dermal Plating', 'Bodyware', 'cyber-torso'],
    ['Hydraulic Jack', 'Bodyware', 'cyber-torso'],           // a "jack" that is not a datajack
    ['Eye Display', 'Bodyware', 'cyber-eye'],
    ['Obvious Cyberarm', 'Cyberlimbs', 'cyber-arm'],
    ['Synthetic Cyber Foreleg', 'Cyberlimbs', 'cyber-leg'],
    ['Pair Obvious Cyberlegs', 'Cyberlimbs', 'cyber-leg'],
    ['Obvious Cyberskull', 'Cyberlimbs', 'cyber-skull'],
    ['Obvious Cybertorso', 'Cyberlimbs', 'cyber-torso'],
    ['Quickness [3]', 'Cyberlimbs', 'cyber-arm'],
    ['Cyberskates', 'Cyberlimb Mods', 'cyber-leg'],
    ['Foot, Anchor', 'Feet', 'cyber-leg'],
    ['Flex Hands', 'Hands', 'cyber-arm'],
    ['Olfactory Boost', 'Senseware', 'cyber-skull'],
    ['Inhibition Neural System', 'Various', 'cyber-spine'],
    ['Something Unheard Of', '', 'cyber-torso'],
  ];
  for (const [n, cat, want] of cyberCases) t.is(`cyberware "${n}" (${cat || 'no category'})`, cy(n, cat), want);

  /* ── Bioware: the organ it is ─────────────────────────────────────────────────── */
  const bioCases = [
    ['Muscle Augmentation', 'Standard', 'bio-muscle'],
    ['Muscle Toner', 'Standard', 'bio-muscle'],
    ['Enhanced Articulation', 'Standard', 'bio-muscle'],
    ['Strength Modified Limit Increase', 'Genetech', 'bio-muscle'],
    ['Synthacardium', 'Standard', 'bio-heart'],
    ['Platelet Factories', 'Standard', 'bio-heart'],
    ['Tracheal Filter', 'Standard', 'bio-lung'],
    ['Extended Volume', 'Standard', 'bio-lung'],
    ['Nephritic Screen', 'Standard', 'bio-kidney'],
    ['Toxin Extractor', 'Standard', 'bio-liver'],
    ['Metabolic Arrestor', 'Standard', 'bio-liver'],
    ['Adrenal Pump [1]', 'Standard', 'bio-gland'],
    ['Suprathyroid Gland', 'Standard', 'bio-gland'],
    ['Cultured Tailored Pheromones', 'Cultured', 'bio-gland'],
    ["Cat's Eyes", 'Standard', 'bio-eye'],
    ['Orthoskin', 'Standard', 'bio-skin'],
    ['Skin Pigmentation', 'Cosmetic', 'bio-skin'],
    ['Cerebral Booster', 'Cultured', 'bio-brain'],
    ['Reflex Recorder', 'Cultured', 'bio-brain'],     // a "reflex" that is a brain, not a spine
    ['Trauma Damper', 'Cultured', 'bio-brain'],
    ['DNA Masking', 'Genetech', 'bio-dna'],
    ['Nano Bioware Regenerator', 'Nanoware', 'bio-dna'],
    ['Something Unheard Of', 'Standard', 'bio-gland'],
  ];
  for (const [n, cat, want] of bioCases) t.is(`bioware "${n}" (${cat})`, bio(n, cat), want);
  t.is('another type gets nothing from iconOf', ImplantIcons.iconOf({ type: 'gear', name: 'Eye' }), null);
  t.is('itemIcon routes cyberware here', itemIcon({ type: 'cyberware', name: 'Datajack', system: { cyberwareCategory: 'Headware' } }), I('cyber-datajack'));
  t.is('itemIcon routes bioware here', itemIcon({ type: 'bioware', name: 'Synthacardium', system: { biowareCategory: 'Standard' } }), I('bio-heart'));

  /* ── Every icon named is drawn, and on disk ───────────────────────────────────── */
  const stems = ImplantIcons.allNames();
  t.ok('every implant icon is in allIconNames', stems.every(n => allIconNames().includes(n)));
  t.eq('every implant icon is drawn (or is an existing weapon icon)', stems.filter(n => !IMPLANT_ICONS[n] && n !== 'melee-cyber'), []);
  t.eq('every drawn implant icon is on disk', Object.keys(IMPLANT_ICONS).filter(n => !existsSync(join(OUT, `${n}.svg`))), []);
  t.eq('every drawn implant icon is used', Object.keys(IMPLANT_ICONS).filter(n => !stems.includes(n)), []);

  /* ── The packs: every shipped implant shows its drawn icon, none the old texture ─ */
  const off = [], kinds = new Set();
  for (const pack of readdirSync(join(ROOT, 'packs-src'))) for (const f of readdirSync(join(ROOT, 'packs-src', pack))) {
    const d = JSON.parse(readFileSync(join(ROOT, 'packs-src', pack, f), 'utf8')).doc;
    if (d?.type !== 'cyberware' && d?.type !== 'bioware') continue;
    const want = itemIcon(d);
    kinds.add(want);
    if (isStockImage(d.img) && d.img !== want) off.push(`${pack}: ${d.name} ${d.img}`);
  }
  t.eq('every shipped cyberware and bioware with a stock picture carries its implant icon (run tools/apply-item-icons.mjs)', off.slice(0, 10), []);
  t.ok('the shipped implants use many icons, not one', kinds.size >= 15);

  /* ── The migration: stock pictures only, idempotent ───────────────────────────── */
  const fix = item => ImplantIcons.fixItem(item, restockImage);
  const arm = { type: 'cyberware', name: 'Obvious Cyberarm', system: { cyberwareCategory: 'Cyberlimbs' } };
  t.eq('an owned cyberarm on the old texture moves to the arm', fix({ ...arm, img: TYPE_ART.cyberware }), { img: I('cyber-arm') });
  t.eq('…on a Foundry core icon too', fix({ ...arm, img: 'icons/svg/item-bag.svg' }), { img: I('cyber-arm') });
  t.is('…one someone chose is kept', fix({ ...arm, img: 'worlds/test/my-arm.webp' }), null);
  t.is('…and once moved it stays (idempotent)', fix({ ...arm, img: I('cyber-arm') }), null);
  t.eq('bioware on the old texture moves to its organ', fix({ type: 'bioware', name: 'Muscle Toner', img: TYPE_ART.bioware, system: {} }), { img: I('bio-muscle') });
  t.is('the migration touches only implants', fix({ type: 'melee', name: 'Katana', img: TYPE_ART.melee, system: { category: 'EDG' } }), null);
  const mig = readFileSync(join(ROOT, 'scripts', 'SR3EMigrations.js'), 'utf8');
  t.ok('a 0.10.0 migration runs ImplantIcons.fixItem with restockImage', /version: '0\.10\.0',[\s\S]{0,700}ImplantIcons\.fixItem\(item, restockImage\)/.test(mig));
}

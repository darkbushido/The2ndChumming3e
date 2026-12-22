#!/usr/bin/env node
/**
 * Draw the item icons in `styles/icons/` — one SVG per gear category, ammunition kind and medical kind.
 *
 *   node tools/build-item-icons.mjs           write styles/icons/*.svg
 *   node tools/build-item-icons.mjs --check   exit 1 if a file would change — changes nothing
 *
 * Asked for 2026-09-26: get the compendium away from Foundry's white core icons (chest, item bag,
 * skull). The look is the battlemaps' "Shadowplan" style, which the maintainer picked: a charcoal plate
 * with a faint 1 m grid, flat dark-grey shapes with a lighter rim, and colour ONLY from glowing neon
 * lines — orange for ammunition and money, cyan for electronics, green for medical, purple for magic.
 * Every glyph is drawn here; nothing is copied from the reference product.
 *
 * ⚠ The SVGs are the build output — change a glyph here and re-run, never hand-edit a file.
 *   `tests/item-icons.test.mjs` fails when they drift or when `scripts/data/item-icons.mjs` names an
 *   icon this file does not draw.
 * ⚠ The neon filter is in user space: a filter sized to its element's box drops a straight line
 *   (a zero-height box). Filters and text only, no fonts or external references: Foundry shows these through `<img>`,
 *   which cannot load anything else.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { AMMO_TYPE_COLOR, BULLET_ICONS, ammoVariant, MOUNT_KINDS, mountedVariant, mountableIcons } from '../scripts/data/item-icons.mjs';
import { SPELL_KINDS, SPELL_TYPES, MANIPULATION_SUBKINDS } from '../scripts/data/spell-icons.mjs';
import { DRONE_MOVES, VEHICLE_CLASSES } from '../scripts/data/vehicle-icons.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = join(ROOT, 'styles', 'icons');

/* ── The style ─────────────────────────────────────────────────────────────────────────────── */

export const NEON = { ammo: '#ff962d', money: '#ff962d', tech: '#78f0ff', magic: '#c38bff', medical: '#5dffa0', boom: '#ff962d', armor: '#8fb4ff', melee: '#ff5d6c', bio: '#ff7aa8', drug: '#b8ff4a' };
export const BODY = '#35363b', RIM = '#64656a', HOLE = '#131416';
export const GRID = Array.from({ length: 7 }, (_, i) => 16 * (i + 1)).map(p => `M${p} 0V128M0 ${p}H128`).join('');

/** The two filters every icon uses: the `neon` glow and the drop `shadow` shapes cast. */
export const FILTERS = `<filter id="neon" filterUnits="userSpaceOnUse" x="-16" y="-16" width="160" height="160"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.8"/></filter>`;

/** Glowing parts: `n` is the group's neon colour. */
export const lit  = n => `fill="${n}" stroke="none" filter="url(#neon)"`;
export const line = (n, w = 4) => `fill="none" stroke="${n}" stroke-width="${w}" stroke-linecap="round" filter="url(#neon)"`;
export const hole = `fill="${HOLE}" stroke="none"`;
/** A small lowercase caption, as the battlemaps label rooms. */
const caption = text => `<text x="64" y="118" text-anchor="middle" font-family="Bahnschrift, 'Segoe UI', Arial, sans-serif" font-size="12" fill="#9a9ba0" stroke="none" letter-spacing="0.5">${text}</text>`;

function svg(neon, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
<defs>
${FILTERS}
</defs>
<rect width="128" height="128" rx="6" fill="#1b1c1f"/>
<path d="${GRID}" stroke="#fff" stroke-opacity="0.045" stroke-width="1"/>
<rect x="3" y="3" width="122" height="122" rx="4" fill="none" stroke="#3a3b40" stroke-width="6" filter="url(#shadow)"/>
<rect x="3" y="3" width="122" height="122" rx="4" fill="none" stroke="#4a4b50" stroke-width="2"/>
<path d="M40 3H88" stroke="${neon}" stroke-width="3" filter="url(#neon)"/>
<g filter="url(#shadow)" fill="${BODY}" stroke="${RIM}" stroke-width="2" stroke-linejoin="round">
${body.trim()}
</g>
</svg>
`;
}

/* ── Ammunition pieces ─────────────────────────────────────────────────────────────────────── */

const A = NEON.ammo;
/*
 * The bullet's TIP is the only part an ammunition type colours (TODO 331). These two markers stand where a
 * tip's paint goes; `paintTips` resolves them. DARK is the plain jacketed bullet of a loose pistol/rifle
 * round, ORANGE the glowing tip of the box, the magazines and the shells.
 */
const DARK_TIP = ' {{tip-dark}}', ORANGE_TIP = ' {{tip-orange}}';
const paintTips = (text, color) => text
  .replaceAll(DARK_TIP, color ? ` ${lit(color)}` : '')
  .replaceAll(ORANGE_TIP, ` ${lit(color ?? A)}`);
/** A straight-walled round (pistol, SMG): bullet `bh` tall on a case `ch` tall, bottom at `y`. */
const round = (x, y, w, ch, bh) =>
  `<rect x="${x}" y="${y - ch}" width="${w}" height="${ch}" ${lit(A)}/>
<path d="M${x} ${y - ch} V${y - ch - bh * 0.45} Q${x} ${y - ch - bh} ${x + w / 2} ${y - ch - bh} Q${x + w} ${y - ch - bh} ${x + w} ${y - ch - bh * 0.45} V${y - ch} Z"${DARK_TIP}/>
<rect x="${x - 1}" y="${y - 4}" width="${w + 2}" height="4" ${hole}/>`;
/** A bottlenecked rifle round, bottom at `y`. */
const rifleRound = (x, y) =>
  `<path d="M${x} ${y} V${y - 42} L${x + 4} ${y - 50} V${y - 54} H${x + 12} V${y - 50} L${x + 16} ${y - 42} V${y} Z" ${lit(A)}/>
<path d="M${x + 4} ${y - 54} V${y - 62} Q${x + 8} ${y - 78} ${x + 12} ${y - 62} V${y - 54} Z"${DARK_TIP}/>
<rect x="${x - 1}" y="${y - 4}" width="18" height="4" ${hole}/>`;
/** A shotgun shell: glowing hull, dark brass head, crimp lines. */
const shell = (x, y, w = 20) =>
  `<rect x="${x}" y="${y - 58}" width="${w}" height="46" rx="3" ${lit(A)}/>
<rect x="${x}" y="${y - 58}" width="${w}" height="14" rx="3"${ORANGE_TIP}/>
<path d="M${x + 3} ${y - 52} H${x + w - 3}" stroke="${HOLE}" stroke-width="2" fill="none"/>
<rect x="${x - 1}" y="${y - 14}" width="${w + 2}" height="14" rx="1"/>`;
/** A box magazine at (x, y) w × h, tilted `tilt`°, with the top round showing. */
const mag = (x, y, w, h, tilt = 0, top = '') =>
  `<g transform="rotate(${tilt} ${x + w / 2} ${y + h / 2})">
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>
<rect x="${x - 3}" y="${y + h - 8}" width="${w + 6}" height="10" rx="2"/>
${[0.35, 0.55, 0.75].map(f => `<circle cx="${x + w / 2}" cy="${y + h * f}" r="2.5" ${hole}/>`).join('')}
${top || `<path d="M${x + 4} ${y} V${y - 6} Q${x + w / 2} ${y - 18} ${x + w - 4} ${y - 6} V${y} Z"${ORANGE_TIP}/>`}
</g>`;

/* ── The icons ─────────────────────────────────────────────────────────────────────────────── */

export const ICONS = {
  /* Ammunition — loose rounds, by the class of gun they are stated for (SR3 p.279) */
  'ammo-rounds': [A, `
<rect x="22" y="62" width="84" height="38" rx="3"/>
<rect x="18" y="56" width="92" height="10" rx="2"/>
${[30, 48, 66, 84].map(x => `<path d="M${x} 56 V46 Q${x + 7} 30 ${x + 14} 46 V56 Z"${ORANGE_TIP}/>`).join('')}
<rect x="40" y="74" width="48" height="14" rx="2" ${hole}/>
${caption('rounds')}`],
  'ammo-rounds-pistol': [A, `${[34, 57, 80].map(x => round(x, 96, 14, 24, 18)).join('')}${caption('pistol')}`],
  'ammo-rounds-smg':    [A, `${[34, 57, 80].map(x => round(x, 96, 13, 32, 16)).join('')}${caption('smg')}`],
  'ammo-rounds-rifle':  [A, `${[30, 56, 82].map(x => rifleRound(x, 100)).join('')}${caption('rifle')}`],
  'ammo-rounds-shotgun':[A, `${[28, 54, 80].map(x => shell(x, 100)).join('')}${caption('shotgun')}`],

  /* Ammunition — magazines (pre-filled reloads) */
  'ammo-mag':         [A, `${mag(50, 30, 28, 70)}${caption('magazine')}`],
  'ammo-mag-pistol':  [A, `${mag(52, 38, 24, 62, 10)}${caption('pistol')}`],
  'ammo-mag-smg':     [A, `${mag(54, 22, 20, 80)}${caption('smg')}`],
  'ammo-mag-rifle':   [A, `
<path d="M44 26 H70 Q74 66 94 94 L72 106 Q50 70 44 26 Z"/>
<path d="M68 104 L96 90 L100 98 L72 112 Z"/>
${[[56, 46], [62, 64], [71, 82]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" ${hole}/>`).join('')}
<path d="M48 26 V20 Q57 6 66 20 V26 Z"${ORANGE_TIP}/>
${caption('rifle')}`],
  'ammo-mag-shotgun': [A, `${mag(44, 36, 40, 64, 0,
    `<rect x="46" y="24" width="36" height="12" rx="3" ${lit(A)}/><rect x="70" y="24" width="12" height="12" rx="3"${ORANGE_TIP}/><rect x="42" y="24" width="8" height="12" rx="1"/>`)}${caption('shotgun')}`],

  /* Ammunition — everything that is not a bullet */
  'ammo-belt': [A, `
<g transform="rotate(-30 64 64)">
${[22, 40, 58, 76, 94].map(x => `<rect x="${x}" y="40" width="12" height="34" ${lit(A)}/><path d="M${x} 40 V32 Q${x + 6} 18 ${x + 12} 32 V40 Z"/><rect x="${x - 3}" y="52" width="18" height="10" rx="2"/>`).join('')}
</g>${caption('belt')}`],
  'ammo-arrows': [A, `
${[0, 16, 32].map(d => `<g transform="translate(${d - 16} ${d - 16}) rotate(-45 64 64)">
<rect x="22" y="62" width="76" height="4"/>
<path d="M98 56 L114 64 L98 72 Z" ${lit(A)}/>
<path d="M22 64 L12 56 H28 L36 64 L28 72 H12 Z"/>
</g>`).join('')}`],
  'ammo-bolts': [A, `
${[-12, 12].map(d => `<g transform="translate(${d} ${-d}) rotate(-45 64 64)">
<rect x="30" y="60" width="58" height="8"/>
<path d="M88 55 L106 64 L88 73 Z" ${lit(A)}/>
<path d="M30 64 L22 54 H36 L40 64 L36 74 H22 Z"/>
</g>`).join('')}`],
  'ammo-minigrenade': [A, `
<rect x="40" y="62" width="48" height="40" rx="3"/>
<rect x="36" y="96" width="56" height="8" rx="2"/>
<path d="M42 62 V52 Q42 26 64 26 Q86 26 86 52 V62 Z" ${lit(A)}/>
<path d="M44 76 H84" stroke="${HOLE}" stroke-width="3"/>`],
  'ammo-dart': [A, `
<g transform="rotate(-45 64 64)">
<rect x="36" y="56" width="44" height="16" rx="3"/>
<rect x="42" y="60" width="26" height="8" rx="2" ${lit(A)}/>
<path d="M80 62 H112 V66 H80 Z"/>
<path d="M36 64 L18 50 V78 Z"/>
</g>`],
  'ammo-rocket': [A, `
<g transform="rotate(-45 64 64)">
<path d="M28 54 H88 Q108 56 114 64 Q108 72 88 74 H28 Z"/>
<path d="M28 54 L16 42 H30 L40 54 Z M28 74 L16 86 H30 L40 74 Z"/>
<path d="M28 58 L10 64 L28 70 Z" ${lit(A)}/>
<rect x="84" y="56" width="4" height="16" ${hole}/>
</g>`],
  'ammo-mortar': [A, `
<path d="M64 14 Q88 30 88 64 Q88 82 76 90 H52 Q40 82 40 64 Q40 30 64 14 Z"/>
<rect x="56" y="90" width="16" height="12"/>
<path d="M50 102 H78 L84 112 H44 Z"/>
<path d="M44 58 H84" ${line(A, 4)}/>`],
  'ammo-mine': [A, `
<ellipse cx="64" cy="80" rx="46" ry="18"/>
<rect x="18" y="62" width="92" height="18"/>
<ellipse cx="64" cy="62" rx="46" ry="18"/>
<ellipse cx="64" cy="60" rx="18" ry="7" ${lit(A)}/>`],

  /* Gear, by the generator's category */
  'gear-case': [NEON.tech, `
<rect x="18" y="42" width="92" height="62" rx="6"/>
<path d="M48 42 V32 H80 V42" fill="none" stroke="${RIM}" stroke-width="6"/>
<path d="M18 70 H110" stroke="${HOLE}" stroke-width="3"/>
<rect x="36" y="64" width="12" height="12" rx="2" ${lit(NEON.tech)}/>
<rect x="80" y="64" width="12" height="12" rx="2" ${lit(NEON.tech)}/>`],
  'gear-scope': [NEON.tech, `
<rect x="26" y="48" width="76" height="18" rx="4"/>
<rect x="14" y="42" width="22" height="30" rx="4"/>
<rect x="92" y="44" width="22" height="26" rx="4"/>
<rect x="56" y="36" width="14" height="12" rx="2"/>
<rect x="42" y="66" width="12" height="16"/><rect x="74" y="66" width="12" height="16"/>
<rect x="30" y="80" width="68" height="8" rx="2"/>
<rect x="110" y="46" width="5" height="22" rx="2" ${lit(NEON.tech)}/>`],
  'gear-camera': [NEON.tech, `
<rect x="26" y="40" width="64" height="30" rx="6" transform="rotate(12 58 55)"/>
<path d="M90 50 L112 42 V76 L88 70 Z" ${lit(NEON.tech)}/>
<rect x="44" y="72" width="8" height="24"/>
<rect x="28" y="94" width="40" height="8" rx="2"/>
<circle cx="42" cy="50" r="4" ${lit('#ee1c1c')}/>`],
  'gear-scanner': [NEON.tech, `
<rect x="36" y="30" width="56" height="84" rx="8"/>
<rect x="44" y="40" width="40" height="30" rx="3" ${lit(NEON.tech)}/>
<path d="M50 58 L58 50 L64 60 L72 46 L78 56" fill="none" stroke="${HOLE}" stroke-width="2.5"/>
${[48, 64, 80].map(x => `<circle cx="${x}" cy="86" r="5" ${hole}/><circle cx="${x}" cy="100" r="5" ${hole}/>`).join('')}
<rect x="74" y="14" width="6" height="16" rx="2"/>`],
  'gear-chip': [NEON.tech, `
<rect x="34" y="34" width="60" height="60" rx="6"/>
<rect x="46" y="46" width="36" height="36" rx="3" ${lit(NEON.tech)}/>
${[42, 54, 66, 78].map(p => `<rect x="${p}" y="22" width="6" height="12"/><rect x="${p}" y="94" width="6" height="12"/><rect x="22" y="${p}" width="12" height="6"/><rect x="94" y="${p}" width="12" height="6"/>`).join('')}`],
  'gear-credstick': [NEON.money, `
<g transform="rotate(-35 64 64)">
<rect x="18" y="52" width="80" height="24" rx="12"/>
<rect x="98" y="58" width="14" height="12" rx="2"/>
<rect x="30" y="60" width="44" height="8" rx="4" ${lit(NEON.money)}/>
</g>`],
  'gear-commlink': [NEON.tech, `
<rect x="38" y="18" width="52" height="92" rx="9"/>
<rect x="45" y="28" width="38" height="50" rx="3" ${lit(NEON.tech)}/>
<circle cx="64" cy="94" r="7" ${hole}/>
<path d="M96 30 q10 10 0 20 M104 24 q16 16 0 32" ${line(NEON.tech)}/>`],
  'gear-goggles': [NEON.tech, `
<path d="M14 58 Q14 42 30 42 H98 Q114 42 114 58 V70 Q114 86 98 86 H80 L70 72 H58 L48 86 H30 Q14 86 14 70 Z"/>
<ellipse cx="38" cy="64" rx="16" ry="13" ${lit(NEON.tech)}/>
<ellipse cx="90" cy="64" rx="16" ry="13" ${lit(NEON.tech)}/>`],
  'gear-cable': [NEON.tech, `
<path d="M30 96 Q14 80 30 64 Q46 48 30 32" fill="none" stroke="${RIM}" stroke-width="8" stroke-linecap="round"/>
<path d="M30 96 Q14 80 30 64 Q46 48 30 32" fill="none" stroke="${BODY}" stroke-width="4" stroke-linecap="round"/>
<path d="M30 96 H62" fill="none" stroke="${RIM}" stroke-width="8"/>
<rect x="60" y="84" width="30" height="24" rx="4"/>
<rect x="90" y="88" width="14" height="16" rx="2" ${lit(NEON.tech)}/>
<rect x="60" y="22" width="44" height="30" rx="4"/>
<rect x="68" y="30" width="28" height="14" rx="2" ${hole}/>
<rect x="72" y="34" width="20" height="6" ${lit(NEON.tech)}/>`],
  'gear-explosive': [NEON.boom, `
<rect x="20" y="52" width="64" height="44" rx="4"/>
<path d="M20 66 H84 M20 82 H84" stroke="${HOLE}" stroke-width="3"/>
<rect x="60" y="32" width="36" height="22" rx="3"/>
<rect x="66" y="38" width="24" height="10" rx="1" ${lit(NEON.boom)}/>
<path d="M96 42 Q112 40 110 60 Q108 80 88 76" ${line(NEON.boom)}/>`],
  'gear-focus': [NEON.magic, `
<circle cx="64" cy="64" r="40" fill="none" stroke="${RIM}" stroke-width="7"/>
<circle cx="64" cy="64" r="40" fill="none" stroke="${BODY}" stroke-width="3"/>
<path d="M64 26 L86 94 L28 52 H100 L42 94 Z" fill="none" stroke="${NEON.magic}" stroke-width="4" stroke-linejoin="round" filter="url(#neon)"/>`],
  'gear-ritual': [NEON.magic, `
<path d="M20 86 H108 Q104 110 64 110 Q24 110 20 86 Z"/>
${[38, 64, 90].map((x, i) => `<rect x="${x - 6}" y="${58 - (i % 2) * 12}" width="12" height="${28 + (i % 2) * 12}" rx="2"/>
<path d="M${x} ${50 - (i % 2) * 12} Q${x - 6} ${42 - (i % 2) * 12} ${x} ${30 - (i % 2) * 12} Q${x + 6} ${42 - (i % 2) * 12} ${x} ${50 - (i % 2) * 12} Z" ${lit(NEON.magic)}/>`).join('')}`],

  /* Spirits — a summoned spirit's picture, by category (SR3 p.258-261). Fallback is a plain ghost. */
  'spirit-elemental': [NEON.boom, `
<path d="M64 14 Q92 44 90 74 Q90 104 64 112 Q38 104 38 74 Q36 54 52 38 Q54 52 62 54 Q58 34 64 14 Z"/>
<path d="M64 62 Q78 78 74 92 Q70 102 64 102 Q58 102 54 92 Q50 78 64 62 Z" ${lit(NEON.boom)}/>`],
  'spirit-nature': [NEON.medical, `
<path d="M62 112 V60 M62 84 Q40 80 30 58 Q54 56 62 76 M62 68 Q84 64 96 40 Q70 38 62 60" fill="none" stroke="${RIM}" stroke-width="6" stroke-linecap="round"/>
<path d="M22 46 Q24 20 52 16 Q54 42 22 46 Z"/>
<path d="M76 28 Q100 20 108 44 Q84 54 76 28 Z" ${lit(NEON.medical)}/>
<path d="M62 112 V60 M62 84 Q40 80 30 58 Q54 56 62 76" ${line(NEON.medical, 3)}/>`],
  // A spirit of the elements (MitS p.105): the five wuxing stems around a core.
  'spirit-element': [NEON.magic, `
<circle cx="64" cy="64" r="20"/>
${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.round(64 + 40 * Math.sin(a * Math.PI / 180))}" cy="${Math.round(64 - 40 * Math.cos(a * Math.PI / 180))}" r="11"/>`).join('')}
<circle cx="64" cy="64" r="9" ${lit(NEON.magic)}/>
<path d="M64 24 L87.5 96.4 L26 51.6 H102 L40.5 96.4 Z" ${line(NEON.magic, 3)}/>`],
  'spirit-insect': [NEON.boom, `
<ellipse cx="64" cy="80" rx="18" ry="28"/>
<circle cx="64" cy="44" r="12"/>
<path d="M58 34 Q50 18 40 16 M70 34 Q78 18 88 16 M46 66 L22 54 M46 82 L20 86 M48 98 L28 116 M82 66 L106 54 M82 82 L108 86 M80 98 L100 116" fill="none" stroke="${RIM}" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="64" cy="80" rx="8" ry="20" ${lit(NEON.boom)}/>
<path d="M58 34 Q50 18 40 16 M70 34 Q78 18 88 16" ${line(NEON.boom, 3)}/>`],
  'spirit-blood': [NEON.melee, `
<path d="M64 14 Q96 60 96 82 Q96 112 64 112 Q32 112 32 82 Q32 60 64 14 Z"/>
<path d="M64 52 Q82 78 82 88 Q82 102 64 102 Q46 102 46 88 Q46 78 64 52 Z" ${lit(NEON.melee)}/>`],
  'spirit': [NEON.magic, `
<path d="M64 16 Q94 16 94 50 V104 L82 94 L72 106 L64 96 L56 106 L46 94 L34 104 V50 Q34 16 64 16 Z"/>
<ellipse cx="52" cy="50" rx="7" ry="9" ${lit(NEON.magic)}/>
<ellipse cx="76" cy="50" rx="7" ry="9" ${lit(NEON.magic)}/>
<path d="M52 72 Q64 80 76 72" ${line(NEON.magic, 3)}/>`],

  /* Armour — a garment per kind, steel-blue neon on the seams; accessories are cyan */
  'armor-jacket': [NEON.armor, `
<path d="M38 26 L54 21 Q64 31 74 21 L90 26 L114 62 L100 72 L90 60 V106 H38 V60 L28 72 L14 62 Z"/>
<path d="M64 30 V106" ${line(NEON.armor, 3)}/>
<rect x="44" y="76" width="14" height="10" rx="2" ${hole}/><rect x="70" y="76" width="14" height="10" rx="2" ${hole}/>
${caption('jacket')}`],
  'armor-coat': [NEON.armor, `
<path d="M46 14 L54 10 L64 18 L74 10 L82 14 L92 26 L100 94 L90 96 L88 56 L100 120 H28 L40 56 L38 96 L28 94 L36 26 Z"/>
<path d="M40 56 L36 28 M88 56 L92 28" stroke="${HOLE}" stroke-width="1.5" fill="none"/>
<path d="M64 22 V120" stroke="${HOLE}" stroke-width="3" fill="none"/>
<path d="M46 14 L54 5 L64 20 L60 34 Z M82 14 L74 5 L64 20 L68 34 Z" fill="${RIM}" stroke="${BODY}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M64 24 V118" ${line(NEON.armor, 2.5)}/>
${[46, 62, 78].map(y => `<circle cx="58" cy="${y}" r="2.4" ${lit(NEON.armor)}/>`).join('')}
<path d="M29 88 H39 M89 88 H99" ${line(NEON.armor, 4)}/>
<path d="M42 118 L46 84 M86 118 L82 84" stroke="${HOLE}" stroke-width="1.5" fill="none"/>`],
  'armor-vest': [NEON.armor, `
<path d="M40 22 L54 20 Q64 36 74 20 L88 22 L92 44 V106 H36 V44 Z"/>
<rect x="46" y="54" width="36" height="30" rx="3" ${hole}/>
<path d="M40 48 H88 M40 92 H88" ${line(NEON.armor, 3)}/>
${caption('vest')}`],
  'armor-shirt': [NEON.armor, `
<path d="M40 24 L54 20 Q64 32 74 20 L88 24 L112 46 L100 60 L90 50 V102 H38 V50 L28 60 L16 46 Z"/>
<path d="M54 20 Q64 32 74 20" ${line(NEON.armor, 3)}/>
${caption('clothing')}`],
  'armor-pants': [NEON.armor, `
<path d="M38 20 H90 L96 108 H70 L64 54 L58 108 H32 Z"/>
<path d="M38 30 H90" ${line(NEON.armor, 3)}/>
<rect x="43" y="36" width="12" height="10" rx="2" ${hole}/><rect x="73" y="36" width="12" height="10" rx="2" ${hole}/>`],
  'armor-suit': [NEON.armor, `
<path d="M46 16 H82 L112 48 L100 60 L90 50 L94 112 H70 L64 74 L58 112 H34 L38 50 L28 60 L16 48 Z"/>
<path d="M64 20 V70" ${line(NEON.armor, 3)}/>
<path d="M40 52 H88" ${line(NEON.armor, 2)}/>`],
  'armor-plate': [NEON.armor, `
<path d="M34 34 Q64 14 94 34 L110 52 V68 H92 V108 H36 V68 H18 V52 Z"/>
<rect x="46" y="50" width="36" height="34" rx="4" ${lit(NEON.armor)}/>
<path d="M46 67 H82 M64 50 V84" stroke="${HOLE}" stroke-width="2" fill="none"/>
<path d="M22 56 H40 M88 56 H106" ${line(NEON.armor, 3)}/>`],
  'armor-dress': [NEON.armor, `
<path d="M50 20 H78 L76 46 L100 108 H28 L52 46 Z"/>
<path d="M52 46 H76" ${line(NEON.armor, 4)}/>
<path d="M64 46 L58 108 M64 46 L70 108" stroke="${RIM}" stroke-width="1.5" fill="none"/>`],
  'armor-helmet': [NEON.armor, `
<path d="M26 78 Q26 30 64 30 Q102 30 102 78 V88 H26 Z"/>
<rect x="34" y="58" width="60" height="16" rx="6" ${hole}/>
<path d="M36 66 H92" ${line(NEON.armor, 3)}/>
<rect x="22" y="84" width="84" height="8" rx="3"/>`],
  'armor-shield': [NEON.armor, `
<path d="M34 22 H94 V78 Q94 104 64 114 Q34 104 34 78 Z"/>
<rect x="46" y="34" width="36" height="16" rx="4" ${hole}/>
<path d="M42 28 H86" ${line(NEON.armor, 3)}/>
<path d="M40 60 V76 Q40 96 64 106" ${line(NEON.armor, 2)}/>`],
  'armor-gloves': [NEON.armor, `
<rect x="44" y="62" width="40" height="34" rx="6"/>
${[44, 55, 66, 77].map((x, i) => `<rect x="${x}" y="${34 + (i === 1 || i === 2 ? -6 : 0) + (i === 3 ? 6 : 0)}" width="9" height="34" rx="4.5"/>`).join('')}
<path d="M40 64 L28 52 L35 46 L46 58 Z"/>
<rect x="42" y="96" width="44" height="10" rx="2" ${lit(NEON.armor)}/>`],
  'armor-accessory': [NEON.tech, `
<rect x="26" y="34" width="76" height="60" rx="6"/>
<rect x="38" y="46" width="52" height="36" rx="3" ${hole}/>
<path d="M46 56 H82 M46 64 H70 M46 72 H78" ${line(NEON.tech, 3)}/>
${[38, 54, 70, 86].map(x => `<rect x="${x}" y="94" width="6" height="10"/>`).join('')}`],

  /* Medical */
  'medical-medkit': [NEON.medical, `
<rect x="18" y="40" width="92" height="64" rx="8"/>
<path d="M48 40 V30 H80 V40" fill="none" stroke="${RIM}" stroke-width="6"/>
<path d="M58 56 H70 V66 H80 V78 H70 V88 H58 V78 H48 V66 H58 Z" ${lit(NEON.medical)}/>`],
  'medical-patch': [NEON.medical, `
<rect x="28" y="28" width="72" height="72" rx="18" transform="rotate(15 64 64)"/>
<rect x="42" y="42" width="44" height="44" rx="10" transform="rotate(15 64 64)" ${hole}/>
<path d="M58 50 H70 V58 H78 V70 H70 V78 H58 V70 H50 V58 H58 Z" transform="rotate(15 64 64)" ${lit(NEON.medical)}/>`],
  'medical-clinic': [NEON.medical, `
<path d="M18 110 V54 L64 22 L110 54 V110 Z"/>
<rect x="52" y="84" width="24" height="26" ${hole}/>
<path d="M58 44 H70 V54 H80 V66 H70 V76 H58 V66 H48 V54 H58 Z" ${lit(NEON.medical)}/>
${[28, 90].map(x => `<rect x="${x}" y="80" width="10" height="12" ${lit(NEON.tech)}/>`).join('')}`],
};

/* ── Firearms — one silhouette per weapon class (TODO 181) ────────────────────────────────────
 * ORIGINAL drawings. The maintainer's licensed reference sheets were a guide to gun anatomy only —
 * never traced, never committed (Freepik's free licence forbids putting the image in an archive).
 * Every pistol-frame grip leans BACK: its bottom is behind its top (the maintainer's correction).
 * The sporting rifle is tilted, the way a hunting rifle is pictured; the sniper is a level
 * anti-materiel rifle. Keyed by weapon `category` in `scripts/data/item-icons.mjs`. */
const T = NEON.tech, B = NEON.boom;
const dot = (x, y, r = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${HOLE}" stroke="none"/>`;
const rule = (d, w = 2) => `<path d="${d}" stroke="${HOLE}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const glow = (d, c, w = 2.5) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" filter="url(#neon)"/>`;
const bare = d => `<path d="${d}" fill="none"/>`;   // a stroked outline only (trigger guards, wire stocks)

/** A semi-auto pistol facing right. The grip leans BACK: its bottom is behind its top. */
const pistol = (s, { len = 0, c = A } = {}) => `<g transform="translate(64 68) scale(${s}) translate(-64 -68)">
<path d="M16 38 H${100 + len} V56 H16 Q12 56 12 52 V42 Q12 38 16 38 Z"/>
<path d="M30 56 H${92 + len} V60 H68 H44 Z"/>
<path d="M44 58 H68 L62 96 Q61 101 55 101 H40 Q34 101 35 95 Z"/>
${bare('M68 58 V67 Q68 73 74 73 H82 V60')}
${rule('M20 44 V50 M25 44 V50 M30 44 V50')}
<rect x="${96 + len}" y="41" width="5" height="9" fill="${HOLE}" stroke="none"/>
<rect x="16" y="34" width="6" height="4"/><rect x="${88 + len}" y="34" width="6" height="4"/>
${glow(`M40 47 H${86 + len}`, c, 2)}
${rule('M37 92 H57', 2)}
</g>`;
const smg = `${bare('M22 46 H8 V60 H22')}
<path d="M20 40 H96 Q100 40 100 44 V56 H20 Z"/>
<rect x="98" y="44" width="20" height="7" rx="1"/>
<path d="M54 56 H76 L74 104 H56 Z"/>${bare('M50 56 V64 Q50 70 56 70')}
<rect x="30" y="35" width="26" height="5"/>
${rule('M60 66 V98 M66 66 V98', 1.5)}${glow('M28 48 H90', A, 2)}`;
const machinePistol = `${pistol(0.95, { len: 4 })}<path d="M70 62 H82 L82 90 H70 Z"/>`;
const assaultRifle = `<path d="M6 52 L34 48 V64 H10 Q6 64 6 60 Z"/>
<path d="M32 44 H86 Q90 44 90 48 V62 H32 Z"/>
<rect x="88" y="47" width="20" height="12" rx="2"/><rect x="106" y="50" width="12" height="6" rx="1"/>
<path d="M50 62 H66 Q68 84 82 98 L72 104 Q52 88 50 62 Z"/>
<path d="M38 62 H50 L45 88 H32 Z"/>${bare('M50 62 V70 Q50 74 44 74')}
<rect x="40" y="38" width="20" height="6"/><rect x="100" y="41" width="4" height="7"/>
${dot(113, 53, 1.8)}${glow('M40 51 H82', A, 2)}`;
/** Hunting-style rifles are drawn level, then tilted so the butt sits low and the muzzle high. */
const tilt = (deg, body) => `<g transform="rotate(${deg} 64 66)">${body}</g>`;
const sportRifle = tilt(-24, `<path d="M4 60 L36 53 Q43 51 50 55 V66 H44 Q40 74 30 76 L8 79 Q4 79 4 75 Z"/>
<path d="M48 60 H88 Q92 60 92 64 Q92 68 88 68 H48 Z"/>
<rect x="44" y="52" width="28" height="10" rx="2"/>
<rect x="88" y="56" width="32" height="5" rx="1"/><rect x="116" y="54" width="6" height="9" rx="1"/>
<path d="M68 57 L72 66" stroke="${RIM}" stroke-width="3" fill="none" stroke-linecap="round"/>${dot(72, 67, 2.2)}
<rect x="44" y="38" width="40" height="9" rx="4"/><path d="M80 35 H92 L96 38 V47 L92 50 H80 Z"/><rect x="40" y="39" width="8" height="7" rx="2"/>
<path d="M54 47 V52 M74 47 V52" stroke="${RIM}" stroke-width="3" fill="none"/>
${bare('M58 66 V72 Q58 76 64 76 H70 V68')}${glow('M94 42.5 v0', A, 5)}${glow('M46 43 H80', A, 1.5)}`);
/** An anti-materiel rifle: long, level, open stock, ventilated shroud, big scope and muzzle brake. */
/**
 * An anti-materiel rifle: long, level, ventilated shroud, big scope and muzzle brake. Stock redrawn (TODO 354): a skeleton
 * thumbhole stock with a raised cheek piece, a butt pad and a rear monopod.
 */
const sniper = `<path d="M2 40 H8 Q12 40 12 44 V66 Q12 70 8 70 H2 Z"/><path d="M10 42 H40 V62 H34 L28 68 Q20 70 16 64 L10 66 Z"/>
<path d="M16 48 H30 L26 58 H18 Z" ${hole}/><rect x="16" y="35" width="22" height="7" rx="3"/>
<path d="M20 70 V82" stroke="${RIM}" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="15" y="82" width="10" height="4" rx="1"/>
<rect x="38" y="44" width="44" height="19" rx="2"/>${rule('M44 50 H62', 2)}
<rect x="80" y="46" width="26" height="13" rx="1"/>${[86, 92, 98].map(x => dot(x, 52.5, 2)).join('')}
<rect x="104" y="50" width="12" height="4"/>
<path d="M114 46 H125 V58 H114 Z"/>${rule('M118 48 V56 M122 48 V56', 1.5)}
<rect x="46" y="40" width="42" height="4" rx="1"/>
<rect x="50" y="27" width="36" height="12" rx="5"/><path d="M84 24 H96 L99 27 V39 L96 42 H84 Z"/><rect x="42" y="28" width="10" height="10" rx="2"/>
<path d="M58 39 V44 M76 39 V44" stroke="${RIM}" stroke-width="3.5" fill="none"/>${dot(47, 33, 2.5)}
<path d="M46 63 H60 L54 84 H42 Z"/>${bare('M60 63 V70 Q60 74 54 74')}
<rect x="62" y="63" width="18" height="20" rx="2"/>${rule('M66 68 H76 M66 73 H76 M66 78 H76', 1.5)}
<path d="M92 59 L84 92 M100 59 L110 92" stroke="${RIM}" stroke-width="3" fill="none" stroke-linecap="round"/>
${glow('M96 33 v0', A, 5)}${glow('M44 55 H74', A, 1.8)}`;const shotgun = `<path d="M4 54 L32 50 H46 V64 H30 L14 82 L4 74 Z"/>
<rect x="44" y="48" width="36" height="14" rx="2"/>
<rect x="78" y="48" width="40" height="7" rx="1"/><rect x="78" y="56" width="36" height="6" rx="1"/>
<rect x="68" y="62" width="30" height="10" rx="4"/>${rule('M74 65 V70 M80 65 V70 M86 65 V70 M92 65 V70', 1.5)}
<path d="M48 62 H58 L54 80 H44 Z"/>${bare('M58 62 V68 Q58 72 64 72')}
${dot(117, 51.5, 1.6)}${glow('M50 55 H74', A, 2)}`;
/** A light MG (TODO 354): a box magazine under the receiver, carry handle, perforated barrel jacket, bipod splayed down, full stock. */
const lmg = `<path d="M4 46 Q4 42 8 42 H26 V64 L12 72 Q4 72 4 66 Z"/>${rule('M8 50 H22', 1.5)}
<path d="M24 40 H76 V62 H24 Z"/><path d="M40 40 V30 H66 V40" fill="none" stroke="${RIM}" stroke-width="4" stroke-linejoin="round"/>
<rect x="74" y="43" width="32" height="13" rx="3"/>${[79, 85, 91, 97].map(x => dot(x, 49.5, 2)).join('')}
<rect x="104" y="47" width="14" height="5" rx="1"/><path d="M116 44 H124 V55 H116 Z"/>
<rect x="44" y="62" width="30" height="26" rx="3"/>${rule('M48 68 H70 M48 74 H70 M48 80 H70', 1.5)}
<path d="M30 62 H42 L38 84 H26 Z"/>${bare('M42 62 V69 Q42 73 46 73')}
<path d="M98 56 L86 96 M100 56 L114 96" stroke="${RIM}" stroke-width="4" fill="none" stroke-linecap="round"/>
${glow('M30 51 H72', A, 2.2)}<path d="M56 88 Q60 96 54 102" ${line(A, 2.5)}/>`;/** A belt-fed MG on a tripod: long finned barrel, feed cover, belt hanging into a box. Redrawn for TODO 181. */
const heavyMG = `<path d="M6 44 Q6 40 10 40 H18 V60 H10 Q6 60 6 56 Z"/><rect x="16" y="46" width="8" height="8"/>
<rect x="22" y="38" width="44" height="24" rx="3"/><rect x="28" y="32" width="32" height="6" rx="2"/>
<rect x="64" y="44" width="34" height="12" rx="2"/>${[70, 76, 82, 88, 94].map(x => rule(`M${x} 45 V55`, 1.5)).join('')}
<rect x="96" y="47" width="22" height="6" rx="1"/><rect x="114" y="43" width="8" height="14" rx="1"/>
<path d="M58 62 L40 104 M58 62 V104 M58 62 L80 104" stroke="${RIM}" stroke-width="4" fill="none" stroke-linecap="round"/>
<rect x="18" y="74" width="26" height="22" rx="3"/>
<path d="M30 62 Q22 66 30 74" ${line(A, 3)}/>${glow('M28 50 H60', A, 2)}`;
/**
 * A carbine (TODO 181, redrawn after the maintainer's §118 note): unmistakably a SHORT RIFLE — a full adjustable stock on
 * a buffer tube, a receiver with a top rail and red-dot sight, a curved rifle magazine, a vented handguard and a short
 * barrel ending in a flash hider. Bigger and more detailed than the old outline so it reads at list size.
 */
const carbine = `<rect x="22" y="50" width="16" height="6" rx="2"/>
<path d="M4 44 Q4 40 8 40 H24 V66 L10 74 Q4 74 4 68 Z"/>${rule('M8 48 H20 M8 56 H20', 1.5)}
<path d="M36 40 H82 V60 H36 Z"/><rect x="40" y="35" width="38" height="5" rx="1"/>${rule('M44 36 V39 M50 36 V39 M56 36 V39 M62 36 V39 M68 36 V39 M74 36 V39', 1.2)}
<rect x="50" y="22" width="18" height="13" rx="3"/><circle cx="59" cy="28.5" r="3.5" ${lit(B)}/>
<rect x="80" y="42" width="24" height="14" rx="3"/>${[85, 91, 97].map(x => `<rect x="${x}" y="45" width="3" height="8" rx="1" ${hole}/>`).join('')}
<rect x="102" y="46" width="10" height="5" rx="1"/><path d="M110 43 H122 V54 H110 Z"/>${rule('M114 45 V52 M118 45 V52', 1.5)}
<path d="M56 60 H70 Q72 78 82 92 L70 98 Q58 82 56 60 Z"/>${rule('M62 66 Q64 78 70 88', 1.5)}
<path d="M40 60 H52 L46 84 Q45 88 41 88 H34 Q31 88 32 84 Z"/>${bare('M52 60 V68 Q52 73 58 73')}
${glow('M40 50 H78', A, 2.2)}`;const minigun = `<rect x="8" y="42" width="34" height="30" rx="6"/>
${[45, 55, 65].map(y => `<rect x="40" y="${y - 3.5}" width="76" height="7" rx="2.5"/>`).join('')}
<rect x="62" y="40" width="7" height="34"/><rect x="98" y="40" width="7" height="34"/>
<path d="M18 72 L14 96 H30 L34 72 Z"/>${bare('M20 42 V30 H44')}
${[45, 55, 65].map(y => dot(114, y, 2)).join('')}${glow('M72 50 H92', A, 2)}`;
const assaultCannon = `<path d="M4 50 L30 46 V66 H8 Q4 66 4 62 Z"/>
<rect x="28" y="42" width="30" height="28" rx="4"/>
<rect x="56" y="44" width="44" height="24" rx="3"/>
<rect x="98" y="49" width="20" height="14" rx="2"/><rect x="110" y="46" width="8" height="20" rx="1"/>
<circle cx="76" cy="56" r="12"/><circle cx="76" cy="56" r="6" fill="none" stroke="${A}" stroke-width="3" filter="url(#neon)"/>
<path d="M34 70 L28 96 H42 L46 70 Z"/>`;
const grenadeLauncher = `<path d="M4 58 L30 52 V68 H8 Q4 68 4 64 Z"/>
<rect x="28" y="48" width="30" height="20" rx="3"/>
<circle cx="70" cy="60" r="19"/><circle cx="70" cy="60" r="12" fill="none" stroke="${B}" stroke-width="3" filter="url(#neon)"/>${dot(70, 60, 5)}
<rect x="86" y="52" width="32" height="16" rx="3"/>${dot(116, 60, 4)}
<path d="M40 68 L34 92 H46 L50 68 Z"/>`;
const missile = `<rect x="14" y="40" width="80" height="24" rx="5"/>
<rect x="12" y="37" width="12" height="30" rx="3"/>
<path d="M92 42 H108 Q120 52 108 62 H92 Z"/>${glow('M96 52 H112', B, 3)}
<path d="M44 64 L38 90 H50 L56 64 Z"/><rect x="58" y="32" width="16" height="8" rx="2"/>
${glow('M10 48 L2 44 M10 56 L2 60', B, 3)}`;
/** A laser rifle (TODO 354): a bullpup body with a power cell behind the grip, cooling fins, a coil and a glowing lens. */
const laser = `<path d="M4 50 Q4 44 10 44 H40 V70 H14 Q4 70 4 62 Z"/><rect x="10" y="50" width="22" height="14" rx="3" ${lit(T)}/>${rule('M16 52 V62 M22 52 V62 M28 52 V62', 1.5)}
<path d="M38 40 H96 Q100 40 100 44 V62 H38 Z"/>${[46, 52, 58, 64, 70].map(x => `<rect x="${x}" y="34" width="3" height="6" rx="1"/>`).join('')}
<rect x="96" y="44" width="16" height="16" rx="3"/>${[100, 104, 108].map(x => glow(`M${x} 44 V60`, T, 1.5)).join('')}
<circle cx="116" cy="52" r="7"/><circle cx="116" cy="52" r="4" ${lit(T)}/>${glow('M120 52 H127', T, 3)}
<path d="M56 62 H70 L64 86 Q63 90 59 90 H52 Q48 90 49 86 Z"/>${bare('M70 62 V70 Q70 74 76 74 H82 V62')}
<rect x="54" y="26" width="26" height="8" rx="3"/>${glow('M42 50 H92', T, 2)}`;const taser = `${pistol(0.88, { c: T })}${glow('M98 42 l14 -8 M98 54 l14 8 M98 48 h18', T, 2.5)}`;
const flamer = `<rect x="10" y="38" width="22" height="54" rx="10"/><rect x="36" y="38" width="22" height="54" rx="10"/>
<path d="M56 52 H72 V62 H56 Z"/><rect x="70" y="54" width="34" height="8" rx="2"/>
<path d="M102 58 Q112 40 124 58 Q112 76 102 58 Z" fill="${B}" stroke="none" filter="url(#neon)" opacity="0.9"/>
<path d="M28 92 L20 106 H34 L40 92 Z"/>`;
const dartGun = `<path d="M6 52 L18 44 V60 Z"/><rect x="18" y="48" width="70" height="8" rx="2"/><rect x="86" y="50" width="30" height="4"/>
<path d="M116 52 l8 -4 v8 z"/><path d="M40 56 H52 L48 80 H40 Z"/>${glow('M118 52 h6', A, 3)}`;

/**
 * A very heavy pistol (TODO 181, redrawn): a BIG-BORE REVOLVER — a massive ribbed barrel with a wide muzzle, a fluted
 * cylinder, a spur hammer and a chunky grip leaning back. Nothing else in the set has a cylinder, so it cannot be misread.
 */
const heavyRevolver = `<path d="M54 36 H118 Q122 36 122 40 V56 Q122 60 118 60 H54 Z"/><rect x="58" y="30" width="60" height="6" rx="2"/>
${rule('M62 33 H114', 1.5)}<circle cx="116" cy="48" r="5.5" ${hole}/><rect x="112" y="24" width="5" height="7" rx="1"/>
<path d="M30 34 H58 V66 H30 Z"/><rect x="28" y="36" width="32" height="28" rx="8"/>${rule('M32 44 H56 M32 50 H56 M32 56 H56', 2)}
<path d="M26 36 L20 28 L25 25 L32 34 Z"/><path d="M22 34 H30 V64 H22 Z"/>
<path d="M22 62 H44 L40 100 Q39 106 32 106 H14 Q8 106 9 99 Z"/>${rule('M16 70 L36 70 M15 80 L35 80 M14 90 L34 90', 1.5)}
${bare('M44 64 V73 Q44 79 50 79 H58 V64')}${glow('M62 48 H108', A, 2.5)}<circle cx="44" cy="50" r="3" ${lit(A)}/>`;

export const FIREARM_ICONS = {
  'firearm-pistol-holdout': [A, `${pistol(0.74)}${caption('hold-out pistol')}`],
  'firearm-pistol-light': [A, `${pistol(0.88)}${caption('light pistol')}`],
  'firearm-pistol-heavy': [A, `${pistol(1.0, { len: 8 })}${caption('heavy pistol')}`],
  'firearm-pistol-very-heavy': [A, `${heavyRevolver}${caption('very heavy pistol')}`],
  'firearm-machine-pistol': [A, `${machinePistol}${caption('machine pistol')}`],
  'firearm-smg': [A, `${smg}${caption('smg')}`],
  'firearm-assault-rifle': [A, `${assaultRifle}${caption('assault rifle')}`],
  'firearm-carbine': [A, `${carbine}${caption('carbine')}`],
  'firearm-sporting-rifle': [A, `${sportRifle}${caption('sporting rifle')}`],
  'firearm-sniper-rifle': [A, `${sniper}${caption('sniper rifle')}`],
  'firearm-shotgun': [A, `${shotgun}${caption('shotgun')}`],
  'firearm-lmg': [A, `${lmg}${caption('light mg')}`],
  'firearm-heavy-mg': [A, `${heavyMG}${caption('medium/heavy mg')}`],
  'firearm-minigun': [A, `${minigun}${caption('minigun')}`],
  'firearm-assault-cannon': [A, `${assaultCannon}${caption('assault cannon')}`],
  'firearm-grenade-launcher': [B, `${grenadeLauncher}${caption('grenade launcher')}`],
  'firearm-missile-launcher': [B, `${missile}${caption('missile launcher')}`],
  'firearm-laser-rifle': [T, `${laser}${caption('laser rifle')}`],
  'firearm-taser': [T, `${taser}${caption('taser')}`],
  'firearm-flamethrower': [B, `${flamer}${caption('flamethrower')}`],
  'firearm-dart-gun': [A, `${dartGun}${caption('blowgun / spear gun')}`],
};

/* ── Melee, projectile, thrown and vehicle weapons — one per kind (TODO 182) ────────────────────
 * ORIGINAL drawings, in the firearms' style. Melee glows red, projectile and thrown weapons orange,
 * vehicle weapons orange (cyan for a laser). Blades are drawn level and turned. Keyed by weapon
 * `category` (`weaponType` for vehicle weapons) in `scripts/data/item-icons.mjs`. */
const M = NEON.melee;
/** Shrink a drawing that would run into its caption. */
const fit = (k, body) => `<g transform="translate(64 60) scale(${k}) translate(-64 -60)">${body}</g>`;
const turn = (deg, body) => `<g transform="rotate(${deg} 64 64)">${body}</g>`;
/** A thick stroked limb: a rim under a body colour, as the cables are drawn. */
const limb = (d, w = 8) => `<path d="${d}" fill="none" stroke="${RIM}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${BODY}" stroke-width="${w}" stroke-linecap="round"/>`;
const spikes = (cx, cy, r, n, len, c) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * 2 * Math.PI, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], f = k => k.toFixed(1);
  const b = (m, k) => `${f(cx + u[0] * m + v[0] * k)} ${f(cy + u[1] * m + v[1] * k)}`;
  return `<path d="M${b(r - 2, -5)} L${b(r + len, 0)} L${b(r - 2, 5)} Z" ${lit(c)}/>`;
}).join('');

const dagger = turn(-45, `<path d="M44 57 H100 Q114 60 124 64 Q114 68 100 71 H44 Z"/>
<rect x="38" y="47" width="8" height="34" rx="2"/>
<rect x="12" y="58" width="26" height="12" rx="3"/>${rule('M18 59 V69 M24 59 V69 M30 59 V69', 1.5)}
<circle cx="9" cy="64" r="6"/>${glow('M50 64 H108', M, 2.5)}`);
const club = turn(-40, `<path d="M12 59 H58 L90 50 Q116 50 116 64 Q116 78 90 78 L58 69 H12 Q8 69 8 64 Q8 59 12 59 Z"/>
${rule('M20 60 V68 M28 60 V68 M36 60 V68 M44 60 V68', 1.5)}${glow('M98 52 V76', M, 3)}`);
const pole = turn(-45, `<rect x="4" y="60" width="92" height="8" rx="4"/>${rule('M14 61 V67 M20 61 V67 M26 61 V67', 1.5)}
<rect x="90" y="55" width="7" height="18" rx="2"/><path d="M96 52 L126 64 L96 76 Q102 64 96 52 Z" ${lit(M)}/>`);
const flail = turn(-35, `<rect x="4" y="59" width="36" height="10" rx="4"/>${rule('M12 60 V68 M18 60 V68 M24 60 V68', 1.5)}
${[50, 62, 74].map((x, i) => `<ellipse cx="${x}" cy="64" rx="7" ry="4.5" ${i % 2 ? `transform="rotate(90 ${x} 64)"` : ''}/>`).join('')}
${spikes(100, 64, 14, 8, 9, M)}<circle cx="100" cy="64" r="14"/><circle cx="100" cy="64" r="4" ${hole}/>`);
const fist = `<rect x="40" y="56" width="48" height="40" rx="8"/>
${[0, 1, 2, 3].map(i => `<rect x="${40 + i * 12}" y="${38 + (i === 1 || i === 2 ? -4 : 0)}" width="12" height="30" rx="6"/>`).join('')}
<path d="M42 78 L26 64 L34 56 L46 66 Z"/>
<rect x="40" y="94" width="48" height="12" rx="2"/>${[0, 1, 2, 3].map(i => `<circle cx="${46 + i * 12}" cy="${44 + (i === 1 || i === 2 ? -4 : 0)}" r="2.6" ${lit(M)}/>`).join('')}
${rule('M52 68 V82 M64 68 V82 M76 68 V82', 1.5)}`;
const claws = `<rect x="6" y="44" width="40" height="40" rx="7"/>${rule('M14 54 H38 M14 64 H38 M14 74 H38', 1.5)}
${[44, 64, 84].map(y => `<path d="M46 ${y - 5} Q88 ${y - 6} 122 ${y - 20} Q104 ${y - 2} 94 ${y + 5} H46 Z"/>${glow(`M52 ${y} Q88 ${y - 2} 114 ${y - 15}`, M, 2)}`).join('')}`;
const chainsaw = `<rect x="8" y="50" width="46" height="36" rx="7"/><path d="M8 56 H54" stroke="${HOLE}" stroke-width="2" fill="none"/>
${bare('M20 50 V36 Q20 30 26 30 H42 V50')}<circle cx="38" cy="72" r="6" ${hole}/>
<rect x="50" y="56" width="70" height="20" rx="10"/>
<path d="M58 57 H112 M58 75 H112" fill="none" stroke="${M}" stroke-width="3" stroke-dasharray="4 4" filter="url(#neon)"/>
<rect x="50" y="52" width="10" height="28" rx="2"/>`;

const bow = `${limb('M48 12 Q118 64 48 116', 8)}
<path d="M48 12 L48 116" ${line(A, 2)}/>
<rect x="14" y="62" width="88" height="4" rx="1"/><path d="M14 64 L4 56 H18 Z M14 64 L4 72 H18 Z"/>
<path d="M102 57 L120 64 L102 71 Z" ${lit(A)}/><rect x="42" y="58" width="12" height="12" rx="2"/>`;
const crossbow = `<path d="M18 60 L6 56 Q3 56 3 60 V78 Q3 82 7 80 L18 72 Z"/>
<rect x="14" y="62" width="92" height="12" rx="3"/><rect x="48" y="74" width="5" height="12" rx="2"/>
${limb('M84 22 Q108 64 84 106', 8)}<path d="M84 22 L56 64 L84 106" ${line(A, 2)}/>
<rect x="34" y="57" width="70" height="4" rx="1"/><path d="M104 53 L122 59 L104 65 Z" ${lit(A)}/>
${rule('M22 68 H80', 1.5)}`;
const sling = `${limb('M64 116 V76', 12)}${limb('M64 80 L34 30', 9)}${limb('M64 80 L94 30', 9)}
<path d="M34 30 L64 66 L94 30" ${line(A, 2.5)}/>
<ellipse cx="64" cy="68" rx="11" ry="8"/><circle cx="64" cy="68" r="5" ${lit(A)}/>`;

const knife = turn(-45, `<path d="M30 58 Q62 54 108 64 Q62 74 30 70 Z"/>
<rect x="8" y="60" width="24" height="8" rx="4"/>${rule('M14 61 V67 M20 61 V67 M26 61 V67', 1.5)}
${glow('M38 64 H98', B, 2.5)}`);
const shuriken = `<path d="M64 12 L75 53 L116 64 L75 75 L64 116 L53 75 L12 64 L53 53 Z"/>
<path d="M64 12 L75 53 L116 64 L75 75 L64 116 L53 75 L12 64 L53 53 Z" ${line(B, 2.5)}/>
<circle cx="64" cy="64" r="9" ${hole}/>`;
const grenade = `<ellipse cx="64" cy="76" rx="30" ry="34"/>
${rule('M36 70 H92 M38 86 H90 M64 44 V108 M50 46 V106 M78 46 V106', 1.5)}
<rect x="54" y="30" width="20" height="16" rx="2"/>
<path d="M76 34 H92 Q101 34 101 44 V84" fill="none" stroke="${RIM}" stroke-width="6" stroke-linecap="round"/>
<circle cx="46" cy="30" r="8" ${line(B, 3)}/>`;
const caltrops = `${['M64 70 L64 18', 'M64 70 L20 98', 'M64 70 L108 98', 'M64 70 L64 110'].map(d => limb(d, 8)).join('')}
${[[64, 18], [20, 98], [108, 98], [64, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" ${lit(B)}/>`).join('')}
<circle cx="64" cy="70" r="7"/>`;
const net = `<rect x="18" y="24" width="92" height="82" rx="14"/>
${rule('M42 26 V104 M64 26 V104 M86 26 V104 M20 44 H108 M20 64 H108 M20 84 H108', 2.5)}
${[[24, 30], [104, 30], [24, 100], [104, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" ${lit(A)}/>`).join('')}`;

const pedestal = `<path d="M38 112 L46 86 H82 L90 112 Z"/><ellipse cx="64" cy="86" rx="26" ry="6"/>`;
const mountedMg = `${pedestal}
<rect x="26" y="52" width="70" height="20" rx="3"/><rect x="94" y="57" width="30" height="9" rx="1"/><rect x="118" y="54" width="6" height="15" rx="1"/>
<rect x="34" y="72" width="26" height="18" rx="2"/><rect x="40" y="44" width="30" height="8" rx="2"/>
${[0, 1, 2, 3].map(i => `<circle cx="${102 + i * 4}" cy="61.5" r="1.4" ${hole}/>`).join('')}${glow('M32 62 H82', A, 2)}`;
const turretCannon = `<rect x="14" y="94" width="76" height="12" rx="3"/>
<path d="M22 94 L36 58 H78 L92 94 Z"/><rect x="88" y="66" width="30" height="12" rx="2"/><rect x="88" y="62" width="14" height="20" rx="3"/>
<rect x="116" y="63" width="8" height="18" rx="1"/><circle cx="52" cy="76" r="10"/><circle cx="52" cy="76" r="5" ${hole}/>
${glow('M108 63 V81', B, 3)}${glow('M32 66 H70', A, 2)}`;
const vMissile = turn(-30, `<path d="M10 56 H84 Q108 58 120 64 Q108 70 84 72 H10 Z"/>
<path d="M14 56 L4 42 H26 L34 56 Z M14 72 L4 86 H26 L34 72 Z"/>
<rect x="58" y="56" width="5" height="16" ${hole}/><path d="M82 58 Q106 60 116 64 Q106 68 82 70 Z" ${lit(B)}/>
<path d="M10 60 L-4 64 L10 68 Z" ${lit(B)}/>`);
const vLauncher = `<rect x="16" y="34" width="96" height="60" rx="8"/>
${[0, 1, 2].flatMap(c => [0, 1].map(r => `<circle cx="${40 + c * 24}" cy="${52 + r * 24}" r="9" ${hole}/><circle cx="${40 + c * 24}" cy="${52 + r * 24}" r="9" fill="none" stroke="${B}" stroke-width="2.5" filter="url(#neon)"/>`)).join('')}
<rect x="30" y="94" width="68" height="10" rx="2"/>`;
const vLaser = `<rect x="14" y="94" width="56" height="12" rx="3"/><path d="M24 94 L34 58 H70 L76 94 Z"/>
<rect x="68" y="58" width="34" height="26" rx="5"/><circle cx="104" cy="71" r="9" ${lit(T)}/>${glow('M112 71 H126', T, 3)}
${glow('M38 68 H62 M38 76 H62', T, 2)}`;
const vArm = `${limb('M18 106 L44 78 L72 70 L92 46', 10)}
${[[18, 106], [44, 78], [72, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/><circle cx="${x}" cy="${y}" r="3" ${hole}/>`).join('')}
<path d="M88 50 L122 14 L114 54 Z" ${lit(M)}/><circle cx="92" cy="46" r="8"/>`;

export const WEAPON_ICONS = {
  'melee-edged': [M, `${dagger}${caption('edged')}`],
  'melee-club': [M, `${club}${caption('club')}`],
  'melee-pole': [M, `${pole}${caption('pole arm')}`],
  'melee-whip': [M, `${flail}${caption('whip / flail')}`],
  'melee-unarmed': [M, `${fist}${caption('unarmed')}`],
  'melee-cyber': [M, `${claws}${caption('cyber weapon')}`],
  'melee-chainsaw': [M, `${chainsaw}${caption('chainsaw')}`],
  'projectile-bow': [A, `${fit(.78, bow)}${caption('bow')}`],
  'projectile-crossbow': [A, `${fit(.86, crossbow)}${caption('crossbow')}`],
  'projectile-sling': [A, `${fit(.78, sling)}${caption('sling')}`],
  'thrown-knife': [B, `${knife}${caption('throwing knife')}`],
  'thrown-shuriken': [B, `${fit(.86, shuriken)}${caption('shuriken')}`],
  'thrown-grenade': [B, `${fit(.88, grenade)}${caption('grenade')}`],
  'thrown-caltrops': [B, `${fit(.86, caltrops)}${caption('caltrops')}`],
  'thrown-net': [A, `${fit(.9, net)}${caption('net')}`],
  'vehicle-weapon-gun': [A, `${fit(.86, mountedMg)}${caption('mounted gun')}`],
  'vehicle-weapon-cannon': [B, `${turretCannon}${caption('cannon')}`],
  'vehicle-weapon-missile': [B, `${fit(.86, vMissile)}${caption('missile')}`],
  'vehicle-weapon-launcher': [B, `${vLauncher}${caption('launcher')}`],
  'vehicle-weapon-laser': [T, `${vLaser}${caption('laser')}`],
  'vehicle-weapon-arm': [M, `${fit(.86, vArm)}${caption('mechanical arm')}`],
};

/* ── Mount badges (TODO 332) ─────────────────────────────────────────────────────────────────
 * A small top-right plate on a weapon's own icon, and the mount named in its caption. ORIGINAL drawings:
 * fixed — a bolted bracket; pintle — a post with a fork; ring — a ring; turret — a dome with a barrel. */
const plate = n => `<rect x="94" y="10" width="26" height="26" rx="5" fill="#1b1c1f" stroke="${n}" stroke-width="1.5" filter="url(#neon)"/>`;
export const MOUNT_BADGES = {
  fixed: n => `${plate(n)}<rect x="100" y="17" width="14" height="12" rx="1" fill="${BODY}" stroke="${n}" stroke-width="1.5"/><circle cx="103" cy="20" r="1.4" fill="${n}" stroke="none"/><circle cx="111" cy="20" r="1.4" fill="${n}" stroke="none"/><circle cx="103" cy="26" r="1.4" fill="${n}" stroke="none"/><circle cx="111" cy="26" r="1.4" fill="${n}" stroke="none"/>`,
  pintle: n => `${plate(n)}<path d="M107 32 V22 M101 16 L107 22 L113 16" fill="none" stroke="${n}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  ring: n => `${plate(n)}<circle cx="107" cy="23" r="7" fill="none" stroke="${n}" stroke-width="2.4"/>`,
  turret: n => `${plate(n)}<path d="M98 30 A9 9 0 0 1 116 30 Z" fill="${BODY}" stroke="${n}" stroke-width="1.5"/><path d="M110 23 L118 16" stroke="${n}" stroke-width="2.4" stroke-linecap="round"/>`,
};
/** A weapon icon with its mount: the badge on top and `caption · mount` (squeezed to fit when long). */
export function mounted([neon, body], mount) {
  const withCaption = body.replace(/(<text [^>]*?)>([^<]*)<\/text>/, (_, open, text) => {
    const full = `${text} · ${mount}`;
    return `${open}${full.length > 18 ? ' textLength="116" lengthAdjust="spacingAndGlyphs"' : ''}>${full}</text>`;
  });
  return [neon, `${withCaption}
</g><g>${MOUNT_BADGES[mount](neon)}`];
}

/* ── Cyberware and bioware (TODO 185): the implant itself ───────────────────────────────────── */

const C = NEON.tech, P = NEON.bio;
/** An almond eye with an iris: the cyber one has a ringed lens, the bio one a slit pupil. */
const eyeShape = `<path d="M10 60 Q64 14 118 60 Q64 106 10 60 Z"/>`;
const cyEye = `${eyeShape}<circle cx="64" cy="60" r="24" ${hole}/><circle cx="64" cy="60" r="22" ${line(C, 3)}/>
<circle cx="64" cy="60" r="12" fill="none" stroke="${RIM}" stroke-width="2"/><circle cx="64" cy="60" r="6" ${lit(C)}/>
${rule('M42 60 H52 M76 60 H86 M64 38 V48 M64 72 V82', 1.5)}${glow('M118 60 H126 M10 60 H2', C, 2)}`;
const cyEar = `<path d="M56 14 Q104 10 106 54 Q106 76 90 86 Q80 94 78 104 Q74 116 58 112 Q44 106 50 92 Q56 82 66 76 Q80 66 80 52 Q80 38 66 36 Q54 36 52 48 Q50 56 42 56 Q34 54 36 42 Q40 16 56 14 Z"/>
<circle cx="66" cy="52" r="5" ${hole}/>${glow('M58 24 Q94 22 94 54 Q94 70 80 80', C, 2.5)}
${glow('M28 50 Q22 64 28 78 M16 44 Q8 64 16 84', C, 2.5)}`;
const cyArm = `${limb('M28 22 L44 64', 16)}${limb('M44 64 L94 80', 14)}
<circle cx="28" cy="22" r="13"/><circle cx="28" cy="22" r="4" ${hole}/><circle cx="44" cy="64" r="11"/><circle cx="44" cy="64" r="4" ${hole}/>
<path d="M92 70 H110 Q118 72 118 80 V88 Q118 94 110 94 H92 Z"/>${rule('M100 74 H116 M100 82 H116 M100 90 H116', 1.5)}
${glow('M54 70 L88 80', C, 2.5)}${glow('M32 32 L42 56', C, 2)}`;
const cyLeg = `<circle cx="56" cy="16" r="11"/>${limb('M56 18 L62 58', 16)}${limb('M62 62 L58 96', 13)}
<circle cx="62" cy="60" r="10"/><circle cx="62" cy="60" r="4" ${hole}/><circle cx="56" cy="16" r="4" ${hole}/>
<path d="M48 94 H84 Q92 94 92 102 V106 H48 Z"/>${glow('M64 68 L60 90', C, 2.5)}${glow('M58 26 L61 50', C, 2)}`;
const cySkull = `<path d="M64 12 Q102 12 104 50 Q104 66 92 72 V86 H36 V72 Q24 66 24 50 Q26 12 64 12 Z"/>
<ellipse cx="49" cy="54" rx="10" ry="9" ${hole}/><ellipse cx="79" cy="54" rx="10" ry="9" ${hole}/><path d="M64 62 L58 74 H70 Z" ${hole}/>
<rect x="40" y="84" width="48" height="16" rx="4"/>${rule('M48 86 V98 M56 86 V98 M64 86 V98 M72 86 V98 M80 86 V98', 1.5)}
${glow('M64 14 V30 H84 V40', C, 2.5)}<circle cx="79" cy="54" r="3" ${lit(C)}/>`;
const cyJack = `<circle cx="56" cy="54" r="36"/><circle cx="56" cy="54" r="22" ${hole}/><circle cx="56" cy="54" r="22" ${line(C, 3)}/>
${[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return dot((56 + 12 * Math.cos(a)).toFixed(1), (54 + 12 * Math.sin(a)).toFixed(1), 2.4); }).join('')}
<circle cx="56" cy="54" r="4" ${lit(C)}/>${limb('M88 74 Q106 86 116 104', 7)}<rect x="80" y="64" width="16" height="16" rx="3" transform="rotate(30 88 72)"/>
${glow('M100 84 Q110 92 116 104', C, 2)}`;
const cySpine = `${glow('M90 12 Q100 58 90 104', C, 2.5)}
${[0, 1, 2, 3, 4, 5].map(i => { const y = 14 + i * 15; return `<path d="M42 ${y + 4} L30 ${y + 6} V${y + 9} L42 ${y + 9} Z M86 ${y + 4} L98 ${y + 6} V${y + 9} L86 ${y + 9} Z"/><rect x="44" y="${y}" width="40" height="12" rx="5"/><circle cx="64" cy="${y + 6}" r="2.6" ${lit(C)}/>${glow(`M84 ${y + 6} H${90 + (i === 0 || i === 5 ? 2 : 6)}`, C, 1.5)}`; }).join('')}`;
const cyTorso = `<path d="M30 16 H98 L106 40 L96 102 H32 L22 40 Z"/>
${rule('M38 48 Q50 54 58 48 M70 48 Q78 54 90 48 M38 62 Q50 68 58 62 M70 62 Q78 68 90 62 M40 76 Q50 82 58 76 M70 76 Q78 82 88 76', 1.5)}
<rect x="58" y="24" width="12" height="72" rx="3"/>${glow('M64 28 V92', C, 2.5)}${glow('M30 16 H98', C, 2)}`;
const cyComm = `<rect x="34" y="40" width="60" height="50" rx="10"/><rect x="44" y="50" width="40" height="22" rx="3" ${hole}/>
${glow('M50 61 L56 55 L62 67 L68 55 L74 67 L78 61', C, 2)}${limb('M80 40 V20', 4)}<circle cx="80" cy="18" r="4" ${lit(C)}/>
${glow('M94 22 Q102 30 94 38 M100 14 Q114 30 100 46', C, 2.5)}${rule('M46 80 H82', 2)}`;

const bioMuscle = `<rect x="52" y="8" width="24" height="10" rx="4"/><rect x="52" y="98" width="24" height="10" rx="4"/>
<path d="M64 16 C96 38 96 78 64 100 C32 78 32 38 64 16 Z"/>
${glow('M64 20 C86 42 86 76 64 96 M64 20 C42 42 42 76 64 96 M64 20 C75 42 75 76 64 96 M64 20 C53 42 53 76 64 96', P, 1.8)}
${glow('M64 20 V96', P, 1.8)}`;
const bioHeart = `${limb('M56 36 V14', 9)}${limb('M72 36 Q74 16 92 16', 9)}${limb('M44 42 Q34 26 24 24', 7)}
<path d="M64 104 C30 86 20 62 28 44 C36 28 56 30 64 46 C72 30 92 28 100 44 C108 62 98 86 64 104 Z"/>
${glow('M50 52 Q58 72 64 94 M86 54 Q78 72 70 88', P, 2.5)}<circle cx="64" cy="58" r="4" ${lit(P)}/>`;
const bioLung = `${limb('M64 8 V36', 9)}${limb('M64 36 L50 48', 6)}${limb('M64 36 L78 48', 6)}
<path d="M56 34 Q28 32 22 70 Q20 102 40 102 Q58 100 58 80 Z"/><path d="M72 34 Q100 32 106 70 Q108 102 88 102 Q70 100 70 80 Z"/>
${glow('M52 48 L42 62 M42 62 L34 80 M42 62 L48 84 M76 48 L86 62 M86 62 L94 80 M86 62 L80 84', P, 2)}${rule('M64 12 V32', 1.5)}`;
const bioLiver = `<path d="M14 50 Q26 24 70 26 Q110 28 114 44 Q112 62 86 74 Q58 90 38 84 Q16 76 14 50 Z"/>
<ellipse cx="52" cy="84" rx="8" ry="11" transform="rotate(-20 52 84)"/>${rule('M72 28 Q68 56 60 82', 2)}
${glow('M28 56 Q56 48 98 42 M56 50 Q62 64 58 78', P, 2.5)}<circle cx="56" cy="50" r="3.5" ${lit(P)}/>`;
const bioKidney = `<path d="M58 16 Q24 16 24 60 Q24 104 58 104 Q80 104 78 86 Q70 74 74 60 Q70 46 78 34 Q80 16 58 16 Z"/>
${limb('M76 60 Q94 64 96 110', 5)}<path d="M66 50 Q58 60 66 70 Q74 66 74 60 Q74 54 66 50 Z" ${hole}/>
${glow('M46 30 Q34 60 46 90', P, 2.5)}${glow('M66 52 Q62 60 66 68 M74 60 Q86 62 90 74', P, 2)}`;
const bioBrain = `${limb('M70 86 L78 108', 9)}
<path d="M64 20 Q102 18 108 54 Q110 80 84 88 Q74 96 64 90 Q54 96 44 88 Q18 80 20 54 Q26 18 64 20 Z"/>
${rule('M64 22 V88', 2)}
${glow('M30 50 Q40 40 50 50 Q56 58 48 66 M34 74 Q44 66 54 76 M44 30 Q54 34 52 42 M98 50 Q88 40 78 50 Q72 58 80 66 M94 74 Q84 66 74 76 M84 30 Q74 34 76 42', P, 2.2)}`;
const bioGland = `<circle cx="50" cy="48" r="19"/><circle cx="78" cy="44" r="17"/><circle cx="64" cy="68" r="19"/>
${limb('M64 86 V96', 6)}<path d="M64 94 Q73 104 64 110 Q55 104 64 94 Z" ${lit(P)}/>
${glow('M44 42 Q48 36 54 38 M74 38 Q78 34 84 36 M58 64 Q62 58 68 60', P, 2)}${rule('M56 56 Q62 62 70 58', 1.5)}`;
const bioEye = `${eyeShape}<circle cx="64" cy="60" r="22" ${lit(P)}/><circle cx="64" cy="60" r="18" fill="${BODY}" stroke="none"/>
<ellipse cx="64" cy="60" rx="5" ry="16" ${hole}/>${glow('M14 56 Q64 30 114 56', P, 2)}${rule('M20 72 Q64 96 108 72', 1.5)}`;
const bioSkin = `<path d="M12 42 Q28 34 44 42 Q60 50 76 42 Q92 34 116 42 V104 H12 Z"/>
<path d="M12 62 Q30 56 48 62 Q66 68 84 62 Q100 56 116 62" fill="none" stroke="${HOLE}" stroke-width="2"/>
${[[28, 82], [50, 88], [72, 80], [96, 88], [38, 96], [86, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${RIM}" stroke-width="2"/>`).join('')}
${glow('M12 42 Q28 34 44 42 Q60 50 76 42 Q92 34 116 42', P, 3)}${glow('M36 40 L32 22 M68 46 L70 26 M98 38 L102 20', P, 1.8)}`;
const helix = phase => Array.from({ length: 41 }, (_, i) => { const y = 10 + i * 2.4; return `${i ? 'L' : 'M'}${(64 + 26 * Math.sin(i / 40 * 3 * Math.PI + phase)).toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
const bioDna = `${Array.from({ length: 9 }, (_, k) => { const i = 2 + k * 4.5, y = 10 + i * 2.4, a = 64 + 26 * Math.sin(i / 40 * 3 * Math.PI), b = 64 + 26 * Math.sin(i / 40 * 3 * Math.PI + Math.PI); return `<rect x="${Math.min(a, b).toFixed(1)}" y="${(y - 2.5).toFixed(1)}" width="${Math.abs(a - b).toFixed(1)}" height="5" rx="2"/>`; }).join('')}
${glow(helix(0), P, 3)}${glow(helix(Math.PI), P, 3)}`;

export const IMPLANT_ICONS = {
  'cyber-eye': [C, `${fit(.9, cyEye)}${caption('cybereye')}`],
  'cyber-ear': [C, `${fit(.88, cyEar)}${caption('cyberear')}`],
  'cyber-arm': [C, `${fit(.88, cyArm)}${caption('cyberarm')}`],
  'cyber-leg': [C, `${fit(.88, cyLeg)}${caption('cyberleg')}`],
  'cyber-skull': [C, `${fit(.88, cySkull)}${caption('headware')}`],
  'cyber-datajack': [C, `${fit(.88, cyJack)}${caption('datajack')}`],
  'cyber-spine': [C, `${fit(.88, cySpine)}${caption('wired reflexes')}`],
  'cyber-torso': [C, `${fit(.86, cyTorso)}${caption('bodyware')}`],
  'cyber-comm': [C, `${fit(.88, cyComm)}${caption('comms')}`],
  'bio-muscle': [P, `${fit(.86, bioMuscle)}${caption('muscle')}`],
  'bio-heart': [P, `${fit(.88, bioHeart)}${caption('heart')}`],
  'bio-lung': [P, `${fit(.86, bioLung)}${caption('lungs')}`],
  'bio-liver': [P, `${fit(.9, bioLiver)}${caption('liver')}`],
  'bio-kidney': [P, `${fit(.86, bioKidney)}${caption('kidney')}`],
  'bio-brain': [P, `${fit(.88, bioBrain)}${caption('brain')}`],
  'bio-gland': [P, `${fit(.88, bioGland)}${caption('gland')}`],
  'bio-eye': [P, `${fit(.9, bioEye)}${caption('bio eye')}`],
  'bio-skin': [P, `${fit(.88, bioSkin)}${caption('skin')}`],
  'bio-dna': [P, `${fit(.86, bioDna)}${caption('genetech')}`],
};

/* ── Drugs (TODO 180): how it is taken, or what it is ─────────────────────────────────────────── */

const D = NEON.drug;
const syringe = turn(-40, `<rect x="30" y="54" width="56" height="20" rx="3"/><rect x="34" y="58" width="34" height="12" rx="2" ${lit(D)}/>
${rule('M44 56 V72 M54 56 V72 M64 56 V72', 1.5)}<rect x="22" y="50" width="8" height="28" rx="2"/><rect x="6" y="60" width="18" height="8" rx="2"/>
<rect x="2" y="54" width="6" height="20" rx="2"/><path d="M86 60 H96 V68 H86 Z"/><path d="M96 63 H122 V65 H96 Z"/>`);
const pills = `<rect x="18" y="38" width="56" height="26" rx="13" transform="rotate(-30 46 51)"/>
<path d="M46 38 V64" transform="rotate(-30 46 51)" stroke="${HOLE}" stroke-width="2" fill="none"/>
<rect x="46" y="38" width="28" height="26" rx="13" transform="rotate(-30 46 51)" ${lit(D)} opacity="0.85"/>
<circle cx="84" cy="76" r="18"/>${rule('M72 76 H96', 2)}<circle cx="50" cy="92" r="11"/><circle cx="50" cy="92" r="5" ${lit(D)}/>`;
const inhaler = `<path d="M40 24 H72 Q78 24 78 30 V88 H40 Z"/><rect x="46" y="14" width="26" height="12" rx="3" ${lit(D)}/>
<path d="M40 76 H24 Q16 76 16 84 V96 Q16 102 24 102 H78 V88 H40 Z"/><rect x="10" y="82" width="8" height="14" rx="2"/>
${rule('M48 40 H70 M48 50 H70', 1.5)}${glow('M8 76 Q2 66 10 58 M4 90 Q-4 80 4 70', D, 2)}`;
const patch = `<rect x="22" y="22" width="84" height="84" rx="18" transform="rotate(12 64 64)"/>
<rect x="42" y="42" width="44" height="44" rx="10" transform="rotate(12 64 64)" ${lit(D)} opacity="0.85"/>
<rect x="50" y="50" width="28" height="28" rx="6" transform="rotate(12 64 64)"/>${rule('M30 40 L36 42 M92 96 L98 98', 2)}`;
const gasCanister = `<rect x="38" y="38" width="44" height="66" rx="8"/><rect x="48" y="26" width="24" height="14" rx="2"/>
<path d="M72 30 H88 Q94 30 94 36 V56" fill="none" stroke="${RIM}" stroke-width="5" stroke-linecap="round"/>
${rule('M38 56 H82 M38 88 H82', 2)}<rect x="44" y="62" width="32" height="20" rx="2" ${lit(D)} opacity="0.7"/>
${glow('M80 22 Q92 10 106 18 Q118 10 122 24 M86 34 Q100 28 112 36', D, 2.5)}`;
const vial = (mark) => `<rect x="44" y="20" width="40" height="10" rx="2"/><path d="M48 30 H80 V96 Q80 108 64 108 Q48 108 48 96 Z"/>
<path d="M50 62 H78 V96 Q78 106 64 106 Q50 106 50 96 Z" ${lit(D)} opacity="0.85"/>${mark}`;
const biohazard = `${vial(`<circle cx="64" cy="84" r="12" fill="${BODY}" stroke="none"/>${[0, 120, 240].map(a => `<circle cx="64" cy="77" r="5" fill="none" stroke="${D}" stroke-width="2" transform="rotate(${a} 64 84)"/>`).join('')}<circle cx="64" cy="84" r="2.5" ${hole}/>`)}`;
const poison = `${vial(`<circle cx="64" cy="80" r="10" fill="${BODY}" stroke="none"/><circle cx="60" cy="79" r="2.2" ${hole}/><circle cx="68" cy="79" r="2.2" ${hole}/><rect x="58" y="88" width="12" height="5" rx="1" fill="${BODY}" stroke="none"/>${rule('M61 89 V93 M64 89 V93 M67 89 V93', 1)}`)}`;

export const DRUG_ICONS = {
  'drug-syringe': [D, `${fit(.9, syringe)}${caption('injection')}`],
  'drug-pill': [D, `${fit(.9, pills)}${caption('ingestion')}`],
  'drug-inhaler': [D, `${fit(.9, inhaler)}${caption('inhalation')}`],
  'drug-patch': [D, `${fit(.86, patch)}${caption('contact')}`],
  'drug-gas': [D, `${fit(.88, gasCanister)}${caption('gas')}`],
  'drug-pathogen': [D, `${fit(.9, biohazard)}${caption('pathogen')}`],
  'drug-poison': [D, `${fit(.9, poison)}${caption('poison')}`],
};

/* ── Spells (TODO 186): a mystic circle — colour by category, glyph by sub-kind, ring by Mana/Physical ──── */

export const SPELL_COLOR = { combat: '#ff5d6c', detection: '#78f0ff', health: '#5dffa0', illusion: '#c38bff', manipulation: '#ffb02d' };
const spellGlyph = {
  combat: c => glow('M70 34 L52 62 H68 L56 88', c, 3.5),
  detection: c => `<path d="M38 60 Q64 36 90 60 Q64 84 38 60 Z" ${line(c, 3)}/><circle cx="64" cy="60" r="7" ${lit(c)}/>`,
  health: c => glow('M64 40 V80 M44 60 H84', c, 5),
  illusion: c => glow('M64 60 m0 0 a4 4 0 0 1 8 0 a8 8 0 0 1 -16 0 a12 12 0 0 1 24 0 a16 16 0 0 1 -32 0 a20 20 0 0 1 40 0', c, 2.5),
  manipulation: c => `<path d="M64 38 L84 60 L64 82 L44 60 Z" ${line(c, 3)}/><circle cx="64" cy="60" r="4" ${lit(c)}/>`,
  control: c => `${glow('M46 40 V58 M64 36 V54 M82 40 V58 M40 40 H88', c, 2.5)}<circle cx="46" cy="66" r="6" ${lit(c)}/><circle cx="64" cy="62" r="6" ${lit(c)}/><circle cx="82" cy="66" r="6" ${lit(c)}/>`,
  elemental: c => `<path d="M64 34 Q80 52 76 68 Q72 82 64 84 Q52 82 50 70 Q48 58 58 50 Q58 62 64 64 Q70 54 64 34 Z" ${lit(c)}/>`,
  telekinetic: c => glow('M64 50 V36 M58 42 L64 36 L70 42 M64 70 V84 M58 78 L64 84 L70 78 M54 60 H40 M46 54 L40 60 L46 66 M74 60 H88 M82 54 L88 60 L82 66', c, 2.8),
  transformation: c => glow('M46 56 A18 18 0 0 1 80 50 M80 50 L82 40 M80 50 L70 48 M82 64 A18 18 0 0 1 48 70 M48 70 L46 80 M48 70 L58 72', c, 3),
};
const ringMana = c => `<circle cx="64" cy="60" r="38" fill="none" stroke="${c}" stroke-width="2.5" stroke-dasharray="14 5 3 5" filter="url(#neon)"/>
${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = (64 + 44 * Math.cos(a)).toFixed(1), y = (60 + 44 * Math.sin(a)).toFixed(1); return `<circle cx="${x}" cy="${y}" r="2.2" ${lit(c)}/>`; }).join('')}`;
const ringPhysical = c => `<circle cx="64" cy="60" r="40" ${line(c, 2.5)}/><circle cx="64" cy="60" r="34" fill="none" stroke="${c}" stroke-width="1.5" filter="url(#neon)"/>`;
const spellCircle = (kind, type) => {
  const c = SPELL_COLOR[MANIPULATION_SUBKINDS.includes(kind) ? 'manipulation' : kind];
  return [c, `<circle cx="64" cy="60" r="46"/><circle cx="64" cy="60" r="31" ${hole}/>
${type === 'mana' ? ringMana(c) : ringPhysical(c)}${spellGlyph[kind](c)}${caption(`${kind === 'transformation' ? 'transform' : kind} ${type === 'mana' ? '◦' : '•'}`)}`];
};
export const SPELL_ICONS = Object.fromEntries(SPELL_KINDS.flatMap(k => SPELL_TYPES.map(t => [`spell-${k}-${t}`, spellCircle(k, t)])));

/* ── Drones and vehicle classes (TODO 183): a drone by how it moves, a vehicle by its class ────────── */

const Q = NEON.tech;
const wheel = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${(r * 0.4).toFixed(1)}" ${hole}/>`;
const sensor = (x, y, c = Q) => `<circle cx="${x}" cy="${y}" r="5" ${hole}/><circle cx="${x}" cy="${y}" r="3" ${lit(c)}/>`;
const droneArt = {
  rotor: `${[[30, 34], [98, 34], [30, 86], [98, 86]].map(([x, y]) => `${limb(`M64 60 L${x} ${y}`, 6)}<ellipse cx="${x}" cy="${y}" rx="20" ry="5" ${line(Q, 2)}/><circle cx="${x}" cy="${y}" r="5"/>`).join('')}
<rect x="48" y="46" width="32" height="28" rx="8"/>${sensor(64, 60)}`,
  fixedwing: `<path d="M10 62 L60 54 L60 40 L70 40 L72 54 L118 62 L72 68 L70 92 L84 98 V104 H50 V98 L60 92 L60 68 Z"/>
<path d="M66 20 Q72 30 72 54 H60 Q60 30 66 20 Z"/>${glow('M16 62 H112', Q, 2)}${sensor(66, 34)}`,
  hover: `<ellipse cx="64" cy="66" rx="48" ry="22"/><ellipse cx="64" cy="66" rx="36" ry="14" ${hole}/>
<ellipse cx="64" cy="62" rx="22" ry="12"/>${sensor(64, 60)}${glow('M24 90 Q64 104 104 90', Q, 2.5)}`,
  wheeled: `<rect x="22" y="48" width="84" height="30" rx="8"/><rect x="40" y="34" width="40" height="16" rx="4"/>${sensor(70, 42)}
${wheel(38, 82, 12)}${wheel(90, 82, 12)}${glow('M26 62 H102', Q, 2)}`,
  tracked: `<rect x="16" y="76" width="96" height="24" rx="12"/>${[30, 48, 64, 80, 98].map(x => wheel(x, 88, 6)).join('')}
<rect x="30" y="50" width="68" height="26" rx="5"/><rect x="52" y="36" width="44" height="10" rx="3"/>${sensor(46, 62)}${glow('M18 76 H110', Q, 2)}`,
  walker: `<ellipse cx="64" cy="54" rx="26" ry="16"/>${[-1, 1].flatMap(sd => [0, 1, 2].map(i => limb(`M${64 + sd * 20} ${50 + i * 6} L${64 + sd * (40 + i * 6)} ${36 + i * 14} L${64 + sd * (48 + i * 6)} ${84 + i * 8}`, 4))).join('')}
${sensor(56, 52)}${sensor(72, 52)}`,
  anthro: `<rect x="50" y="12" width="28" height="24" rx="8"/>${glow('M56 24 H72', Q, 3)}<rect x="44" y="40" width="40" height="34" rx="6"/>
${limb('M44 44 L30 70', 8)}${limb('M84 44 L98 70', 8)}${limb('M54 76 L52 104', 9)}${limb('M74 76 L76 104', 9)}<circle cx="64" cy="56" r="5" ${lit(Q)}/>`,
  sentry: `<path d="M36 104 L48 76 H80 L92 104 Z"/><rect x="40" y="48" width="48" height="30" rx="6"/>
<rect x="86" y="56" width="32" height="8" rx="2"/>${sensor(54, 60)}${glow('M44 72 H84', Q, 2)}${glow('M24 44 Q34 30 48 34', Q, 2)}`,
  boat: `<path d="M12 64 H116 L100 90 H26 Z"/><rect x="46" y="44" width="34" height="20" rx="4"/>${sensor(64, 54)}
${glow('M8 98 Q20 92 32 98 Q44 104 56 98 Q68 92 80 98 Q92 104 104 98 Q114 93 122 98', Q, 2.5)}`,
};
const vehArt = {
  car: `<path d="M10 78 V64 Q10 58 18 56 L38 52 L52 38 H86 L102 54 L114 58 Q120 60 120 68 V78 Z"/><path d="M56 42 H82 L94 54 H48 Z" ${hole}/>
${wheel(34, 80, 12)}${wheel(96, 80, 12)}${glow('M14 66 H116', A, 2)}`,
  motorcycle: `${wheel(28, 82, 16)}${wheel(102, 82, 16)}<path d="M28 82 L52 56 H86 L102 82" fill="none" stroke="${RIM}" stroke-width="5"/>
<path d="M44 52 H90 Q96 52 96 58 L88 66 H50 Z"/><path d="M84 52 L96 34 H106" fill="none" stroke="${RIM}" stroke-width="4" stroke-linecap="round"/>${glow('M54 60 H86', A, 2)}`,
  boat: `<path d="M8 62 H120 L104 92 H24 Z"/><path d="M40 62 V46 H78 L88 62 Z"/><path d="M48 50 H74 L80 58 H48 Z" ${hole}/>
${glow('M8 100 Q22 94 36 100 Q50 106 64 100 Q78 94 92 100 Q106 106 120 100', A, 2.5)}`,
  helicopter: `<path d="M28 58 Q28 40 52 40 H70 Q84 40 88 56 L120 56 V62 L88 66 Q84 80 64 80 H44 Q28 80 28 58 Z"/><path d="M34 50 Q36 44 48 44 V60 H34 Z" ${hole}/>
<rect x="60" y="30" width="6" height="10"/>${glow('M12 28 H114', A, 3)}${limb('M40 82 V92 M70 82 V92', 3)}<rect x="30" y="92" width="56" height="5" rx="2"/>`,
  fixedwing: `<path d="M8 64 Q8 56 20 56 H104 Q122 58 124 64 Q122 70 104 72 H20 Q8 72 8 64 Z"/><path d="M50 56 L64 24 H76 L72 56 Z"/><path d="M50 72 L64 104 H76 L72 72 Z"/>
<path d="M10 58 L4 38 H16 L24 56 Z"/>${glow('M24 64 H96', A, 2)}${[100, 108, 116].map(x => dot(x, 62, 1.6)).join('')}`,
  hovercraft: `<path d="M10 78 Q10 70 18 70 H110 Q118 70 118 78 Q118 88 110 88 H18 Q10 88 10 78 Z"/><path d="M28 70 V50 Q28 42 36 42 H84 Q96 42 100 54 L104 70 Z"/>
<path d="M76 46 H86 Q94 46 96 56 L98 64 H76 Z" ${hole}/><rect x="36" y="28" width="18" height="16" rx="4"/>${glow('M14 92 Q64 102 114 92', A, 2.5)}`,
  airship: `<ellipse cx="64" cy="50" rx="54" ry="24"/>${rule('M24 50 H104 M40 32 Q64 40 88 32 M40 68 Q64 60 88 68', 1.5)}
<path d="M10 50 L2 34 H14 Z M10 50 L2 66 H14 Z"/><rect x="50" y="76" width="30" height="12" rx="4"/>${limb('M56 72 V78 M74 72 V78', 2)}${glow('M50 82 H80', A, 2)}`,
  military: `<rect x="14" y="70" width="100" height="26" rx="13"/>${[28, 46, 64, 82, 100].map(x => wheel(x, 83, 7)).join('')}
<path d="M24 70 L32 52 H96 L104 70 Z"/><rect x="48" y="40" width="32" height="14" rx="4"/><rect x="78" y="44" width="42" height="6" rx="1"/>${glow('M36 62 H92', A, 2)}`,
  ship: `<path d="M4 70 H124 L110 98 H18 Z"/><rect x="34" y="50" width="50" height="20" rx="2"/><rect x="48" y="34" width="22" height="16" rx="2"/>
<rect x="88" y="56" width="10" height="14"/>${[40, 52, 64, 76].map(x => `<rect x="${x}" y="56" width="6" height="5" ${hole}/>`).join('')}${glow('M8 78 H120', A, 2)}`,
  submarine: `<path d="M12 70 Q12 52 40 52 H104 Q122 54 124 66 Q122 80 104 82 H40 Q12 82 12 70 Z"/><path d="M52 52 L56 34 H76 L80 52 Z"/>
<path d="M12 70 L2 58 V82 Z"/><rect x="64" y="22" width="3" height="12"/>${[36, 52, 68, 84, 100].map(x => `<circle cx="${x}" cy="66" r="3" ${lit(A)}/>`).join('')}`,
};
export const VEHICLE_ICONS = {
  ...Object.fromEntries(DRONE_MOVES.map(m => [`drone-${m}`, [Q, `${fit(.86, droneArt[m])}${caption(m === 'anthro' ? 'anthroform' : m === 'fixedwing' ? 'fixed-wing' : m)}`]])),
  ...Object.fromEntries(VEHICLE_CLASSES.map(c => [`vehicle-${c}`, [A, `${fit(.88, vehArt[c])}${caption(c === 'fixedwing' ? 'fixed-wing' : c)}`]])),
};

/** Every icon as `{ file, text }`. */
export function render() {
  const files = Object.entries({ ...ICONS, ...FIREARM_ICONS, ...WEAPON_ICONS, ...IMPLANT_ICONS, ...DRUG_ICONS, ...SPELL_ICONS, ...VEHICLE_ICONS }).map(([name, [neon, body]]) => ({ file: `${name}.svg`, text: paintTips(svg(neon, body)) }));
  // Bullets in a colour per ammunition type (TODO 178): the same drawing with only its tips painted (TODO 331).
  for (const base of BULLET_ICONS) {
    for (const [type, color] of Object.entries(AMMO_TYPE_COLOR)) {
      files.push({ file: `${ammoVariant(base, type)}.svg`, text: paintTips(svg(...ICONS[base]), color) });
    }
  }
  // Mounted weapons (TODO 332): every firearm class and vehicle-weapon kind × the four mount badges.
  const weapons = { ...FIREARM_ICONS, ...WEAPON_ICONS };
  for (const base of mountableIcons()) {
    for (const m of MOUNT_KINDS) files.push({ file: `${mountedVariant(base, m)}.svg`, text: svg(...mounted(weapons[base], m)) });
  }
  return files;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes('--check');
  if (!check) mkdirSync(OUT, { recursive: true });
  const icons = render();
  let changed = 0;
  for (const { file, text } of icons) {
    const path = join(OUT, file);
    if (existsSync(path) && readFileSync(path, 'utf8') === text) continue;
    changed++;
    console.log(`${check ? 'would write' : 'wrote'}  styles/icons/${file}`);
    if (!check) writeFileSync(path, text);
  }
  const stale = existsSync(OUT) ? readdirSync(OUT).filter(f => f.endsWith('.svg') && !icons.some(i => i.file === f)) : [];
  for (const f of stale) console.log(`not drawn here any more: styles/icons/${f}`);
  console.log(changed || stale.length ? `${changed} changed, ${stale.length} stale.` : 'Up to date.');
  process.exit(check && (changed || stale.length) ? 1 : 0);
}

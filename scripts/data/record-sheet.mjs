/**
 * 🖨 Character Record Sheet as a fillable PDF · TODO 302 rework (TODO 355).
 *
 * Pure: no Foundry globals. Two halves, built from ONE spec so they cannot drift:
 *  - `template()` — our own drawing of the two-page Character Record Sheet's LAYOUT (SR3 p.335-336): the
 *    same panels, headings and row counts in the same places, drawn as plain boxes and rules. No publisher
 *    artwork, logo or page image is used (copyright — see TODO 355).
 *  - `fields(actor, vehicles, opts)` — the actor's data as `{ fieldName: string | boolean }`, one entry per
 *    form field of the template. Checkboxes (the condition monitors) are booleans.
 * `scripts/data/record-sheet-pdf.mjs` turns the two into a PDF with AcroForm fields, so the result can still
 * be edited by hand in any PDF reader before printing.
 *
 * Lists longer than the sheet's rows end in a "+N more" row rather than vanishing silently.
 */
import { PrintSheet, attrText } from './print-sheet.mjs';

const num = (v, d = 0) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : d);
const str = v => (v === null || v === undefined ? '' : String(v));
const sys = doc => doc?.system ?? {};
const list = items => (Array.isArray(items) ? items : Array.from(items ?? []));
const byName = (a, b) => String(a.name).localeCompare(String(b.name));

/* ── Row counts: the book sheet's ────────────────────────────────────────── */
export const ROWS = {
  skill: 26, armor: 12, cyber: 13, spell: 11, weapon: 17, equipment: 16, contact: 16, note: 9, track: 10,
};

export const ATTR_FIELDS = ['body', 'quickness', 'strength', 'charisma', 'intelligence', 'willpower', 'essence', 'magic'];
export const VEHICLE_STATS = [['handling', 'Handling'], ['speed', 'Speed'], ['body', 'Body'], ['armor', 'Armor'],
  ['signature', 'Signature'], ['autopilot', 'Autopilot'], ['firmpoints', 'Firmpoints'], ['hardpoints', 'Hardpoints']];
export const WEAPON_COLS = [
  ['name', 'Name', 40, 74], ['type', 'Type', 118, 26], ['conceal', 'Concealability', 148, 64], ['reach', 'Reach', 216, 28],
  ['mode', 'Mode', 248, 30], ['ammo', 'Ammo', 282, 32], ['short', 'Short', 318, 30], ['medium', 'Medium', 352, 40],
  ['long', 'Long', 396, 30], ['extreme', 'Extreme', 430, 40], ['damage', 'Damage', 474, 40], ['mods', 'Modifiers', 518, 52],
];

/**
 * `n` rows from `rows`; when there are more, the last row becomes `more(k)` for the k left over.
 * Never returns more than `n` rows.
 */
export function fit(rows, n, more) {
  if (rows.length <= n) return rows;
  const kept = rows.slice(0, n - 1);
  kept.push(more(rows.length - kept.length));
  return kept;
}

/* ── Field values ────────────────────────────────────────────────────────── */

const SKILL_TAG = { active: '', knowledge: ' [K]', language: ' [L]' };
const SKILL_ORDER = { active: 0, knowledge: 1, language: 2 };

function skills(snap) {
  const rows = [...snap.skills].sort((a, b) => (SKILL_ORDER[a.type] ?? 0) - (SKILL_ORDER[b.type] ?? 0) || byName(a, b))
    .map(s => ({ name: `${s.name}${SKILL_TAG[s.type] ?? ''}${s.specs ? ` (${s.specs})` : ''}`, rating: str(s.rating) }));
  return fit(rows, ROWS.skill, k => ({ name: `+${k} more skills`, rating: '' }));
}

/** The firearm range bands as "0-5" / "6-20" …, from `ranges[category]` = [short, medium, long, extreme] max. */
export function bands(category, ranges = {}, override = '') {
  const own = str(override).split('/').map(Number);
  const b = own.length === 4 && own.every(Number.isFinite) ? own : ranges?.[category];
  if (!Array.isArray(b) || b.length !== 4) return ['', '', '', ''];
  return b.map((max, i) => `${i === 0 ? 0 : num(b[i - 1]) + 1}-${max}`);
}

function weapons(items, ranges) {
  const rows = items.filter(i => ['firearm', 'melee', 'projectile', 'thrown'].includes(i.type)).sort(byName).map(i => {
    const s = sys(i);
    const [short, medium, long, extreme] = i.type === 'firearm' ? bands(s.category, ranges, s.rangeOverride) : ['', '', '', ''];
    return {
      name: i.name, type: str(s.category), conceal: str(s.concealability),
      reach: i.type === 'melee' ? str(num(s.reach)) : '', mode: i.type === 'firearm' ? str(s.mode) : '',
      ammo: i.type === 'firearm' ? str(s.ammunition) : '', short, medium, long, extreme,
      damage: str(s.damage), mods: s.recoilMod ? `RC ${s.recoilMod}` : '',
    };
  });
  return fit(rows, ROWS.weapon, k => ({ name: `+${k} more weapons` }));
}

function pools(snap) {
  const others = snap.derived.filter(d => /Pool$/.test(d.label) && !['Combat Pool', 'Karma Pool'].includes(d.label));
  const combat = snap.derived.find(d => d.label === 'Combat Pool');
  return {
    combat: str(combat?.value),
    others: others.slice(0, 3).map(d => ({ name: d.label.replace(/ Pool$/, ''), value: str(d.value) })),
  };
}

function notes(snap) {
  return [
    ...snap.magicInfo.map(m => `${m.label}: ${m.value}`),
    `Nuyen: ${snap.nuyen}¥`,
    ...snap.reputation.map(r => `${r.label}: ${r.value}`),
  ];
}

function vehicleFields(vehicles) {
  const v = list(vehicles)[0];
  if (!v) return null;
  const s = sys(v), a = s.attributes ?? {};
  const val = k => (a[k]?.value === undefined || a[k]?.value === null ? '' : str(a[k].value));
  const handling = a.handlingOffRoad && num(a.handlingOffRoad.value) !== num(a.handling?.value)
    ? `${val('handling')}/${val('handlingOffRoad')}` : val('handling');
  const block = PrintSheet.vehicleBlock(v);
  const extra = list(vehicles).length - 1;
  return {
    type: `${v.name}${s.vehicleType ? ` (${s.vehicleType})` : ''}`,
    stats: { handling, speed: val('speed'), body: val('body'), armor: val('armor'), signature: val('sig'),
      autopilot: val('autonav'), firmpoints: val('firmpoints'), hardpoints: val('hardpoints') },
    damage: num(s.damage?.value),
    notes: [...block.weapons.map(w => `${w.name} ${w.damage}`.trim()), ...block.mods,
      ...(extra > 0 ? [`+${extra} more vehicles`] : [])].join('; '),
  };
}

/**
 * Every form field's value for this actor. `opts.ranges` is the weapon-range table
 * (`CONFIG.SR3E.weaponRanges`), passed in so this module stays pure.
 */
export function fields(actor, vehicles = [], opts = {}) {
  const snap = PrintSheet.snapshot(actor, vehicles);
  const s = sys(actor), at = s.attributes ?? {}, items = list(actor.items);
  const out = {};
  const put = (k, v) => { out[k] = typeof v === 'boolean' ? v : str(v); };

  put('name', snap.name);
  put('race', snap.metatype);
  put('sex', s.gender);
  put('age', s.age);
  put('description', [['Height', s.height], ['Weight', s.weight], ['Ethnicity', s.ethnicity]]
    .filter(([, v]) => v).map(([l, v]) => `${l} ${v}`).join(' · '));
  put('notes', '');

  for (const k of ATTR_FIELDS.slice(0, 6)) put(`attr.${k}`, attrText(at[k]));
  put('attr.essence', `${Math.round(num(at.essence?.value, 6) * 100) / 100}`);
  put('attr.magic', num(at.magic?.value) ? attrText(at.magic) : '');
  put('reaction', attrText(at.reaction));
  put('initiative', snap.derived.find(d => d.label === 'Initiative')?.value ?? '');

  for (const track of ['stun', 'physical']) {
    const filled = snap.wounds[track].value;
    for (let i = 1; i <= ROWS.track; i++) put(`${track}.${i}`, i <= filled);
  }
  put('overflow', snap.wounds.overflow || '');
  put('karma.pool', snap.karma.pool);
  put('karma.good', `${snap.karma.karma} (total ${snap.karma.total})`);

  const sk = skills(snap);
  for (let i = 0; i < ROWS.skill; i++) { put(`skill.${i + 1}.name`, sk[i]?.name); put(`skill.${i + 1}.rating`, sk[i]?.rating); }

  const p = pools(snap);
  put('pool.combat', p.combat);
  for (let i = 0; i < 3; i++) { put(`pool.${i + 1}.name`, p.others[i]?.name); put(`pool.${i + 1}.value`, p.others[i]?.value); }

  const armor = fit(snap.armor.map(a => ({ type: `${a.name}${a.worn ? ' (worn)' : ''}`, rating: `${a.ballistic}/${a.impact}` })),
    ROWS.armor, k => ({ type: `+${k} more armour`, rating: '' }));
  for (let i = 0; i < ROWS.armor; i++) { put(`armor.${i + 1}.type`, armor[i]?.type); put(`armor.${i + 1}.rating`, armor[i]?.rating); }

  const ware = fit(snap.ware.map(w => ({
    type: `${w.name}${w.grade && w.grade !== 'Standard' ? ` (${w.grade})` : ''} [${w.cost} ${w.kind === 'bioware' ? 'BI' : 'Ess'}]`,
    rating: str(w.rating ?? '') })), ROWS.cyber, k => ({ type: `+${k} more`, rating: '' }));
  for (let i = 0; i < ROWS.cyber; i++) { put(`cyber.${i + 1}.type`, ware[i]?.type); put(`cyber.${i + 1}.rating`, ware[i]?.rating); }

  const spells = fit([
    ...snap.spells.map(x => ({ name: x.name, force: str(x.force ?? ''), drain: x.drain })),
    ...snap.powers.map(x => ({ name: `${x.name} (adept, ${x.cost} PP)`, force: str(x.level ?? ''), drain: '' })),
  ], ROWS.spell, k => ({ name: `+${k} more`, force: '', drain: '' }));
  for (let i = 0; i < ROWS.spell; i++) {
    put(`spell.${i + 1}.name`, spells[i]?.name); put(`spell.${i + 1}.force`, spells[i]?.force); put(`spell.${i + 1}.drain`, spells[i]?.drain);
  }

  const wp = weapons(items, opts.ranges);
  for (let i = 0; i < ROWS.weapon; i++) for (const [k] of WEAPON_COLS) put(`weapon.${i + 1}.${k}`, wp[i]?.[k]);

  const gear = fit(snap.gear.map(g => [g.name, g.rating !== null && g.rating !== undefined && g.rating !== '' ? `R${g.rating}` : '',
    g.quantity !== null && g.quantity !== undefined && g.quantity !== '' ? `×${g.quantity}` : ''].filter(Boolean).join(' ')),
  ROWS.equipment, k => `+${k} more items`);
  for (let i = 0; i < ROWS.equipment; i++) put(`equipment.${i + 1}`, gear[i]);

  const contacts = fit(snap.contacts.map(c => `${c.name}${c.archetype ? ` — ${c.archetype}` : ''} (Loyalty ${c.loyalty}, Connection ${c.connection})`),
    ROWS.contact, k => `+${k} more contacts`);
  for (let i = 0; i < ROWS.contact; i++) put(`contact.${i + 1}`, contacts[i]);

  const nt = fit(notes(snap), ROWS.note, k => `+${k} more`);
  for (let i = 0; i < ROWS.note; i++) put(`charnote.${i + 1}`, nt[i]);

  const v = vehicleFields(vehicles);
  put('vehicle.type', v?.type);
  for (const [k] of VEHICLE_STATS) put(`vehicle.${k}`, v?.stats[k]);
  for (let i = 1; i <= ROWS.track; i++) put(`vehicle.damage.${i}`, !!v && i <= v.damage);
  put('vehicle.notes', v?.notes);
  return out;
}

/* ── Layout: our drawing of the sheet (US Letter, points, y from the TOP) ───── */

/**
 * The two pages as `{ panels, labels, rules, fields }`. A panel is a bordered box with a black title bar;
 * a field is `{ name, x, y, w, h, kind: 'text'|'check', size }`. Positions follow the book sheet's.
 */
export function template() {
  const pages = [mk(), mk()];
  function mk() { return { panels: [], labels: [], rules: [], fields: [] }; }
  const panel = (pg, title, x, y, w, h) => pages[pg].panels.push({ title, x, y, w, h });
  const label = (pg, text, x, y, o = {}) => pages[pg].labels.push({ text, x, y, size: o.size ?? 7, bold: !!o.bold, align: o.align ?? 'left' });
  const field = (pg, name, x, y, w, h = 10, o = {}) => {
    pages[pg].fields.push({ name, x, y, w, h, kind: o.kind ?? 'text', size: o.size ?? 7 });
    if (o.rule !== false && (o.kind ?? 'text') === 'text') pages[pg].rules.push({ x1: x, x2: x + w, y: y + h + 1 });   // below the widget, whose white face would hide it
  };
  /** A labelled box (NAME, RACE …): border, small black label tab at the bottom-left, field inside. */
  const box = (pg, name, title, x, y, w, h) => {
    pages[pg].panels.push({ title: '', x, y, w, h, tab: title });
    field(pg, name, x + 4, y + 3, w - 8, h - 14, { rule: false, size: 10 });
  };

  /* Page 1 — p.335 */
  // Title block: drawn by the builder in our own style (no publisher logo or font) — see record-sheet-pdf.mjs.
  pages[0].brand = { right: 574, top: 38 };
  box(0, 'name', 'NAME', 30, 40, 228, 38);
  box(0, 'race', 'RACE', 30, 86, 124, 36);
  box(0, 'sex', 'SEX', 162, 86, 34, 36);
  box(0, 'age', 'AGE', 204, 86, 40, 36);
  box(0, 'description', 'DESCRIPTION', 30, 130, 544, 32);
  box(0, 'notes', 'NOTES', 30, 168, 544, 32);

  panel(0, 'ATTRIBUTES', 30, 210, 196, 132);
  ['Body', 'Quickness', 'Strength', 'Charisma', 'Intelligence', 'Willpower', 'Essence', '(Magic)'].forEach((l, i) => {
    label(0, l, 110, 238 + i * 12.5, { bold: true, align: 'right' });
    field(0, `attr.${ATTR_FIELDS[i]}`, 114, 229 + i * 12.5, 36);
  });
  label(0, 'Reaction', 156, 238); field(0, 'reaction', 156, 242, 62, 30, { size: 10 });
  label(0, 'Initiative', 156, 288); field(0, 'initiative', 156, 292, 62, 30, { size: 9 });

  panel(0, 'CONDITION MONITOR', 232, 210, 256, 132);
  const MOD = ['+1 TN / -1 Init', '', '+2 TN / -2 Init', '', '', '+3 TN / -3 Init', '', '', '', ''];
  for (const [track, y, words] of [['stun', 250, ['Light Stun', 'Moderate Stun', 'Serious Stun', 'Deadly Stun']],
    ['physical', 282, ['Light Wound', 'Moderate Wound', 'Serious Wound', 'Deadly Wound']]]) {
    label(0, track === 'stun' ? 'Stun' : 'Physical', 268, y + 9, { bold: true, align: 'right' });
    for (let i = 1; i <= ROWS.track; i++) {
      field(0, `${track}.${i}`, 272 + (i - 1) * 20, y, 18, 14, { kind: 'check' });
      if (MOD[i - 1]) label(0, MOD[i - 1], 273 + (i - 1) * 20, y + (track === 'stun' ? -3 : 22), { size: 4.5 });
    }
    [1, 3, 6, 10].forEach((box, j) => label(0, words[j], 281 + (box - 1) * 20, track === 'stun' ? y - 12 : y + 31,
      { size: 5.5, align: 'center' }));
  }
  label(0, 'Unc.', 461, 247, { size: 5, align: 'center' });
  label(0, 'Unc. / Maybe Dead', 461, 279, { size: 5, align: 'center' });
  label(0, 'Physical Damage Overflow', 330, 330); field(0, 'overflow', 428, 320, 30, 12, { size: 8 });

  panel(0, 'KARMA', 494, 210, 80, 132);
  label(0, 'Karma Pool', 498, 236); field(0, 'karma.pool', 500, 240, 68, 30, { size: 12 });
  label(0, 'Good Karma', 498, 286); field(0, 'karma.good', 500, 290, 68, 30, { size: 7 });

  panel(0, 'SKILLS', 30, 360, 200, 392);
  label(0, 'Name', 36, 382); label(0, 'Rating', 224, 382, { align: 'right' });
  for (let i = 0; i < ROWS.skill; i++) {
    field(0, `skill.${i + 1}.name`, 36, 386 + i * 13.8, 152);
    field(0, `skill.${i + 1}.rating`, 196, 386 + i * 13.8, 28);
  }

  panel(0, 'DICE POOLS', 244, 360, 110, 112);
  label(0, 'Combat Pool', 250, 390); field(0, 'pool.combat', 312, 380, 34, 14, { size: 9 });
  for (let i = 0; i < 3; i++) {
    field(0, `pool.${i + 1}.name`, 250, 402 + i * 22, 38, 12);
    label(0, 'Pool', 290, 412 + i * 22);
    field(0, `pool.${i + 1}.value`, 312, 400 + i * 22, 34, 14, { size: 9 });
  }

  panel(0, 'ARMOR/GEAR', 244, 480, 110, 272);
  label(0, 'Type', 250, 502); label(0, 'Rating', 348, 502, { align: 'right' });
  for (let i = 0; i < ROWS.armor; i++) {
    field(0, `armor.${i + 1}.type`, 250, 507 + i * 19.5, 64);
    field(0, `armor.${i + 1}.rating`, 320, 507 + i * 19.5, 28);
  }

  panel(0, 'CYBERWARE', 370, 360, 204, 190);
  label(0, 'Type', 378, 382); label(0, 'Rating', 568, 382, { align: 'right' });
  for (let i = 0; i < ROWS.cyber; i++) {
    field(0, `cyber.${i + 1}.type`, 378, 386 + i * 12.2, 150);
    field(0, `cyber.${i + 1}.rating`, 538, 386 + i * 12.2, 30);
  }

  panel(0, 'SPELLS', 370, 558, 204, 194);
  label(0, 'Name', 378, 580); label(0, 'Force', 512, 580); label(0, 'Drain', 546, 580);
  for (let i = 0; i < ROWS.spell; i++) {
    field(0, `spell.${i + 1}.name`, 378, 585 + i * 14.5, 126);
    field(0, `spell.${i + 1}.force`, 510, 585 + i * 14.5, 26);
    field(0, `spell.${i + 1}.drain`, 540, 585 + i * 14.5, 30);
  }

  /* Page 2 — p.336 */
  panel(1, 'WEAPONS', 30, 38, 552, 248);
  for (const [, l, x] of WEAPON_COLS) label(1, l, x, 62);
  for (let i = 0; i < ROWS.weapon; i++) {
    for (const [k, , x, w] of WEAPON_COLS) field(1, `weapon.${i + 1}.${k}`, x, 66 + i * 12.4, w, 10, { size: 6 });
  }

  panel(1, 'EQUIPMENT & GEAR', 30, 296, 272, 272);
  for (let i = 0; i < ROWS.equipment; i++) field(1, `equipment.${i + 1}`, 38, 316 + i * 15.6, 256);
  panel(1, 'CONTACTS & INFORMATION', 310, 296, 272, 272);
  for (let i = 0; i < ROWS.contact; i++) field(1, `contact.${i + 1}`, 318, 316 + i * 15.6, 256);

  panel(1, 'CHARACTER NOTES', 30, 596, 222, 166);
  for (let i = 0; i < ROWS.note; i++) field(1, `charnote.${i + 1}`, 38, 616 + i * 15.6, 206);

  panel(1, 'VEHICLE', 260, 596, 322, 166);
  label(1, 'TYPE', 274, 625, { bold: true }); field(1, 'vehicle.type', 296, 615, 136);
  VEHICLE_STATS.forEach(([k, l], i) => {
    label(1, l, 336, 650 + i * 13, { bold: true, align: 'right' });
    field(1, `vehicle.${k}`, 340, 641 + i * 13, 34);
  });
  [['Light', 1], ['Moderate', 3], ['Serious', 6], ['Destroyed', 10]]
    .forEach(([l, b]) => label(1, l, 393 + (b - 1) * 17, 648, { size: 5.5, align: 'center' }));
  for (let i = 1; i <= ROWS.track; i++) field(1, `vehicle.damage.${i}`, 386 + (i - 1) * 17, 654, 15, 13, { kind: 'check' });
  pages[1].panels.push({ title: '', x: 390, y: 690, w: 184, h: 64, tab: 'NOTES' });
  field(1, 'vehicle.notes', 394, 693, 176, 48, { rule: false, size: 6 });

  return { width: 612, height: 792, pages };
}

/** Every field name in the template, in order. */
export const fieldNames = () => template().pages.flatMap(p => p.fields.map(f => f.name));

export const RecordSheet = { ROWS, fit, bands, fields, template, fieldNames };

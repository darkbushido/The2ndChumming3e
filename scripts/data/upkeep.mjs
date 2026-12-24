/**
 * 💴 Upkeep — lifestyles and DocWagon contracts run out · TODO 190
 *
 * Pure rules — no Foundry. Rows live on the character (`system.upkeep`), dated on the world calendar
 * (`data/calendar.mjs`, TODO 318). Settled with the maintainer 2026-12-04:
 *  - an Upkeep list on the character, editable by its owner and the GM, with the book's presets;
 *  - when a row comes due the GM is OFFERED 💴 Charge (through the 📒 Ledger) — never applied;
 *  - a missed LIFESTYLE payment offers the SR3 p.240 roll; a failed roll offers the downgrade and states the
 *    debt, never applies them;
 *  - a lapsed DocWagon contract shows "expired since <date>" and offers 💴 Renew (no roll — p.303 gives none);
 *  - DocWagon / lifestyle gear already carried is OFFERED as a row; new characters and NullSheen imports get
 *    rows automatically, paid until the world date + one period, and keep their gear item.
 */
import { Calendar } from './calendar.mjs';

/**
 * SR3 p.239-240 — lifestyles are paid by the MONTH. Luxury is "100,000¥ a month and up-up-up!"; Street is
 * free. Hospitalized is not here: *"Characters cannot own this lifestyle"*.
 */
export const LIFESTYLES = Object.freeze([
  { level: 'Luxury',   cost: 100000 },
  { level: 'High',     cost: 10000 },
  { level: 'Middle',   cost: 5000 },
  { level: 'Low',      cost: 1000 },
  { level: 'Squatter', cost: 100 },
  { level: 'Street',   cost: 0 },
]);

/** SR3 p.303 (text), p.304 (Biotech table) — a DocWagon contract is paid by the YEAR. */
export const DOCWAGON = Object.freeze([
  { level: 'Basic',          cost: 5000 },
  { level: 'Gold',           cost: 25000 },
  { level: 'Platinum',       cost: 50000 },
  { level: 'Super-Platinum', cost: 100000 },
]);

export const PERIOD = Object.freeze({ lifestyle: 'month', docwagon: 'year', other: 'month' });

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z]/g, '');

export const Upkeep = {
  PAGE: { lifestyle: 'SR3 p.239-240', docwagon: 'SR3 p.303' },

  /** A preset row for a kind and level (case-insensitive). Unknown level → null. */
  preset(kind, level) {
    const list = kind === 'docwagon' ? DOCWAGON : kind === 'lifestyle' ? LIFESTYLES : [];
    const p = list.find(x => norm(x.level) === norm(level));
    if (!p) return null;
    const name = kind === 'docwagon' ? `DocWagon ${p.level}` : `${p.level} Lifestyle`;
    return { kind, level: p.level, name, cost: p.cost, period: PERIOD[kind] };
  },

  /** A new row. `paidUntil` defaults to `now` + one period (as if just paid). */
  make({ id, kind = 'other', level = '', name = '', cost = 0, period, paidUntil, now = 0, missed = 0 } = {}) {
    const per = period ?? PERIOD[kind] ?? 'month';
    return {
      id: String(id ?? ''), kind, level, name: name || level || 'Upkeep',
      cost: Math.max(0, Math.round(num(cost))), period: per === 'year' ? 'year' : 'month',
      paidUntil: paidUntil ?? Calendar.add(now, per, 1), missed: Math.max(0, Math.floor(num(missed))),
    };
  },

  /**
   * What a gear item's name is, as Upkeep: "DocWagon Gold", "DocWagon™ Contract (Platinum)", "Middle Lifestyle",
   * "Lifestyle: Low". Returns a preset (kind, level, …) or null. Super-Platinum is tested before Platinum.
   */
  fromName(itemName) {
    const n = norm(itemName);
    if (n.includes('docwagon')) {
      for (const lv of ['Super-Platinum', 'Platinum', 'Gold', 'Basic']) if (n.includes(norm(lv))) return Upkeep.preset('docwagon', lv);
      return null;
    }
    if (n.includes('lifestyle') || /^\s*\w+\s*-\s*\d+\s*months?\b/i.test(String(itemName ?? ''))) {   // the generator's gear says "Low - 1 Month"
      for (const { level } of LIFESTYLES) if (n.includes(norm(level))) return Upkeep.preset('lifestyle', level);
    }
    return null;
  },

  /**
   * Gear an actor carries that is Upkeep but has no row yet — what the sheet OFFERS to track,
   * and what a new character / NullSheen import gets automatically. One row per kind+level.
   * @param {string[]} itemNames
   * @param {object[]} rows the actor's existing rows
   */
  untracked(itemNames, rows = []) {
    const have = new Set(rows.map(r => `${r.kind}|${norm(r.level)}`));
    const out = [];
    for (const name of itemNames ?? []) {
      const p = Upkeep.fromName(name);
      if (!p) continue;
      const key = `${p.kind}|${norm(p.level)}`;
      if (have.has(key)) continue;
      have.add(key);
      out.push({ ...p, from: name });
    }
    return out;
  },

  isDue(row, now) { return Calendar.isDue(row?.paidUntil, now); },

  /** Rows due at `now`. */
  due(rows, now) { return (rows ?? []).filter(r => Upkeep.isDue(r, now)); },

  /** For the sheet: { due, expired, label }. A lapsed DocWagon is "expired since"; a lifestyle "due since". */
  status(row, now) {
    const due = Upkeep.isDue(row, now);
    if (!due) {
      const left = Calendar.daysLeft(row?.paidUntil, now);
      return { due: false, expired: false, label: `paid until ${Calendar.format(row?.paidUntil)} · ${left} day${left === 1 ? '' : 's'} left` };
    }
    if (row?.kind === 'docwagon') return { due: true, expired: true, label: `expired since ${Calendar.format(row.paidUntil)}` };
    return { due: true, expired: false, label: `due since ${Calendar.format(row.paidUntil)}${row?.missed ? ` · ${row.missed} month${row.missed === 1 ? '' : 's'} missed` : ''}` };
  },

  /** 💴 Paid — the row runs one more period from where it stood, and the missed count clears. */
  pay(row) { return { ...row, paidUntil: Calendar.add(row.paidUntil, row.period, 1), missed: 0 }; },

  /** The charge: { price, short, after } — short is warned, never refused; nuyen stops at 0. */
  charge(row, nuyen) {
    const price = Math.max(0, num(row?.cost)), have = Math.max(0, num(nuyen));
    return { price, short: price > have, after: Math.max(0, have - price) };
  },

  /**
   * ✗ Missed lifestyle payment · SR3 p.240 — *"Each month that a character misses a payment, roll 1 die. If the
   * result is greater than the number of consecutive months of payments missed, no sweat."* Otherwise the
   * lifestyle drops one level and the character owes one month of the FORMER lifestyle.
   * The month is over either way, so `paidUntil` moves on one period and `missed` counts up.
   * @returns {{ row, months, absorbed, downgrade: object|null, owes: number }}
   */
  miss(row, die) {
    const months = Math.max(0, Math.floor(num(row?.missed))) + 1;
    const absorbed = num(die) > months;
    const next = { ...row, paidUntil: Calendar.add(row.paidUntil, row.period, 1), missed: months };
    return { row: next, months, absorbed, downgrade: absorbed ? null : Upkeep.downgrade(row), owes: absorbed ? 0 : num(row?.cost) };
  },

  /** One lifestyle level down (Street stays Street), as a preset — or null for a non-lifestyle row. */
  downgrade(row) {
    if (row?.kind !== 'lifestyle') return null;
    const i = LIFESTYLES.findIndex(x => norm(x.level) === norm(row.level));
    if (i < 0) return null;
    return Upkeep.preset('lifestyle', LIFESTYLES[Math.min(i + 1, LIFESTYLES.length - 1)].level);
  },

  /** Apply an offered downgrade: new level, name and cost; the date and missed count are kept. */
  applyDowngrade(row, preset) {
    if (!preset) return row;
    return { ...row, level: preset.level, name: preset.name, cost: preset.cost };
  },
};

/**
 * The Little Black Book contacts' cyberware grade · TODO 294. **Pure — no Foundry.**
 *
 * The book states a grade on four contacts' whole Cyberware line, and on no other contact and no bioware line:
 * Mercenary (p.40), Corp Bodyguard (p.49) and SWAT Team Member (p.63) alphaware; Elite Black Clinic
 * Cybersurgeon (p.65) betaware (printed "betware"). The pack shipped most of it as Standard.
 *
 * One table, two users: `tools/fix-johnson-grades.mjs` corrects `packs-src`, and the 0.10.0 migration corrects
 * contacts already in a world.
 *
 * A graded implant is stored the way the item sheet's grade dropdown stores it (M&M p.45): graded Essence and
 * cost, with the base in `essenceCostBase` / `costBase`, and betaware's availability (+5, time × 1.5).
 * Eye mods the pack already called "Alphaware" / "Betaware" still carried the list price, so they are included.
 *
 * ⚠ **The migration OVERWRITES, and argues for it:** an implant changes only while its grade, Essence, cost
 *   are exactly what the old pack shipped and no base is recorded. A GM's own grade or price is kept, and the
 *   availability is rewritten only from its exact shipped string. Gated on the contact, never by item name alone.
 */

import { CONTACTS_PACK } from './johnson-gear-fixes.mjs';

/** M&M p.45: the dropdown's name, Essence and cost multipliers, availability rating addition and time multiplier. */
export const GRADE_RULES = {
  Alpha: { essence: 0.8, cost: 2, availAdd: 0, time: 1 },
  Beta:  { essence: 0.6, cost: 4, availAdd: 5, time: 1.5 },
};

/** `[name, base Essence, list cost, shipped availability, shipped grade]` */
export const CONTACT_GRADES = [
  { contact: 'Mercenary', id: 'b6lYBmECTs8jtKHL', page: 'LBB p.40', grade: 'Alpha', items: [
    ['Bone Lace, Plastic',       0.5, 7500,   '5/14 days',  'Standard'],
    ['Eyes, Cyber Replacement',  0.2, 5000,   '2/24 hours', 'Standard'],
    ['Eyes, Flare Compensation', 0.1, 2000,   '5/48 hours', 'Standard'],
    ['Eyes, Thermographic',      0.2, 3000,   '4/36 hours', 'Standard'],
    ['Muscle Replacement [2]',   2,   40000,  '4/4 days',   'Standard'],
    ['Smartlink II',             0.5, 3500,   '6/48 hours', 'Standard'],
    ['Wired Reflexes [2]',       3,   165000, '4/8 days',   'Standard'],
  ] },
  { contact: 'Corp Bodyguard', id: 'DgWqCefrFmAodnTC', page: 'LBB p.49', grade: 'Alpha', items: [
    ['Eyes, Cyber Replacement',  0.2, 5000,   '2/24 hours', 'Standard'],
    ['Eyes, Disp Link',          0.1, 1000,   '4/36 hours', 'Standard'],
    ['Eyes, Flare Compensation', 0.1, 2000,   '5/48 hours', 'Standard'],
    ['Eyes, Low-Light',          0.2, 3000,   '4/36 hours', 'Standard'],
    ['Muscle Replacement [1]',   1,   20000,  '4/4 days',   'Standard'],
    ['Reaction Enhancer [2]',    0.6, 120000, '6/7 days',   'Standard'],
    ['Reflex Trigger [1]',       0.2, 13000,  '4/8 days',   'Standard'],
    ['Wired Reflexes [2]',       3,   165000, '4/8 days',   'Standard'],
  ] },
  { contact: 'SWAT Team Member', id: 'vXzh7aisKArLKvJ8', page: 'LBB p.63', grade: 'Alpha', items: [
    ['Eyes, Cyber Replacement',                    0.2, 5000,   '2/24 hours', 'Alphaware'],
    ['Eyes, Low-Light',                            0.2, 3000,   '4/36 hours', 'Alphaware'],
    ['Eyes, Thermographic',                        0.2, 3000,   '4/36 hours', 'Alphaware'],
    ['Eyes, Vision Magnification, Electronic[3]',  0.1, 11000,  '8/48 hours', 'Alphaware'],
    ['Reaction Enhancer [2]',                      0.6, 120000, '6/7 days',   'Standard'],
    ['Smartlink II',                               0.5, 3500,   '6/48 hours', 'Standard'],
  ] },
  { contact: 'Elite Black Clinic Cybersurgeon', id: 'pP0slyC5QO1ul8kq', page: 'LBB p.65', grade: 'Beta', items: [
    ['Datajack',                 0.2, 1000,  '0/0',        'Standard'],
    ['Eyes, Cyber Replacement',  0.2, 5000,  '2/24 hours', 'Betaware'],
    ['Eyes, Image Link',         0.2, 1600,  '4/48 hours', 'Betaware'],
    ['Eyes, Microscopic Vision', 0.1, 5000,  '5/48 hours', 'Betaware'],
    ['Memory (300 Mps)',         1,   45000, '3/24 hours', 'Standard'],
  ] },
];

export const JohnsonGrades = {
  /** The table entry for this actor, or null. `_stats.compendiumSource` first, else an NPC of that exact name. */
  entryFor(actor) {
    const src = String(actor?._stats?.compendiumSource ?? '');
    const bySource = CONTACT_GRADES.find(c => src.endsWith(`${CONTACTS_PACK}.Actor.${c.id}`));
    if (bySource) return bySource;
    if (src && !src.includes(CONTACTS_PACK)) return null;   // copied from something else entirely
    return actor?.type === 'npc' ? (CONTACT_GRADES.find(c => c.contact === actor.name) ?? null) : null;
  },

  /** The graded Essence — up, to 2dp (M&M p.45), the same rounding as `SR3EActor.gradedEssenceCost`. */
  essence(base, grade) {
    return Math.ceil(Number((base * GRADE_RULES[grade].essence * 100).toFixed(6))) / 100;
  },

  /** "4/48 hours" → the grade's rating addition and time multiplier, as the item sheet's dropdown does it. */
  availability(base, grade) {
    const { availAdd, time } = GRADE_RULES[grade];
    const m = String(base ?? '').match(/^(\d+)\/(\d+)(.*)$/);
    if (!m || (!availAdd && time === 1)) return base;
    return `${Number(m[1]) + availAdd}/${Math.round(Number(m[2]) * time)}${m[3]}`;
  },

  /** The item updates for one contact's items, or `[]`. `items` = `{ id|_id, name, type, system }`. */
  plan(entry, items) {
    const updates = [];
    if (!entry) return updates;
    for (const item of items ?? []) {
      if (item?.type !== 'cyberware') continue;
      const s = item.system ?? {};
      if (Number(s.essenceCostBase) > 0 || Number(s.costBase) > 0) continue;
      const row = entry.items.find(([name, essence, cost, , was]) =>
        item.name === name && s.grade === was && Number(s.essenceCost) === essence && Number(s.cost) === cost);
      if (!row) continue;
      const [, essence, cost, availability] = row;
      const update = {
        _id: item.id ?? item._id,
        'system.grade':           entry.grade,
        'system.essenceCost':     JohnsonGrades.essence(essence, entry.grade),
        'system.essenceCostBase': essence,
        'system.cost':            cost * GRADE_RULES[entry.grade].cost,
        'system.costBase':        cost,
      };
      if (s.availability === availability) {
        update['system.availability']     = JohnsonGrades.availability(availability, entry.grade);
        update['system.availabilityBase'] = availability;
      }
      updates.push(update);
    }
    return updates;
  },

  /** The migration's `fixActorItems` hook: `{ updates }` for one world actor, or null. Idempotent. */
  migrate(actor) {
    const updates = JohnsonGrades.plan(JohnsonGrades.entryFor(actor), [...(actor?.items ?? [])]);
    return updates.length ? { updates } : null;
  },
};

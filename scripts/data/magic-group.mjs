/**
 * Magical groups and strictures · *Magic in the Shadows pp.62-65*. Pure — no Foundry.
 *
 * A group is one world record (`magicGroups` setting, edited by the GM's Magical Groups window); a character's
 * broken strictures are their own (`system.strictureBreaches`), so a player can record one without a GM write.
 * ⚠ Offer, never apply: nothing here rolls, expels or deducts by itself.
 *
 * ⚠ Two readings the book leaves open, ruled by the maintainer or chosen here:
 * - A failed breach test stops the initiation with **nothing spent** (maintainer, TODO 378).
 * - "Reducing the target number by half" on a second admission test rounds **up** (not printed).
 */
import { GroupResources, GroupDues } from './magic-group-resources.mjs';

const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const arr = a => (Array.isArray(a) ? a : []);

export const MagicGroups = {
  PAGE: 'MitS p.62',

  TYPES: [
    { key: 'initiatory',     label: 'Initiatory' },
    { key: 'dedicated',      label: 'Dedicated' },
    { key: 'conspiratorial', label: 'Conspiratorial' },
  ],

  /** The strictures (p.63). `group` ones can only be broken by the group as a whole. */
  STRICTURES: [
    { key: 'attendance', label: 'Attendance', hint: 'Regular group rituals (usually every 1-3 months); being out of touch is no excuse.' },
    { key: 'belief',     label: 'Belief', hint: 'Keep a shared moral or philosophical belief; the GM judges, inaction included.' },
    { key: 'deed',       label: 'Deed', hint: 'Periodically perform a task for the group or to show loyalty.' },
    { key: 'membership', label: 'Exclusive Membership', hint: 'No other magical group; broken by initiating in another one.' },
    { key: 'ritual',     label: 'Exclusive Ritual', hint: 'Ritual sorcery only with other members.' },
    { key: 'fraternity', label: 'Fraternity', hint: 'Help a member who asks, when able.' },
    { key: 'geas',       label: 'Geasa', hint: 'Take a geas whenever a point of Magic is lost.' },
    { key: 'obedience',  label: 'Obedience', hint: 'Obey higher ranks (usually by initiate grade).' },
    { key: 'sacrifice',  label: 'Sacrifice', hint: 'Every Karma Award is 1 less. Keeping the point breaks it.' },
    { key: 'secrecy',    label: 'Secrecy', hint: 'Never admit the group or your membership to an outsider.' },
    { key: 'limited',    label: 'Limited Membership', group: true, hint: 'Only a given race, gender, tradition, faith… may join. One stricture however many limits.' },
    { key: 'link',       label: 'Material Link', group: true, hint: 'Every member gives the group a material link (p.37).' },
    { key: 'oath',       label: 'Oath', group: true, hint: 'Every member swears the oath ordeal at their first initiation with the group (p.61).' },
  ],

  stricture(key) { return MagicGroups.STRICTURES.find(s => s.key === key) ?? null; },
  label(key) { return MagicGroups.stricture(key)?.label ?? key; },

  /** A stored group as a clean record; a missing field reads as empty. */
  normalize(g) {
    return {
      id: String(g?.id ?? ''),
      name: String(g?.name ?? 'Unnamed group'),
      type: MagicGroups.TYPES.some(t => t.key === g?.type) ? g.type : 'initiatory',
      strictures: arr(g?.strictures).filter(k => MagicGroups.stricture(k)),
      linked: !!g?.linked,
      traditions: Math.max(1, int(g?.traditions || 1)),
      dues: Math.max(0, int(g?.dues)),
      resources: String(g?.resources ?? ''),
      level: GroupResources.level(g?.level) ? g.level : '',
      patron: GroupResources.normalizePatron(g?.patron),
      duesDueAt: Number.isFinite(Number(g?.duesDueAt)) && g?.duesDueAt !== null && g?.duesDueAt !== '' ? int(g.duesDueAt) : null,
      notes: String(g?.notes ?? ''),
      members: arr(g?.members).filter(m => m?.ref).map(m => ({ ref: String(m.ref), oath: !!m.oath })),
      others: Math.max(0, int(g?.others)),
      founded: arr(g?.founded).map(String),
      applications: arr(g?.applications).filter(a => a?.ref).map(a => ({ ref: String(a.ref), failures: Math.max(0, int(a.failures)) })),
    };
  },

  list(groups) { return arr(groups).map(MagicGroups.normalize).filter(g => g.id); },
  has(group, key) { return arr(group?.strictures).includes(key); },
  member(group, ref) { return arr(group?.members).find(m => m.ref === ref) ?? null; },
  memberOf(groups, ref) { return ref ? MagicGroups.list(groups).filter(g => MagicGroups.member(g, ref)) : []; },

  /** Headcount: the actor members plus the ones who have no sheet. */
  size(group) { return arr(group?.members).length + Math.max(0, int(group?.others)); },

  /** One member's monthly dues: a typed figure, else nothing under a paying patron, else the resource level ÷ members (p.64). */
  duesOf(group) { return GroupResources.duesOf(group, MagicGroups.size(group)); },

  /** What the world calendar could bill now ({ months, each, total }) or null. */
  duesBill(group, now) { return GroupDues.bill(group, MagicGroups.size(group), now); },

  /* ── Joining (p.65) ───────────────────────────────────────────────── */

  JOIN_KARMA: 3,

  /**
   * Admission test TN: current membership, less the applicant's initiate grade, +2 per lost Magic point that was not
   * geased. A second application halves it (rounded up). Never under 2 (SR3's floor).
   */
  joinTN({ size = 0, grade = 0, ungeased = 0, failures = 0 } = {}) {
    let tn = int(size) - Math.max(0, int(grade)) + 2 * Math.max(0, int(ungeased));
    if (int(failures) >= 1) tn = Math.ceil(tn / 2);
    return Math.max(2, tn);
  },

  /** A single success admits. */
  admitted(successes) { return int(successes) >= 1; },

  /** A second failed test and the group cannot admit them at all. */
  barred(failures) { return int(failures) >= 2; },

  failuresFor(group, ref) { return arr(group?.applications).find(a => a.ref === ref)?.failures ?? 0; },

  /* ── Founding, and restoring a lost link (p.65) ───────────────────── */

  FOUND_KARMA: 3,
  DIE_KARMA: 3,

  /**
   * Magical Link Test TN: 12, +2 per ADDITIONAL tradition admitted, −1 per stricture, −2 if any member was ever
   * initiated in a magical group, −1 per month of dedicated work by all members. Never under 2.
   */
  linkTN({ traditions = 1, strictures = 0, priorInitiate = false, dedicatedMonths = 0 } = {}) {
    const tn = 12
      + 2 * Math.max(0, int(traditions) - 1)
      - Math.max(0, int(strictures))
      - (priorInitiate ? 2 : 0)
      - Math.max(0, int(dedicatedMonths));
    return Math.max(2, tn);
  },

  /** One die per member plus the ones bought this month. */
  linkDice(size, bought = 0) { return Math.max(0, int(size)) + Math.max(0, int(bought)); },
  diceCost(bought) { return MagicGroups.DIE_KARMA * Math.max(0, int(bought)); },
  linkMade(successes) { return int(successes) >= 1; },

  /**
   * Changing a linked group's strictures loses its link (p.62). Order and duplicates don't count.
   */
  strictureChangeBreaksLink(before, after) {
    if (!before?.linked) return false;
    const a = [...new Set(arr(before.strictures))].sort().join(), b = [...new Set(arr(after?.strictures))].sort().join();
    return a !== b;
  },

  /* ── Breaking a stricture (p.62) ──────────────────────────────────── */

  breaches(list, groupId) { return arr(list).filter(b => b?.groupId === groupId); },

  /** Magic Test TN: twice the grade sought. */
  breachTN(gradeSought) { return Math.max(2, 2 * Math.max(1, int(gradeSought))); },

  /** One success per violation (the book's example: three violations of two strictures need three). */
  breachNeeded(list, groupId) { return MagicGroups.breaches(list, groupId).length; },

  breachPassed(successes, needed) { return int(successes) >= Math.max(0, int(needed)); },

  /** The record with that group's tally wiped (a passed test). */
  wipe(list, groupId) { return arr(list).filter(b => b?.groupId !== groupId); },

  /**
   * Exclusive Membership (p.63): initiating in `groupId` while belonging to others. Each exclusive group you already
   * belong to is broken; the one initiated in is too, if it is exclusive and so are any of those.
   * @returns {string[]} ids of the groups whose stricture breaks
   */
  exclusiveBreaches(memberships, groupId) {
    const mine = arr(memberships);
    const target = mine.find(g => g.id === groupId);
    const others = mine.filter(g => g.id !== groupId && MagicGroups.has(g, 'membership'));
    const out = others.map(g => g.id);
    if (target && MagicGroups.has(target, 'membership') && others.length) out.push(target.id);
    return out;
  },

  /* ── The oath (pp.61, 63) ─────────────────────────────────────────── */

  /** Has this character ever taken the oath ORDEAL? Only the first counts, never repeated (p.61). */
  swornOrdeal(log) { return arr(log).some(l => l?.ordeal === 'oath'); },

  /** Sworn to THIS group: the GM's tick on the record, or an initiation with them that swore it. */
  swornTo(group, ref, log) {
    return !!MagicGroups.member(group, ref)?.oath
      || arr(log).some(l => l?.groupId === group?.id && (l?.oathSworn || l?.ordeal === 'oath'));
  },

  /** Does this initiation have to swear the group's oath (its first with an Oath group)? */
  oathDue(group, ref, log) { return MagicGroups.has(group, 'oath') && !MagicGroups.swornTo(group, ref, log); },

  /* ── Sacrifice (p.63) ─────────────────────────────────────────────── */

  sacrificeGroup(groups, ref) { return MagicGroups.memberOf(groups, ref).find(g => MagicGroups.has(g, 'sacrifice')) ?? null; },

  /** The award after Sacrifice, when the member gives the point up. */
  sacrificed(amount) { return Math.max(0, int(amount) - 1); },

  /** A new violation record. */
  breach(groupId, stricture, note = '') {
    return { id: Math.random().toString(36).slice(2, 10), groupId, stricture, note: String(note ?? '') };
  },
};

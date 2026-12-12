/**
 * Geasa · *Magic in the Shadows pp.31-34*. Pure — no Foundry.
 *
 * A geas lets a magician who LOSES a Magic point keep working as if they still had it (p.31, p.33):
 * the point is lost on the sheet (the base drops by one), the geas offsets it. The choice is made when the point
 * goes, one point at a time; declined, it can't be taken for that point later. At most **unaugmented Willpower**
 * geasa; at Magic 0 nothing helps. ⚠ A geas never adds Magic.
 *
 * **Breaking** (p.33): the character must keep ALL geasa to work as if the points were there. Break any one and the
 * offset goes away — Magic −1 per geas held — and every Magical Skill Test takes **+1 to the target number per geas
 * held**, until nothing is broken. Astral combat, assensing and the like are not Magical Skill Tests (p.33).
 * (Rikki Ratboy, p.33: two geasa, both broken: Magic 6 → 4, TNs +2.)
 *
 * Model: the sheet's Magic **base** is what is left after losses; while every geas is kept, effective Magic is base + one
 * per geas. Shedding one at initiation (p.58) raises the base by one and drops the geas — no new Magic;  an ordeal geas can never be removed (p.61).
 *
 * ⚠ Offered, never enforced: the sheet marks a geas broken only when the player ticks it.
 */
const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);

export const Geasa = {
  PAGE: 'MitS p.33',

  /** The standard geasa (MitS pp.32-33). `adeptOnly` / `shamanOnly` are the book's limits. */
  STANDARD: [
    { key: 'condition',  label: 'Condition',  hint: 'A personal state is needed to do magic (unwounded, lotus position, sober…). Broken when you are not in it.' },
    { key: 'domain',     label: 'Domain',     hint: 'Magic works only in a chosen domain (the city, the forest…). Broken elsewhere.' },
    { key: 'exclusive',  label: 'Exclusive',  hint: 'Adepts only: the power cannot be used alongside any other magical activity or power.', adeptOnly: true },
    { key: 'fasting',    label: 'Fasting',    hint: 'Anything but water breaks it for 24 hours.' },
    { key: 'gesture',    label: 'Gesture',    hint: 'Needs free, visible hand and arm movement. Broken if bound or paralysed.' },
    { key: 'incantation',label: 'Incantation',hint: 'Needs loud speech, chant or song. Broken if gagged or voiceless.' },
    { key: 'shamans',    label: "Shaman's",   hint: 'Only magic that gives a totem advantage. Full shamans only.', shamanOnly: true },
    { key: 'talisman',   label: 'Talisman',   hint: 'Needs a specific item held or worn. Broken without it.' },
    { key: 'time',       label: 'Time',       hint: 'Magic works only at a set time: day, night or one season.' },
    { key: 'other',      label: 'Other (GM-approved)', hint: 'Written out by hand; must cover all Magical Skills and not duplicate a limit already held (p.32).' },
  ],

  label(key) { return Geasa.STANDARD.find(g => g.key === key)?.label ?? 'Geas'; },

  /** The geasa as a clean list: only objects with a name or kind survive. */
  list(geasa) {
    return (Array.isArray(geasa) ? geasa : []).filter(g => g && typeof g === 'object');
  },

  /** How many geasa are held. */
  count(geasa) { return Geasa.list(geasa).length; },

  /** Is any one broken? */
  anyBroken(geasa) { return Geasa.list(geasa).some(g => !!g.broken); },

  /** Most geasa a character may hold: unaugmented Willpower (p.33). */
  max(willpowerBase) { return Math.max(0, int(willpowerBase)); },

  /** Can another be taken? A Magic of 0 (mundane) and a full roster both say no (p.33). */
  canTake(geasa, willpowerBase, magicBase) {
    return int(magicBase) > 0 && Geasa.count(geasa) < Geasa.max(willpowerBase);
  },

  /**
   * The Magic the geasa put back while ALL are kept: one per geas. Zero for the mundane (Magic 0 — "nothing helps",
   * p.33) and while any is broken.
   */
  magicBonus(geasa, magicBase) {
    if (int(magicBase) <= 0) return 0;
    return Geasa.anyBroken(geasa) ? 0 : Geasa.count(geasa);
  },

  /** Magic points lost to a break: the whole offset (−1 per geas) — what `magicBonus` would have given. */
  magicLostToBreak(geasa, magicBase) {
    if (int(magicBase) <= 0 || !Geasa.anyBroken(geasa)) return 0;
    return Geasa.count(geasa);
  },

  /** +1 to the target number of every Magical Skill Test per geas held, while any is broken (p.33). */
  skillTN(geasa) { return Geasa.anyBroken(geasa) ? Geasa.count(geasa) : 0; },

  /** Does a skill category take the geas penalty? Only Magical Skills (p.33). */
  appliesToCategory(category) {
    return String(category ?? '').trim().toLowerCase() === 'magical skills';
  },

  /** The line for a roll's breakdown, or '' when nothing is broken. */
  note(geasa) {
    const tn = Geasa.skillTN(geasa);
    return tn ? `Broken geas +${tn} (MitS p.33)` : '';
  },

  /** A new geas entry. */
  make(kind, note = '', source = 'loss') {
    const key = Geasa.STANDARD.some(g => g.key === kind) ? kind : 'other';
    const id = `g${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
    return { id, kind: key, note: String(note ?? ''), broken: false, source };
  },

  /** Take one on a lost point: the list with it added, or null when not allowed. */
  take(geasa, entry, willpowerBase, magicBase) {
    if (!Geasa.canTake(geasa, willpowerBase, magicBase)) return null;
    return [...Geasa.list(geasa), entry];
  },

  /**
   * Shed one at initiation (p.58). An ordeal geas (`source: 'ordeal'`) can never be removed (p.61).
   * Returns the new list, or null when the id is absent or the geas can't go.
   */
  shed(geasa, id) {
    const list = Geasa.list(geasa);
    const g = list.find(x => x.id === id);
    if (!g || g.source === 'ordeal') return null;
    return list.filter(x => x.id !== id);
  },
};

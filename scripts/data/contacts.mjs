/**
 * Contacts — SR3's Level 1-3 · *SR3 p.255-256* (core rulebook printed pages; the PDF page is two higher). Pure — no Foundry.
 *
 * **What the book says** (checked against the PDF 2026-12-17; paraphrased):
 *  - p.255, Contact Levels: contacts fall into three groups — standard contacts, buddies and good friends — and the
 *    level is the whole rating. Every player picks 2 free contacts at creation; none can be bought later. New
 *    contacts gained in play should be Level 1, only rarely Level 2, and **never Level 3**.
 *  - Level 1 (standard contact): the GM may make an Opposed **Intelligence (6)** Test for the contact to see if it
 *    recalls the runner when asked. A Level 1 contact that cannot remember truly cannot — it has no loyalty to lie
 *    on the runner's behalf. No bonus dice.
 *  - p.256, Level 2 (buddy): **+1 die** on Etiquette Tests made to get information from it; the GM may make an
 *    Opposed **Willpower (5)** Test for the contact to refuse to answer questions about the runner.
 *  - p.256, Level 3 (friend for life): **+2 dice**; the GM may make an Opposed **Willpower (6)** Test to refuse.
 *  - p.255, Appropriate Contact Restrictions: *what* a contact can find out comes from its archetype and the GM's
 *    judgement, not from a second number.
 *
 * ⚠ **The system used to store Loyalty and Connection (1-6)** — neither is an SR3 rating. The Level replaces both
 *   (maintainer's brief, TODO 269). An existing contact becomes Level = its Loyalty held to 1-3 (the mapping the
 *   Legwork dialog already offered, `levelFromLoyalty`); Connection is dropped because the book has no such number.
 *   The two old fields stay declared on the model only so the migration can read them; they are zeroed afterwards.
 * ⚠ **Warn, never refuse**: a new Level 3 contact, or more than 2 starting contacts, is a note — never a block.
 * ⚠ **Contact stats.** The legwork fee and the contact's ear-to-the-ground test need Charisma, Intelligence and
 *   Etiquette. A contact linked to an NPC or archetype reads them from there; a bare contact carries its own
 *   (0 = not set). `ContactStats.resolve` picks linked-first.
 */

export const PAGE = 'SR3 p.255-256';
export const FREE_CONTACTS = 2;

const int = v => Math.trunc(Number(v) || 0);

/** The three levels. `recall` is the opposed test for what the contact remembers (L1); `refuse` for what it holds back (L2-3). */
export const LEVELS = {
  1: { level: 1, name: 'Standard contact', extraDice: 0, recall: { attribute: 'Intelligence', tn: 6 }, refuse: null, page: 'SR3 p.255' },
  2: { level: 2, name: 'Buddy',            extraDice: 1, recall: null, refuse: { attribute: 'Willpower', tn: 5 }, page: 'SR3 p.256' },
  3: { level: 3, name: 'Friend for life',  extraDice: 2, recall: null, refuse: { attribute: 'Willpower', tn: 6 }, page: 'SR3 p.256' },
};

export const ContactLevels = {
  /** A level held to the book's 1-3. */
  clamp(level) {
    return Math.min(3, Math.max(1, int(level) || 1));
  },

  /** The row for a level (clamped). */
  of(level) {
    return LEVELS[ContactLevels.clamp(level)];
  },

  /** Extra Etiquette dice for information from this contact · p.256. */
  extraDice(level) {
    return ContactLevels.of(level).extraDice;
  },

  /** The opposed test the GM may roll for the contact, as `{ attribute, tn, purpose }`, or null. */
  opposedTest(level) {
    const row = ContactLevels.of(level);
    if (row.recall) return { ...row.recall, purpose: 'recall the runner' };
    if (row.refuse) return { ...row.refuse, purpose: 'refuse to answer about the runner' };
    return null;
  },

  /** A line for the sheet and the Legwork card. */
  summary(level) {
    const row = ContactLevels.of(level);
    const t = ContactLevels.opposedTest(level);
    const dice = row.extraDice ? `+${row.extraDice} Etiquette ${row.extraDice === 1 ? 'die' : 'dice'}` : 'no bonus dice';
    return `Level ${row.level} ${row.name} — ${dice}; the GM may roll Opposed ${t.attribute} (${t.tn}) for the contact to ${t.purpose} (${row.page})`;
  },

  /** The old Loyalty, as a level: held to 1-3 · the stopgap TODO 268 shipped, now the migration's rule. */
  fromLoyalty(loyalty) {
    return ContactLevels.clamp(loyalty);
  },

  /**
   * The migration's update for a contact item that still carries the old fields, or null.
   * Idempotent: it zeroes both old fields, so a second run finds nothing to do.
   */
  migrationDelta(item) {
    if (item?.type !== 'contact') return null;
    const sys = item.system ?? {};
    const loyalty = int(sys.loyalty);
    const connection = int(sys.connection);
    if (loyalty <= 0 && connection <= 0) return null;
    const delta = { 'system.loyalty': 0, 'system.connection': 0 };
    if (loyalty > 0) delta['system.level'] = ContactLevels.fromLoyalty(loyalty);
    return delta;
  },

  /** Warnings for the sheet — notes, never refusals. */
  warnings({ level, contactCount = 0, atCreation = false } = {}) {
    const out = [];
    if (int(level) === 3) out.push('A new contact should never start at Level 3 — it is earned in play (SR3 p.255).');
    if (atCreation && int(contactCount) > FREE_CONTACTS) out.push(`A character gets ${FREE_CONTACTS} free contacts at creation; more are earned in play (SR3 p.255).`);
    if (int(level) > 3 || int(level) < 1) out.push('SR3 contacts are Level 1-3 (SR3 p.255-256).');
    return out;
  },
};

export const ContactStats = {
  /**
   * The contact's Charisma, Intelligence and Etiquette: the linked actor's, else the contact's own (0 = not set → null).
   * @param {{cha?:number|null, int?:number|null, etiquette?:object|null}|null} linked from the NPC/archetype
   * @param {{charisma?:number, intelligence?:number, etiquette?:number}} own the contact item's own fields
   */
  resolve(linked, own = {}) {
    const pick = (l, o) => (l != null ? Number(l) : (int(o) > 0 ? int(o) : null));
    const ownEt = int(own.etiquette) > 0 ? { rating: int(own.etiquette), specialisations: [] } : null;
    return {
      cha: pick(linked?.cha, own.charisma),
      int: pick(linked?.int, own.intelligence),
      etiquette: linked?.etiquette ?? ownEt,
      source: linked && (linked.cha != null || linked.int != null || linked.etiquette) ? 'linked' : (own.charisma || own.intelligence || own.etiquette ? 'own' : 'none'),
    };
  },
};

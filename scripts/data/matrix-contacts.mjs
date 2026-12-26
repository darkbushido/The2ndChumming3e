/**
 * Matrix contacts — *Matrix pp.126-129* (TODO 441). Pure — no Foundry. Paraphrase only; PDF page = printed + 1.
 *
 *  - p.126: social tests in the Matrix ignore the physical-world modifiers (looks, race, demeanour); the gamemaster sets
 *    their own from reputation, cred, favours owed and bargains. Matrix contacts are dealt with through Etiquette (Matrix),
 *    otherwise by the normal contact rules.
 *  - pp.126-128: eight statted archetypes (in the contacts pack, `tools/data/matrix-contacts.mjs`).
 *  - pp.128-129: an underground archive or data haven can be bought as a contact (Level 2 for upkeep, 3 for the likes of
 *    the Nexus at the GM's call). Etiquette (Matrix) tests for searches through one are at −2; 2D6 more dice go on the Wrong
 *    Party Test; base time 2D6 hours, divided by the extra successes.
 *  - p.129: a pay or private database is a Level 1 contact and gives no Etiquette test: search it with Computer (🔎 Data search).
 *
 * **Readings chosen:** Shadowland's own −2 (SRComp p.66) is the same bonus, so it and the data haven tick count once. The
 * Wrong Party dice start at one per person (SRComp p.63) plus the 2D6; the GM can type over them. TN 6 unless the Companion
 * window gives another.
 */
export const PAGE = 'Matrix pp.126-129';
export const HAVEN = Object.freeze({ tn: -2, wrongPartyDice: 2, wrongPartyTN: 6, level: 2 });

/** The statted Matrix contacts, as the pack names them. */
export const MATRIX_ARCHETYPES = Object.freeze(['Decker', 'Deckmeister', 'Info Broker', 'Otaku', 'Researcher',
  'Security Sysop', 'Software Pirate', 'Telecommuting Wage Slave']);

const int = v => Math.trunc(Number(v) || 0);
const signed = n => (n > 0 ? `+${n}` : `${n}`);

export const MatrixContacts = {
  /** Whether a contact's archetype label is one of the Matrix book's — a pre-tick only, the GM can change it. */
  isMatrixArchetype(label) {
    const want = String(label ?? '').trim().toLowerCase();
    return MATRIX_ARCHETYPES.some(n => n.toLowerCase() === want);
  },

  /**
   * What the Matrix section of Legwork changes. `others` = other runners in on it; `base` = the Companion's Wrong Party
   * `{ dice, tn }` when it has one.
   * @returns {{tnMod:number, parts:{label:string, mod:number}[], wrongParty:{dice:number, tn:number}|null}}
   */
  plan({ haven = false, social = 0, shadowland = false, others = 0, base = null } = {}) {
    const parts = [];
    if (int(social)) parts.push({ label: 'Matrix social modifier (reputation, cred, favours, bargains; p.126)', mod: int(social) });
    // Shadowland already carries its −2 (the Companion's plan adds it): never twice.
    if (haven && !shadowland) parts.push({ label: 'underground archive or data haven contact (p.128)', mod: HAVEN.tn });
    return {
      tnMod: parts.reduce((n, p) => n + p.mod, 0),
      parts,
      wrongParty: haven ? {
        dice: (base?.dice ?? 1 + Math.max(0, int(others))) + HAVEN.wrongPartyDice,
        tn: base?.tn ?? HAVEN.wrongPartyTN,
      } : null,
    };
  },

  text(parts) {
    return (parts ?? []).map(p => `${signed(p.mod)} ${p.label}`).join(' · ');
  },
};

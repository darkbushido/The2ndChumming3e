/**
 * A shaman's totem modifiers on a spell test · *SR3 p.180 (learning), MitS p.47-48 (designing)* — TODO 401.
 * **Pure — no Foundry.** The system keeps a totem's advantages and disadvantages as the book's prose
 * (`SR3E.magicTotemData`), so this READS the sentences like "+2 dice for combat and manipulation spells" and
 * "-1 die for illusion spells" and answers for one spell category. It only suggests: the dialog's field is the GM's
 * and the player's to change, and anything it cannot read is listed rather than guessed.
 *
 * Left out on purpose: "resisting" tests (Drain and Spell Defense are not this test), and "for all spells cast during
 * combat" (nothing is cast in combat while studying). "(shaman's choice)" clauses are counted and flagged.
 */
const SUBTYPES = ['control', 'elemental', 'telekinetic', 'transformation'];
const CLAUSE = /([+\-−–])\s*(\d+)\s+dic?e\s+(?:for|to)\s+([a-z' ,()]+?)\s+spells?\b([^.;,]*)/gi;
const norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** The category words a clause names: "illusion and control manipulation" → ['illusion', 'control']. */
const words = text => {
  const w = norm(text.replace(/\([^)]*\)/g, ' ')).split(' ').filter(x => x && x !== 'and' && x !== 'or');
  const out = [];
  for (let i = 0; i < w.length; i++) {
    if (SUBTYPES.includes(w[i]) && w[i + 1] === 'manipulation') { out.push(w[i]); i++; }
    else out.push(w[i]);
  }
  return out;
};

export const TotemSpellDice = {
  /** Every readable spell clause of a totem entry: `{ dice, categories, choice, text }`. */
  clauses(entry) {
    const out = [];
    for (const field of [entry?.advantages, entry?.disadvantages]) {
      for (const m of String(field ?? '').matchAll(CLAUSE)) {
        const [, sign, n, cats, tail] = m;
        if (/resist/i.test(cats) || /during combat|in combat/i.test(tail) || /^all$/i.test(cats.trim()) && /combat/i.test(tail)) continue;
        out.push({ dice: (/[-−–]/.test(sign) ? -1 : 1) * Number(n), categories: words(cats), choice: /shaman'?s choice/i.test(cats + tail), text: m[0].trim() });
      }
    }
    return out;
  },

  /** Does a clause cover this spell category? Manipulation covers its four subtypes; 'all' covers everything. */
  covers(categories, spellCategory) {
    const c = norm(spellCategory);
    if (!c) return false;
    return categories.includes('all') || categories.includes(c) || (SUBTYPES.includes(c) && categories.includes('manipulation'));
  },

  /** `{ dice, parts, choice }`: the signed dice a totem entry gives a spell of this category. */
  forCategory(entry, spellCategory) {
    const parts = TotemSpellDice.clauses(entry).filter(c => TotemSpellDice.covers(c.categories, spellCategory));
    return { dice: parts.reduce((t, p) => t + p.dice, 0), parts, choice: parts.some(p => p.choice) };
  },
};

/**
 * Which programs are Attack utilities, and what they do · MDF pp.29-30. **Pure.**
 *
 * Only Attack utilities do damage. Browse, Decrypt, Exploit and the other Offensive programs lower target numbers, and Slow
 * lowers Initiative. An Attack utility is bought at a Damage Level and keeps it: Overload is Light (x2), Moderate (x3),
 * Severe, which is Serious (x4), or Deadly (x5). Four named ones deal Biofeedback to the user instead of the icon:
 * Nosebleed Light (x5), Blackout Moderate (x10), Killjoy Severe (x15), Black Hammer Deadly (x20). Power is the rating.
 *
 * Read from the program's name and multiplier — x5 is both Deadly Overload and Nosebleed, so the name decides that one.
 */

/** Biofeedback utilities, by name. */
const BIOFEEDBACK = { nosebleed: 'L', blackout: 'M', killjoy: 'S', 'black hammer': 'D' };

/** Multiplier → what an "Attack" item was bought as. x5 is Deadly Overload: Nosebleed is known by its name. */
const BY_MULTIPLIER = {
  2: ['L', false], 3: ['M', false], 4: ['S', false], 5: ['D', false],
  10: ['M', true], 15: ['S', true], 20: ['D', true],
};

const WORDS = { light: 'L', moderate: 'M', serious: 'S', severe: 'S', deadly: 'D' };

export const LEVEL_NAMES = { L: 'Light', M: 'Moderate', S: 'Serious', D: 'Deadly' };

export const AttackUtility = {
  /** The level assumed for an Attack item that states none, until the player picks one. */
  DEFAULT_LEVEL: 'L',

  /** `{ level, biofeedback, stated }` for an Attack utility, else null. `stated` false: the item names no level. */
  read(program) {
    const name = String(program?.name ?? '').trim().toLowerCase();
    const bio = Object.keys(BIOFEEDBACK).find(k => new RegExp(`\\b${k.replace(' ', '\\s*')}\\b`).test(name));
    if (bio) return { level: BIOFEEDBACK[bio], biofeedback: true, stated: true };
    if (!/\battack\b/.test(name)) return null;

    const biofeedback = /biofeedback/.test(name);
    const word = name.match(/\b(light|moderate|serious|severe|deadly)\b/);
    // "Attack (S)", "Attack-6M", "Attack 6M"
    const letter = name.match(/\(([lmsd])\)/) ?? name.match(/\d\s*([lmsd])\b/);
    const named = word ? WORDS[word[1]] : letter?.[1].toUpperCase();
    if (named) return { level: named, biofeedback, stated: true };

    const bought = BY_MULTIPLIER[Number(program?.system?.multiplier)];
    if (bought) return { level: bought[0], biofeedback: bought[1], stated: true };
    return { level: AttackUtility.DEFAULT_LEVEL, biofeedback, stated: false };
  },

  /** The program window's starting TN: 4 for an attack (cybercombat, MDF p.26), else a System Rating of 6. `utility` = `read()`. */
  baseTN(utility) { return utility ? 4 : 6; },

  /** A degraded program works at its current rating. */
  rating(system) {
    const current = Number(system?.currentRating) || 0;
    return current > 0 ? current : (Number(system?.rating) || 0);
  },

  /**
   * What an agent attacks with (MDF pp.36-37): it can always do (Rating)L Overload, a higher level is one of its own
   * utilities (at its Rating). `deck` = `best()` of the shared deck, which takes over only when it is at least as
   * good in rating and level, of the same kind, and better in one — anything else is left to the GM.
   */
  forAgent(rating, utilities, deck) {
    const r = Number(rating) || 1;
    const own = AttackUtility.best((utilities ?? []).map(u => ({ type: 'program', name: u.name, system: { multiplier: u.multiplier, rating: r } })))
      ?? { item: { name: 'Attack' }, rating: r, level: 'L', biofeedback: false, stated: true };
    if (!deck || deck.biofeedback !== own.biofeedback) return own;
    const gain = [deck.rating - own.rating, 'LMSD'.indexOf(deck.level) - 'LMSD'.indexOf(own.level)];
    return gain.every(g => g >= 0) && gain.some(g => g > 0) ? deck : own;
  },

  /**
   * The Attack utility to fight with: the highest rating; on a tie Overload before Biofeedback, then the higher level.
   * A program with no rating is not loaded with anything. null when there is none.
   */
  best(items) {
    const rank = u => [u.rating, u.biofeedback ? 0 : 1, 'LMSD'.indexOf(u.level)];
    let best = null;
    for (const item of items?.filter(i => i.type === 'program') ?? []) {
      const read = AttackUtility.read(item);
      const rating = AttackUtility.rating(item.system);
      if (!read || rating < 1) continue;
      const u = { item, rating, ...read };
      const a = rank(u), b = best && rank(best);
      if (!best || a[0] > b[0] || (a[0] === b[0] && (a[1] > b[1] || (a[1] === b[1] && a[2] > b[2])))) best = u;
    }
    return best;
  },

  /** The dialog row asking which level an unstated Attack utility was bought at. `id` is the select's id. */
  levelSelectHtml(id, programName) {
    const options = Object.entries(LEVEL_NAMES)
      .map(([k, v]) => `<option value="${k}"${k === AttackUtility.DEFAULT_LEVEL ? ' selected' : ''}>${v} (${k})</option>`).join('');
    return `<label style="display:block;margin-top:8px">Damage level of ${programName}:
        <select id="${id}" style="width:100%;margin-top:4px">${options}</select></label>
      <p style="margin:4px 0 0;font-size:11px;color:var(--sr-amber)">This item states no level. Attack utilities do damage at the level they were bought at (MDF pp.29-30), so choose it; Light is assumed. Naming the program, e.g. "Attack (Serious)", or setting its Multiplier (x2 to x5) stops the question.</p>`;
  },
};

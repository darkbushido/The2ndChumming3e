/**
 * Nature-spirit domains and the sunrise/sunset departure · SR3 pp.184, 186 (printed pages). TODO 371. Pure.
 *
 * A domain is the environment a nature spirit personifies. A shaman summons only inside it, is in ONE domain at a
 * time (choosing among overlapping ones), and holds one nature spirit per domain. Leaving cancels the remaining
 * services — a service already asked for is still carried out. All nature spirits vanish at sunrise and sunset.
 * ⚠ Warn, never refuse. Great form spirits (MitS p.107), which cross domains, are not modelled.
 */
import { NatureSpirits } from './nature-spirits.mjs';

/** The environments the book spells out (p.184); the others are their own names. */
const HINTS = {
  Air: 'open air',
  Forest: 'wooded areas, parks included',
  Home: 'an occupied building',
  Urban: 'city streets, squares and plazas',
  River: 'on the river',
  Sea: 'on the ocean',
};

export const SpiritDomains = {
  /** `[{ domain, typeKey, label, hint }]`, one per nature spirit type. */
  list() {
    return Object.entries(NatureSpirits.TYPES)
      .map(([typeKey, t]) => ({ domain: t.domain, typeKey, label: t.label, hint: HINTS[t.domain] ?? '' }));
  },

  /** The home domain of a spirit type key, or null for anything that is not a nature spirit. */
  domainOf(typeKey) {
    return NatureSpirits.TYPES[typeKey]?.domain ?? null;
  },

  typeFor(domain) {
    return SpiritDomains.list().find(d => d.domain === domain)?.typeKey ?? null;
  },

  /**
   * What to warn about before a summoning.
   * @param {object} o  `category` and `typeKey` of the spirit wanted, the shaman's `currentDomain` ('' = not set),
   *                    `held` = `[{ typeKey, services }]` the conjurer already has, `projecting`.
   */
  summonWarnings({ category = '', typeKey = '', currentDomain = '', held = [], projecting = false } = {}) {
    const out = [];
    if (projecting) out.push('Conjuring is an Exclusive Action — not possible while astrally projecting (SR3 p.172).');
    if (category !== 'nature') return out;
    const domain = SpiritDomains.domainOf(typeKey);
    if (currentDomain && domain !== currentDomain) {
      out.push(`This spirit's domain is ${domain}; you are in ${currentDomain}. A shaman cannot summon outside the spirit's domain (SR3 p.184).`);
    }
    if (held.some(s => SpiritDomains.domainOf(s.typeKey) === domain && (s.services ?? 0) > 0)) {
      out.push(`You already have a nature spirit of the ${domain} domain — one per domain (SR3 p.184).`);
    }
    return out;
  },

  /** The conjurer's nature spirits whose services lapse when the domain changes `from` → `to`. */
  stranded(held = [], from = '', to = '') {
    if (from === to) return [];
    return held.filter(s => {
      const d = SpiritDomains.domainOf(s.typeKey);
      return d && d !== to && (s.services ?? 0) > 0;
    });
  },

  /** Does this spirit vanish at sunrise and sunset? Nature spirits only (p.186). */
  vanishesAtSunrise(category) {
    return category === 'nature';
  },
};

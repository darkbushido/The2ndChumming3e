/**
 * Nature-spirit domains and the sunrise/sunset departure · SR3 pp.184, 186 (printed pages). TODO 371. Pure.
 *
 * A domain is the environment a nature spirit personifies. A shaman summons only inside it, is in ONE domain at a
 * time (choosing among overlapping ones), and holds one nature spirit per domain. Leaving cancels the remaining
 * services — a service already asked for is still carried out. All nature spirits vanish at sunrise and sunset.
 * Spirits of the elements (MitS p.105) are nature spirits with natural-element domains: line of sight is enough to summon,
 * which puts the summoner in that domain; summoning any other spirit leaves it. One domain at a time.
 * ⚠ Warn, never refuse. Great form spirits (MitS p.107), which cross domains, are not modelled.
 */
import { NatureSpirits } from './nature-spirits.mjs';
import { ElementSpirits } from './element-spirits.mjs';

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
  /** `[{ domain, typeKey, label, hint }]`, one per nature spirit and spirit of the elements type. */
  list() {
    return [...Object.entries(NatureSpirits.TYPES), ...Object.entries(ElementSpirits.TYPES)]
      .map(([typeKey, t]) => ({ domain: t.domain, typeKey, label: t.label, hint: HINTS[t.domain] ?? t.hint ?? '' }));
  },

  /** The home domain of a spirit type key, or null for anything that has none. */
  domainOf(typeKey) {
    return NatureSpirits.TYPES[typeKey]?.domain ?? ElementSpirits.TYPES[typeKey]?.domain ?? null;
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
    const domain = SpiritDomains.domainOf(typeKey);
    const owed = held.filter(s => (s.services ?? 0) > 0);
    // Summoning any other spirit leaves the domain of a spirit of the elements (MitS p.105).
    for (const s of owed.filter(s => ElementSpirits.is(s.typeKey) && SpiritDomains.domainOf(s.typeKey) !== domain)) {
      out.push(`Summoning this takes you out of the ${SpiritDomains.domainOf(s.typeKey)} domain of your ${ElementSpirits.TYPES[s.typeKey].label}: leaving a domain cancels its remaining services (MitS p.105, SR3 p.184).`);
    }
    if (category === 'element') {
      if (owed.some(s => s.typeKey === typeKey)) out.push(`You already have a spirit of the elements of the ${domain} domain — one per domain (MitS p.105).`);
      const nature = owed.filter(s => NatureSpirits.TYPES[s.typeKey]);
      if (nature.length) out.push(`Summoning it puts you in the ${domain} domain, out of your ${nature.map(s => NatureSpirits.TYPES[s.typeKey].label).join(', ')}'s: their remaining services lapse (MitS p.105, SR3 p.184).`);
      return out;
    }
    if (category !== 'nature') return out;
    if (currentDomain && domain !== currentDomain) {
      out.push(`This spirit's domain is ${domain}; you are in ${currentDomain}. A shaman cannot summon outside the spirit's domain (SR3 p.184).`);
    }
    if (owed.some(s => SpiritDomains.domainOf(s.typeKey) === domain)) {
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

  /** Does this spirit vanish at sunrise and sunset? Nature spirits (SR3 p.186), spirits of the elements among them (MitS p.105). */
  vanishesAtSunrise(category) {
    return category === 'nature' || category === ElementSpirits.CATEGORY;
  },
};

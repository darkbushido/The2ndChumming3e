/**
 * Owned copies of the core-rulebook sample characters (`sr3e-sr3-archetypes`) — TODO 329, 330, 346. Pure: no Foundry globals.
 *
 * The pack now ships each decker's deck EQUIPPED (SR3 p.207 / MDF p.11 — the Hacking Pool reads from it) and the record
 * sheet's (E)/(F) spells with a real Exclusive/Fetish limit (SR3 p.67, pp.180-181). An imported sample is its own document,
 * so the 0.10.0 migration fills the same blanks there. FILLS ONLY: a deck is equipped only while none is, and a limit is set
 * only while blank; matched by the sample's own name AND the item's shipped name, so a GM's renamed copy is left alone.
 */

/** Sample name → its deck's shipped name. */
export const SAMPLE_DECKS = {
  'Combat Decker': 'CMT Avatar',
  'The Tech-Wiz': 'Novatech Hyperdeck-6',
};

/** Sample name → its control rig's shipped name: the rig ships ACTIVE (TODO 346, SR3 p.44 — rigged Reaction, Control Pool). */
export const SAMPLE_VCRS = {
  'Drone Rigger':   'Vehicle Control Rig',
  'Vehicle Rigger': 'Vehicle Control Rig',
};

/** Sample name → { spell name as shipped: [limit field, side] }. The book does not say the side; 'drain' shows at the table. */
export const SAMPLE_SPELL_LIMITS = {
  'Combat Mage':   { 'Manaball (F5)': 'limitExclusive', 'Powerball (F5)': 'limitExclusive' },
  'Street Shaman': { 'Analyze Device (F4)': 'limitFetish' },
  'Tribal Shaman': { 'Heal (F5)': 'limitFetish' },
};
export const LIMIT_SIDE = 'drain';

export const ArchetypeFixes = {
  /** `actor` is { name, type, system, items: iterable of { id|_id, name, type } }. Returns an update delta or null. */
  fixActor(actor) {
    if (actor?.type !== 'character' && actor?.type !== 'npc') return null;
    const items = [...(actor.items ?? [])];
    const only = (type, name) => { const m = items.filter(i => i.type === type && i.name === name); return m.length === 1 ? (m[0].id ?? m[0]._id) : null; };
    const delta = {};
    const deckName = SAMPLE_DECKS[actor.name];
    if (deckName && !(actor.system?.equippedCyberdeck ?? '')) {
      const id = only('cyberdeck', deckName);
      if (id) delta['system.equippedCyberdeck'] = id;
    }
    const vcrName = SAMPLE_VCRS[actor.name];
    if (vcrName && !(actor.system?.activeVCRItemId ?? '')) {
      const id = only('cyberware', vcrName);
      if (id) delta['system.activeVCRItemId'] = id;
    }
    return Object.keys(delta).length ? delta : null;
  },

  /** `item` is a spell with `parent` = its actor. Returns an update delta or null. */
  fixItem(item) {
    if (item?.type !== 'spell') return null;
    const field = SAMPLE_SPELL_LIMITS[item.parent?.name]?.[item.name];
    if (!field || (item.system?.[field] ?? '')) return null;
    return { [`system.${field}`]: LIMIT_SIDE };
  },
};

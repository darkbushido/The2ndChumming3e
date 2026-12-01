/**
 * 💻 Deck designer and programming calculator — Matrix Defragged · TODO 322 (deck) · TODO 323 (programs). Pure — no Foundry.
 *
 * The maintainer's rulings (2026-11-24): Defragged first (Orthodox later); the deck designer is a CONFIGURATOR — MDF has no
 * build-from-parts rules, a deck is priced from its parts (MDF p.33) within the p.13 limits; warn, never refuse. The
 * calculator does utilities and agents; MDF gives a test only for agents (p.37), so a utility borrows the core of the Matrix
 * sourcebook's Programming Test (Matrix pp.78-79: TN = rating, time = Mp in days ÷ successes, the plan / memory / mainframe
 * modifiers) — flagged as borrowed wherever it shows.
 *
 *   MDF p.13  Response ≤ ⌊MPCP/3⌋ (min 1) · Firewall ≤ ⌊MPCP/2⌋ · slots = MPCP · memory MPCP×500 Mp, up to twice that ·
 *             personas MPCP×3 · transfer MPCP×10 Mp/turn · Flux 1 · Response: +2 Reaction, +1d6 Matrix Initiative per level
 *   MDF p.33  size = Rating² × Multiplier · MPCP ×8 at Mp×300¥ (SI 1) · Firewall ×8 at Mp×200¥ (SI 1.5) · Response
 *             L1 12,000¥ 6/48 h SI 1 · L2 60,000¥ 8/48 h SI 1.25 · L3 300,000¥ 12/48 h SI 1.5 · program costs by rating
 *   MDF p.37  agents: Programming vs TN = rating, 30 days ÷ successes; multiplier 1 + add-ons
 */

export const BOOK = 'matrix-defragged.33';

export const RESPONSE_LEVELS = [
  null,
  { cost: 12000,  availability: '6/48 hours',  streetIndex: 1 },
  { cost: 60000,  availability: '8/48 hours',  streetIndex: 1.25 },
  { cost: 300000, availability: '12/48 hours', streetIndex: 1.5 },
];

/** MDF p.33 PROGRAM COSTS / AVAILABILITY, by rating band. */
export const PROGRAM_PRICES = [
  { max: 3,        perMp: 100,  availability: '2/7 days',   streetIndex: 1 },
  { max: 6,        perMp: 200,  availability: '4/7 days',   streetIndex: 1.5 },
  { max: 9,        perMp: 500,  availability: '8/14 days',  streetIndex: 2 },
  { max: Infinity, perMp: 1000, availability: '16/30 days', streetIndex: 3 },
];

/** MDF p.33 AVAILABLE UTILITIES — the multipliers. */
export const UTILITIES = [
  ['Passcode', 1], ['Analyze', 3], ['Armor', 3],
  ['Attack L (Overload)', 2], ['Attack M (Overload)', 3], ['Attack S (Overload)', 4], ['Attack D (Overload)', 5],
  ['Nosebleed: L (Biofeedback)', 5], ['Blackout: M (Biofeedback)', 10], ['Killjoy: S (Biofeedback)', 15],
  ['Black Hammer: D (Biofeedback)', 20],
  ['Baby Monitor', 3], ['Biofeedback Filtering', 3], ['Browse', 1], ['Decrypt', 4], ['Encrypt', 3], ['Evasion', 4],
  ['Exploit', 5], ['Jackpot', 5], ['Jamboree', 1], ['Kill Switch', 5], ['Lock-On', 6], ['Medic', 4], ['Mirrors', 4],
  ['Read/Write', 2], ['Redirect', 5], ['Saboteur', 4], ['Shield', 3], ['Signal Booster', 1], ['Sleaze', 4], ['Slow', 4],
  ['Smoke Screen', 4], ['Snoop', 3], ['Suppression', 5], ['Dewormer', 3], ['Nexus', 4], ['Shadownet', 5],
].map(([name, multiplier]) => ({ name, multiplier }));

/** MDF p.37 — every skillsoft add-on is +1; a utility add-on adds its own multiplier. */
export const AGENT_SKILLS = ['Biotech', 'Build/Repair', 'Electronics', 'Etiquette', 'Gunnery', 'Hacking', 'Instruction',
  'Knowledge', 'Language', 'Negotiation', 'Pilot'];

/** Matrix pp.78-79 (borrowed for utilities): the Programming Modifiers. */
export const MAINFRAME_MOD = { none: 0, blue: -1, green: -2, orange: -3, red: -4 };

const int = (v, d = 0) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? n : d; };

export class DeckDesign {
  /** Rating² × Multiplier (MDF p.33). */
  static size(rating, multiplier) { const r = Math.max(0, int(rating)); return r * r * Math.max(0, int(multiplier)); }

  static maxFirewall(mpcp) { return Math.floor(int(mpcp) / 2); }
  static maxResponse(mpcp) { return Math.max(1, Math.floor(int(mpcp) / 3)); }
  static baseMemory(mpcp) { return int(mpcp) * 500; }

  /** Price and figures of a design `{ mpcp, firewall, response, memory, extraMemoryCost }`. Warnings, never refusals. */
  static evaluate(d = {}) {
    const mpcp = Math.max(1, int(d.mpcp, 1));
    const firewall = Math.max(0, int(d.firewall));
    const response = Math.max(0, int(d.response));
    const base = DeckDesign.baseMemory(mpcp);
    const memory = Math.max(0, int(d.memory, base) || base);
    const warnings = [];
    if (firewall > DeckDesign.maxFirewall(mpcp)) warnings.push(`Firewall ${firewall} is over ⌊MPCP ÷ 2⌋ = ${DeckDesign.maxFirewall(mpcp)} (MDF p.13).`);
    if (response > DeckDesign.maxResponse(mpcp)) warnings.push(`Response ${response} is over ⌊MPCP ÷ 3⌋ (min 1) = ${DeckDesign.maxResponse(mpcp)} (MDF p.13).`);
    if (response > 3) warnings.push(`MDF p.33 prices Response only to Level 3 — Level ${response} is priced as Level 3; the GM sets it.`);
    if (memory > base * 2) warnings.push(`Memory ${memory} Mp is over twice the base ${base} Mp (MDF p.13).`);
    if (memory < base) warnings.push(`Memory ${memory} Mp is under the base ${base} Mp (MPCP × 500, MDF p.13).`);

    const mpcpMp = DeckDesign.size(mpcp, 8);
    const firewallMp = DeckDesign.size(firewall, 8);
    const resp = response ? RESPONSE_LEVELS[Math.min(response, 3)] : null;
    const extraMemoryCost = memory > base ? Math.max(0, int(d.extraMemoryCost)) : 0;
    if (memory > base) warnings.push('The book gives no price for memory above the base — the GM types it (default 0¥).');
    const parts = [
      { part: `MPCP ${mpcp}`, mp: mpcpMp, cost: mpcpMp * 300 },
      { part: `Firewall ${firewall}`, mp: firewallMp, cost: firewallMp * 200 },
      { part: `Response ${response}`, mp: 0, cost: resp?.cost ?? 0 },
      { part: `Extra memory ${Math.max(0, memory - base)} Mp`, mp: 0, cost: extraMemoryCost },
    ];
    return {
      mpcp, firewall, response, memory,
      cost: parts.reduce((s, p) => s + p.cost, 0),
      parts,
      availability: resp?.availability ?? '',
      streetIndex: Math.max(1, firewall ? 1.5 : 1, resp?.streetIndex ?? 1),
      utilitySlots: mpcp, personaStorage: mpcp * 3, dataTransferRate: mpcp * 10,
      reactionBonus: response * 2, initiativeDice: response,
      warnings,
    };
  }

  /** The cyberdeck item's `system` for an evaluated design — the pack's shape (`sr3e-mdf-cyberdecks`). */
  static itemSystem(e) {
    return {
      bookPage: BOOK, cost: e.cost, streetIndex: e.streetIndex, availability: e.availability, legalityCode: '4P-S',
      attributes: {
        mpcp: { value: e.mpcp, base: e.mpcp, multiplier: 8, costPerMp: 300 },
        firewall: { value: e.firewall, base: e.firewall, multiplier: 8, costPerMp: 200 },
        response: { value: e.response, base: e.response, maxLevel: DeckDesign.maxResponse(e.mpcp),
          initiativeDice: e.initiativeDice, reactionBonus: e.reactionBonus },
        memory: { total: e.memory, used: 0, unit: 'Mp' },
        utilitySlots: { total: e.utilitySlots, available: e.utilitySlots },
        dataTransferRate: { value: e.dataTransferRate, unit: 'Mp per Combat Turn' },
        fluxRating: { value: 1, wireless: false },
      },
      derivedStats: { personaStorage: e.personaStorage },
    };
  }
}

export class ProgramDesign {
  static price(rating, sizeMp) {
    const band = PROGRAM_PRICES.find(b => int(rating) <= b.max);
    return { cost: int(sizeMp) * band.perMp, availability: band.availability, streetIndex: band.streetIndex };
  }

  /** Final Multiplier of an agent (MDF p.37): 1 + 1 per skillsoft + each utility add-on's multiplier. */
  static agentMultiplier({ skills = [], utilities = [] } = {}) {
    return 1 + skills.length + utilities.reduce((s, u) => s + Math.max(0, int(u.multiplier)), 0);
  }

  /**
   * Everything the calculator shows, for `{ kind: 'utility'|'agent', rating, multiplier, skills, utilities,
   * planSuccesses, noPlan, doubleMemory, mainframe, skill, deckMpcp }`.
   */
  static evaluate(p = {}) {
    const kind = p.kind === 'agent' ? 'agent' : 'utility';
    const rating = Math.max(1, int(p.rating, 1));
    const multiplier = kind === 'agent' ? ProgramDesign.agentMultiplier(p) : Math.max(1, int(p.multiplier, 1));
    const sizeMp = DeckDesign.size(rating, multiplier);
    const warnings = [];
    let tn = rating;
    const mods = [];
    if (kind === 'utility') {
      const plan = Math.max(0, int(p.planSuccesses));
      if (p.noPlan) mods.push({ label: 'No program plan (Matrix p.79)', mod: 2 });
      else if (plan) mods.push({ label: `Plan successes ×${plan} (Matrix p.78)`, mod: -plan });
      if (p.doubleMemory) mods.push({ label: 'Double the required memory (Matrix p.79)', mod: -2 });
      const mf = MAINFRAME_MOD[p.mainframe] ?? 0;
      if (mf) mods.push({ label: `Mainframe — ${p.mainframe} host (Matrix p.79)`, mod: mf });
      tn += mods.reduce((s, m) => s + m.mod, 0);
    }
    tn = Math.max(2, tn);
    const baseDays = kind === 'agent' ? 30 : sizeMp;
    const skill = p.skill == null ? null : int(p.skill);
    if (skill != null && rating > skill) warnings.push(`Rating ${rating} is over the programmer's Programming ${skill}.`);
    if (p.deckMpcp != null && rating > int(p.deckMpcp)) warnings.push(`Rating ${rating} is over the deck's MPCP ${int(p.deckMpcp)} — it cannot run on that deck (MDF p.13).`);
    if (kind === 'utility') warnings.push('MDF gives no utility programming test — TN and time borrowed from the Matrix sourcebook, pp.78-79.');
    return { kind, rating, multiplier, sizeMp, tn, mods, baseDays, ...ProgramDesign.price(rating, sizeMp), warnings };
  }

  /** Days the job takes for `successes`: base ÷ successes, rounded up; null with no success. */
  static days(baseDays, successes) {
    const s = int(successes);
    return s >= 1 ? Math.ceil(int(baseDays) / s) : null;
  }
}

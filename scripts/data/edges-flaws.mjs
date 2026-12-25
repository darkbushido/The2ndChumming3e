/**
 * Edges and Flaws — the rules · TODO 432 · SRComp pp.15-31. Pure — no Foundry.
 *
 * ⚠ Warn, never refuse; offer, never apply. Everything here REPORTS: the balance, the limits, the conflicts, what a Flaw
 * costs to buy off. The GM is trusted, every value on the item stays editable, and nothing blocks a character from taking
 * an Edge the book would not allow.
 *
 * The data lives in `edges-flaws-catalog.mjs` (every entry, with its page and what the system does with it). An item on a
 * character is `{ name, system: { key, points, origin, active, target, severity, condition, ... } }`; the mechanics are
 * looked up by `system.key` in the catalogue, never copied onto the item, so a rule fix reaches existing characters.
 *
 * Every function is a static on `EdgesFlaws`, so a mutant can replace it.
 */
import { CATALOG, BY_KEY, CATEGORIES, OTHER_BOOK_RULES } from './edges-flaws-catalog.mjs';

const int = v => Math.trunc(Number(v) || 0);
const norm = s => String(s ?? '').trim().toLowerCase();

/** SRComp p.16: a character may take at most five Edges and five Flaws at creation (ten in all). */
export const MAX_EDGES = 5;
export const MAX_FLAWS = 5;
/** SRComp p.16: with Build Points, no more than 6 may be gained or spent on Edges and Flaws. */
export const MAX_BUILD_POINTS = 6;
/** SRComp p.16: no Edge worth more than 6 points, no Flaw worth less than -6 (design-your-own guidance). */
export const DESIGN_MAX = 6;
/** SRComp p.16: Good Karma to eliminate a Flaw = 10 x its point value. */
export const BUY_OFF_PER_POINT = 10;
/** The four "educational" Edges and Flaws (SRComp p.16) — only one of them, per character, makes sense. */
export const EDUCATION = Object.freeze(['college-education', 'technical-school-education', 'illiterate', 'uneducated']);

export const ALLERGY = Object.freeze({
  condition: { uncommon: -1, common: -2 },
  severity:  { mild: -1, moderate: -2, severe: -3 },
});
/** Phobia uses the same two steps (SRComp p.23-24). */
export const PHOBIA = ALLERGY;

const COMPUTER_SKILLS = /computer|electronics|hacking|programming|cybercombat|decking|matrix/i;
const PHYSICAL_ATTRS = ['body', 'quickness', 'strength'];

export const EdgesFlaws = {
  CATALOG, BY_KEY, CATEGORIES, OTHER_BOOK_RULES, EDUCATION,
  MAX_EDGES, MAX_FLAWS, MAX_BUILD_POINTS, DESIGN_MAX, BUY_OFF_PER_POINT,

  entry: key => BY_KEY[key] ?? null,

  /** 'edge' for a positive value, 'flaw' for a negative one, '' for zero (a note). */
  kindOf: points => { const p = int(points); return p > 0 ? 'edge' : p < 0 ? 'flaw' : ''; },

  /** A condition + severity pair → the Allergy or Phobia value, e.g. Uncommon Moderate = -3 (SRComp p.18, p.23). */
  conditionValue(condition, severity) {
    const c = ALLERGY.condition[norm(condition)], s = ALLERGY.severity[norm(severity)];
    return c === undefined || s === undefined ? null : c + s;
  },

  /**
   * What the book prices an entry at for this character: a magically active character pays less for Blind, Bio-Rejection and
   * Sensitive System; a rigger or decker pays differently for Night Vision, Night Blindness and Simsense Vertigo.
   * `facts`: `{ awakened, rigger, decker }`. Returns the entry's own first option when nothing applies.
   */
  priceFor(entry, facts = {}) {
    if (!entry) return 0;
    if (facts.awakened && entry.magicalPrice !== undefined) return entry.magicalPrice;
    if ((facts.rigger || facts.decker) && entry.riggerPrice !== undefined) return entry.riggerPrice;
    return entry.options[0];
  },

  /**
   * Item-likes → rows the rules read. Only `edgeflaw` items; the entry is looked up by `system.key` (custom ones have none).
   * `origin`: 'creation' (counts toward the balance and the limits) or 'play' (gained or bought later — it does not).
   */
  rows(items) {
    const out = [];
    for (const it of items ?? []) {
      if (it?.type !== 'edgeflaw') continue;
      const s = it.system ?? {};
      const entry = BY_KEY[s.key] ?? null;
      const points = int(s.points);
      out.push({
        id: it.id ?? it._id ?? null, name: it.name ?? entry?.name ?? '?', key: String(s.key ?? ''), entry,
        points, kind: EdgesFlaws.kindOf(points), category: s.category || entry?.category || 'misc',
        origin: s.origin === 'play' ? 'play' : 'creation', active: s.active === true,
        target: String(s.target ?? ''), severity: norm(s.severity), condition: norm(s.condition),
        approved: s.gmApproved === true, level: Math.max(0, int(s.level)),
      });
    }
    return out;
  },

  // ---- Item data ------------------------------------------------------------------------------------------------------
  /** "comp.17" — the printed page in the `BookPage` form every shipped document carries. */
  bookPageOf: entry => `${entry.book}.${entry.page}`,

  /** A paragraph of HTML for the item's description: what it does, in short, and what the system does with it. */
  descriptionHtml(entry) {
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const cite = `${entry.book === 'cc' ? 'CC' : 'SRComp'} p.${entry.page}`;
    const how = entry.wired === 'wired'
      ? `The system applies it where it has the hook${entry.also ? ` (${esc(entry.also)})` : ''}; every value is still editable.`
      : `Sheet only: ${esc(entry.why)}.`;
    return `<p>${esc(entry.summary)} <em>· ${cite}</em></p>\n<p><strong>In this system.</strong> ${how}</p>`;
  },

  /**
   * The data of a new Edge/Flaw item from a catalogue entry — what the compendium holds and what "add" creates.
   * `opts`: `{ points, origin, gainedFor, target, severity, condition, gmApproved, facts }`.
   */
  itemData(entry, opts = {}) {
    const facts = opts.facts ?? {};
    const points = opts.points ?? EdgesFlaws.priceFor(entry, facts);
    return {
      name: entry.name,
      type: 'edgeflaw',
      img: 'icons/svg/aura.svg',
      system: {
        bookPage: EdgesFlaws.bookPageOf(entry), key: entry.key, category: entry.category, points, options: [...entry.options],
        origin: opts.origin === 'play' ? 'play' : 'creation', active: false, target: opts.target ?? '',
        condition: opts.condition ?? '', severity: opts.severity ?? '', gmApproved: !!opts.gmApproved, gainedFor: opts.gainedFor ?? '',
        description: EdgesFlaws.descriptionHtml(entry),
      },
    };
  },

  // ---- Character creation: the balance · p.16 ------------------------------------------------------------------------
  /**
   * The balance of a character's creation Edges and Flaws.
   * `mode`: 'priority' (the standard system: Edges and Flaws sum to zero, at most five of each) or 'build' (Build Points: the net
   * is the Build Points spent, negative = gained; no more than 6 either way, p.16).
   * @returns {{edges:number, flaws:number, net:number, edgeCount:number, flawCount:number, buildPoints:number, mode:string, warnings:string[]}}
   */
  balance(rows, { mode = 'priority' } = {}) {
    const creation = (rows ?? []).filter(r => r.origin !== 'play');
    const edgeRows = creation.filter(r => r.points > 0), flawRows = creation.filter(r => r.points < 0);
    const edges = edgeRows.reduce((n, r) => n + r.points, 0);
    const flaws = flawRows.reduce((n, r) => n + r.points, 0);
    const net = edges + flaws;
    const m = mode === 'build' ? 'build' : 'priority';
    const warnings = [];
    if (m === 'priority') {
      if (net !== 0) warnings.push(`Edges (+${edges}) and Flaws (${flaws}) should add up to zero with the standard priority system; they are ${net > 0 ? '+' : ''}${net} (SRComp p.16).`);
    } else if (Math.abs(net) > MAX_BUILD_POINTS) {
      warnings.push(`${Math.abs(net)} Build Points ${net > 0 ? 'spent on Edges' : 'gained from Flaws'}: the book recommends no more than ${MAX_BUILD_POINTS} either way (SRComp p.16).`);
    }
    if (edgeRows.length > MAX_EDGES) warnings.push(`${edgeRows.length} Edges at creation: at most ${MAX_EDGES} Edges (and ${MAX_FLAWS} Flaws, ten in all) are allowed (SRComp p.16).`);
    if (flawRows.length > MAX_FLAWS) warnings.push(`${flawRows.length} Flaws at creation: at most ${MAX_FLAWS} Flaws (and ${MAX_EDGES} Edges, ten in all) are allowed (SRComp p.16).`);
    return { edges, flaws, net, edgeCount: edgeRows.length, flawCount: flawRows.length, buildPoints: -net, mode: m, warnings };
  },

  /**
   * Everything that is odd about a set of Edges and Flaws, in words — conflicts, restrictions, values off the book's menu, design
   * limits, duplicates. Never refuses. `facts`: `{ awakened, rigger, decker, metatype }`.
   */
  checks(rows, facts = {}) {
    const out = [];
    const list = rows ?? [];
    const keys = new Map();
    for (const r of list) if (r.key) keys.set(r.key, (keys.get(r.key) ?? 0) + 1);
    const seenPair = new Set();
    for (const r of list) {
      const e = r.entry;
      if (!e) continue;
      if (!e.options.includes(r.points) && !e.variable) {
        out.push(`${r.name} is ${r.points > 0 ? '+' : ''}${r.points}; the book allows ${e.options.map(o => (o > 0 ? '+' : '') + o).join(', ')} (SRComp p.${e.page}).`);
      } else if (r.points === 0) out.push(`${r.name} has no point value.`);
      if (Math.abs(r.points) > DESIGN_MAX) out.push(`${r.name} is ${r.points > 0 ? '+' : ''}${r.points}: no Edge should be worth more than ${DESIGN_MAX} points, no Flaw less than -${DESIGN_MAX} (SRComp p.16).`);
      const bookEdge = e.options.every(o => o > 0), bookFlaw = e.options.every(o => o < 0);
      if ((bookEdge && r.points < 0) || (bookFlaw && r.points > 0)) out.push(`${r.name} is ${bookEdge ? 'an Edge' : 'a Flaw'} in the book but is entered as ${bookEdge ? 'a Flaw' : 'an Edge'}.`);
      for (const c of e.conflicts ?? []) {
        if (!keys.has(c)) continue;
        const pair = [r.key, c].sort().join('|');
        if (seenPair.has(pair)) continue;
        seenPair.add(pair);
        out.push(`${r.name} cannot be combined with ${BY_KEY[c]?.name ?? c} (SRComp p.16).`);
      }
      if (e.awakened && !facts.awakened) out.push(`${r.name} is for Awakened characters only (SRComp p.${e.page}).`);
      if (e.notAwakened && facts.awakened) out.push(`${r.name} is for characters who are not magically active (SRComp p.${e.page}).`);
      if (e.deckerOnly && !facts.decker) out.push(`${r.name} is for characters who can deck (SRComp p.${e.page}).`);
      if (e.riggerOnly && !(facts.rigger || facts.decker)) out.push(`${r.name} is for riggers and deckers (SRComp p.${e.page}).`);
      if (e.humanOnly && facts.metatype && norm(facts.metatype) !== 'human') out.push(`${r.name} is for humans only (SRComp p.${e.page}).`);
      if (e.metahumanOnly && ['human', 'troll', ''].includes(norm(facts.metatype ?? ''))) out.push(`${r.name} is for elves, dwarfs and orks only (SRComp p.${e.page}).`);
      if (e.target && !r.target && e.target !== 'attribute') out.push(`${r.name}: name the ${e.target === 'skill' ? 'skill' : 'subject'} it applies to.`);
      if (e.target === 'attribute' && !r.target) out.push(`${r.name}: name the Attribute it applies to.`);
    }
    for (const [k, n] of keys) if (n > 1 && !['aptitude', 'incompetence', 'allergy', 'phobia', 'water-sprite', 'extra-contact', 'extra-enemy', 'hunted', 'exceptional-attribute', 'day-job', 'compulsive'].includes(k)) out.push(`${BY_KEY[k]?.name ?? k} is taken ${n} times.`);
    const edu = list.filter(r => EDUCATION.includes(r.key));
    const hasPos = edu.some(r => r.key === 'college-education' || r.key === 'technical-school-education');
    const hasNeg = edu.some(r => r.key === 'illiterate' || r.key === 'uneducated');
    if (hasPos && hasNeg) out.push('An education Edge cannot be taken with Illiterate or Uneducated (SRComp p.16).');
    // Aptitude / Incompetence: once per skill.
    const bySkill = new Map();
    for (const r of list) if (['aptitude', 'incompetence'].includes(r.key) && r.target) bySkill.set(norm(r.target), (bySkill.get(norm(r.target)) ?? 0) + 1);
    for (const [s, n] of bySkill) if (n > 1) out.push(`Aptitude or Incompetence only once for ${s} (SRComp p.18).`);
    return out;
  },

  // ---- Buying off a Flaw · p.16 --------------------------------------------------------------------------------------
  /**
   * What it costs to eliminate a Flaw in play: Good Karma equal to 10 x its point value, plus whatever the GM requires (roleplaying,
   * and sometimes surgery or money) — p.16. Null for an Edge.
   */
  buyOffCost(points) {
    const p = int(points);
    return p < 0 ? Math.abs(p) * BUY_OFF_PER_POINT : null;
  },

  /** The buy-off assessed against a character's Good Karma. Never refuses: `short` says it is more than they have. */
  buyOff({ points, karma = 0 } = {}) {
    const cost = EdgesFlaws.buyOffCost(points);
    if (cost == null) return { ok: false, cost: null, short: false, warnings: ['Only a Flaw can be bought off (SRComp p.16).'] };
    const have = int(karma);
    const warnings = [`The GM also sets the in-character requirements, and any nuyen for surgery or the like, before it goes (SRComp p.16). Removing one Flaw can earn another (the book's example: surgery to cure Night Blindness may leave a cortex bomb).`];
    if (have < cost) warnings.unshift(`${cost} Good Karma is more than the ${have} the character has.`);
    return { ok: true, cost, short: have < cost, warnings };
  },

  // ---- Flaws gained in play · pp.25, 27, 60 --------------------------------------------------------------------------
  /**
   * The offers play makes — a Flaw the book hands out for something that happened. `reason` → `{ keys: [...], text }`. Never applied
   * until the GM confirms.
   */
  GAINED: Object.freeze({
    allContactsLost: { keys: ['hung-out-to-dry', 'bad-reputation'], text: 'A runner who loses ALL contacts to neglect receives Hung Out to Dry and Bad Reputation (SRComp p.60).' },
    contactLost:     { keys: ['bad-reputation'], text: 'A lost Level 1 contact may earn the runner the Bad Reputation Flaw (SRComp p.60).' },
    badReputation:   { keys: ['bad-reputation'], text: 'Bad Reputation (SRComp p.25).' },
    queenLost:       { keys: [], text: 'The shaman takes Mental Flaws worth the Queen\'s Spirit Energy in points (MitS p.130).' },
  }),

  /** The Mental Flaws on offer for the queen-lost rule: the catalogue's Mental Flaws, cheapest first, as `{ key, name, points }`. */
  mentalFlawChoices() {
    return CATALOG.filter(e => e.category === 'mental' && e.options.every(o => o < 0) && !e.variable)
      .map(e => ({ key: e.key, name: e.name, options: e.options, points: Math.max(...e.options) }))
      .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  },

  /**
   * A way to pay a Mental Flaw debt of `points` out of the Mental Flaws on offer: a greedy fill from the biggest. Returns
   * `{ keys:[{key,points}], left }`; the GM edits it. Pure and deterministic — a suggestion, not a ruling.
   */
  suggestMentalFlaws(points) {
    let left = Math.max(0, int(points));
    const out = [];
    const choices = EdgesFlaws.mentalFlawChoices();
    for (const c of choices) {
      if (left <= 0) break;
      const opts = c.options.map(Math.abs).sort((a, b) => b - a);
      const pick = opts.find(o => o <= left);
      if (!pick || out.some(x => x.key === c.key)) continue;
      out.push({ key: c.key, points: -pick });
      left -= pick;
    }
    return { keys: out, left };
  },

  // ---- Mechanics: what each Edge and Flaw does ---------------------------------------------------------------------
  /** Does a descriptor's `scope` cover this test? `ctx`: `{ skill, category, skillType, defaulting, perception, combat, social, all }`. */
  scopeMatches(scope, row, ctx = {}) {
    switch (scope) {
      case 'all': return true;
      case 'skill': {
        if (ctx.defaulting || !row.target || !ctx.skill) return false;
        const want = norm(row.target), have = norm(ctx.skill);
        return have === want || have.includes(want) || want.includes(have);
      }
      case 'social': return !!ctx.social || norm(ctx.category) === 'social skills';
      case 'computer': return !!ctx.computer || norm(ctx.category) === 'matrix skills' || COMPUTER_SKILLS.test(String(ctx.skill ?? ''));
      case 'perception': return !!ctx.perception;
      case 'combat': return !!ctx.combat || ['combat skills', 'martial arts'].includes(norm(ctx.category));
      case 'activeSkill': return !!ctx.skill && ['active', ''].includes(norm(ctx.skillType ?? ''));
      case 'knowledgeSkill': return !!ctx.skill && norm(ctx.skillType) === 'knowledge';
      default: return false;
    }
  },

  /**
   * The skill a roll tests, for Aptitude and Incompetence (SRComp p.18). `edgeSkill` wins (and '' means "no skill": reflected or anchored
   * dice); then the skill the roll names; a cast or a dispel is a Sorcery Test, a summoning or a banishing a Conjuring Test.
   */
  skillOf(o = {}) {
    if (o.edgeSkill !== undefined && o.edgeSkill !== null) return o.edgeSkill;
    if (o.skillName) return o.skillName;
    if (o.isSpellRoll || o.isDispelRoll) return 'Sorcery';
    return o.isConjuringRoll || o.isBanishingRoll ? 'Conjuring' : '';
  },

  /** A TN descriptor's value for a row: a flat `value`, `perPoint` x |points| (capped), or by the row's severity. */
  tnValue(desc, row) {
    if (desc.fromLevel) return Math.max(0, int(row.level));   // Jack Itch: the itch the row last stored
    if (desc.bySeverity) return desc.bySeverity[row.severity] ?? 0;
    if (desc.perPoint !== undefined) {
      const n = Math.min(desc.cap ?? Infinity, Math.abs(row.points));
      return desc.perPoint * n;
    }
    return int(desc.value);
  },

  /**
   * The target-number change Edges and Flaws make to a test, with its parts. A situational one counts only while its Active box is
   * ticked. The caller adds `value` to the TN and says `parts` on the card — and never lets the TN fall below 2 (SRComp p.16), which
   * the roll's own floor already does.
   * @returns {{value:number, parts:{name:string, value:number, page:number}[]}}
   */
  tnMod(rows, ctx = {}) {
    const parts = [];
    for (const r of rows ?? []) {
      const e = r.entry;
      if (!e?.effects?.length) continue;
      if (e.situational && !r.active) continue;
      for (const d of e.effects) {
        if (d.k !== 'tn' || !EdgesFlaws.scopeMatches(d.scope, r, ctx)) continue;
        const v = EdgesFlaws.tnValue(d, r);
        if (v) parts.push({ name: r.name, value: v, page: e.page });
      }
    }
    return { value: parts.reduce((n, p) => n + p.value, 0), parts };
  },

  /** The breakdown line for a roll card: "Aptitude −1, Uncouth +2 (SRComp)". Empty when nothing applies. */
  tnNote(mod) {
    if (!mod?.parts?.length) return '';
    return mod.parts.map(p => `${p.name} ${p.value > 0 ? '+' : '−'}${Math.abs(p.value)}`).join(', ');
  },

  /**
   * One pass over a character's Edges and Flaws → what the rest of the system reads. Cheap enough for `prepareDerivedData`.
   * `facts`: `{ awakened, metatype }`. Situational rows still count here (their only effects are target numbers — `tnMod`).
   */
  summarize(rows) {
    const s = {
      soakDice: 0, toxinDice: 0, woundLevel: 0, painBoxes: 0, halveCombatPool: false, overflow: 0, attributeMax: 0,
      sustainTN: 0, spellResistDice: 0, hardening: 0, willpowerResist: 0, healingTN: 0, essenceMultiplier: 1,
      ambidexterity: 0, diseaseDice: 0, sustainLimitPlus: null, cursedKarma: false, attributePoints: [], attributeLimits: [], count: 0,
    };
    for (const r of rows ?? []) {
      const e = r.entry;
      if (!e) continue;
      s.count++;
      for (const d of e.effects ?? []) {
        switch (d.k) {
          case 'soakDice': s.soakDice += int(d.value); break;
          case 'toxinDice': s.toxinDice += int(d.value); break;
          case 'woundLevel': s.woundLevel += int(d.value); break;
          case 'painBoxes': s.painBoxes += Math.floor(Math.abs(r.points) / (d.perPoints || 2)); break;
          case 'halveCombatPool': s.halveCombatPool = true; break;
          case 'overflow': s.overflow += Math.abs(r.points) * (d.perPoint || 1); break;
          case 'attributeMax': s.attributeMax += Math.abs(r.points) * (d.perPoint || 1); break;
          case 'sustainTN': s.sustainTN += int(d.each); break;
          case 'spellResistDice': s.spellResistDice += Math.abs(r.points) * (d.perPoint || 1); break;
          case 'hardening': s.hardening += int(d.value); break;
          case 'willpowerResist': {
            const n = Math.floor(Math.abs(r.points) / Math.abs(d.perPoints || 2));
            s.willpowerResist += d.perPoints < 0 ? -n : n;
            break;
          }
          case 'healingTN': s.healingTN += int(d.value); break;
          case 'essenceMultiplier': s.essenceMultiplier = Math.max(s.essenceMultiplier, int(d.value)); break;
          case 'ambidexterity': s.ambidexterity += Math.abs(r.points); break;
          case 'diseaseDice': s.diseaseDice += int(d.value); break;
          case 'sustainLimit': s.sustainLimitPlus = Math.max(s.sustainLimitPlus ?? 0, int(d.plus)); break;
          case 'cursedKarma': s.cursedKarma = true; break;
          case 'attributePoint': if (r.target) s.attributePoints.push(norm(r.target)); break;
          case 'attributeLimit': if (r.target) s.attributeLimits.push(norm(r.target)); break;
          default: break;
        }
      }
    }
    s.ambidexterity = Math.min(8, s.ambidexterity);
    return s;
  },

  /** The Willpower dice change on dump shock, black IC and similar: + for Spike Resistance, − for Sensitive Neural Structure; never to < 1. */
  willpowerWith(base, summary) {
    return Math.max(1, int(base) + int(summary?.willpowerResist));
  },

  /** One bonus wound level (Low Pain Tolerance): a Light wound counts as Moderate. The modifier is capped at +3 (Serious). */
  bumpWoundMod(mod, summary) {
    const m = int(mod);
    return summary?.woundLevel > 0 && m > 0 ? Math.min(3, m + summary.woundLevel) : m;
  },

  /** The Healing Test TN with Quick Healer: reduced after every other modifier, never below 2 (SRComp p.21). */
  healingTarget(tn, summary) {
    const t = int(tn) + int(summary?.healingTN);
    return int(tn) > 0 ? Math.max(2, t) : t;
  },

  /** Death threshold: Physical overflow must exceed Body (SR3 p.125) — Will to Live adds boxes before it (SRComp p.22). */
  deathThreshold(body, summary) {
    return int(body) + int(summary?.overflow);
  },

  /** Essence lost to a piece of cyberware, after Sensitive System doubles it (SRComp p.21). */
  essenceLoss(cost, summary) {
    return Math.round(Number(cost || 0) * (summary?.essenceMultiplier ?? 1) * 1000) / 1000;
  },

  /** The Combat Pool, halved for a Paraplegic (SRComp p.21) — rounded down. A pool already halved by a gyro is halved once only. */
  combatPoolWith(pool, summary, alreadyHalved = false) {
    const p = Math.max(0, int(pool));
    return summary?.halveCombatPool && !alreadyHalved ? Math.floor(p / 2) : p;
  },

  /** Each sustained spell adds +2 to the TN (SR3 p.178); Focused Concentration makes it +1 (SRComp p.28). Per spell, never below 0. */
  sustainPerSpell(summary) {
    return Math.max(0, 2 + int(summary?.sustainTN));
  },

  /** Extra Spell Resistance dice (Magic Resistance, SRComp p.28). */
  spellResistDice: summary => Math.max(0, int(summary?.spellResistDice)),

  /** Ambidexterity points: the Edge only (CC p.96). The old sheet field was migrated into the Edge in 0.10.0 (TODO 434). */
  ambidexterityPoints(summary) {
    return Math.max(0, Math.min(8, int(summary?.ambidexterity)));
  },

  /**
   * Cursed Karma (SRComp p.29): every Karma Pool point he uses rolls 1D6; a 1 spends it with the OPPOSITE effect. `faces` are the dice.
   * Never applied by the system — the card says which points turned on him and the GM applies it.
   */
  cursedKarmaOutcome(faces) {
    const f = (faces ?? []).map(int);
    const ones = f.filter(v => v === 1).length;
    return { ones, rolled: f.length, line: ones
      ? `${ones} of ${f.length} Karma Pool point${f.length === 1 ? '' : 's'} turned on him: spent with the opposite effect (an extra die becomes a die lost). The GM applies it.`
      : `${f.length === 1 ? 'The point' : `All ${f.length} points`} worked.` };
  },

  // ---- Attribute limits · pp.17, 20 ----------------------------------------------------------------------------------
  /**
   * An Attribute's limit and maximum with the Attribute Edges and Infirm: Exceptional Attribute raises the racial limit by 1 (and the
   * maximum with it, limit x 1.5); Infirm lowers the Physical maximum by its points, and the limit with it when the maximum falls below
   * it; Bonus Attribute Point allows one point above the limit at creation (`creationCeiling`).
   * @returns {{limit:number, max:number, creationCeiling:number, notes:string[]}}
   */
  attributeLimits(attribute, baseLimit, summary) {
    const a = norm(attribute);
    const notes = [];
    let limit = int(baseLimit);
    if ((summary?.attributeLimits ?? []).includes(a)) { limit += 1; notes.push('Exceptional Attribute: limit +1 (SRComp p.17)'); }
    let max = Math.round(limit * 1.5);
    if (PHYSICAL_ATTRS.includes(a) && summary?.attributeMax > 0) {
      max -= summary.attributeMax;
      notes.push(`Infirm: maximum −${summary.attributeMax} (SRComp p.20)`);
      if (max < limit) limit = max;
    }
    const bonus = (summary?.attributePoints ?? []).includes(a);
    if (bonus) notes.push('Bonus Attribute Point: one point above the limit at creation (SRComp p.17)');
    return { limit, max, creationCeiling: limit + (bonus ? 1 : 0), notes };
  },

  // ---- Senses: Perception and visibility · SRComp pp.19-20 · TODO 434 -------------------------------------------------
  /** The Visibility Table rows Night Blindness answers to (SRComp p.20). */
  DARK_CONDITIONS: Object.freeze(['full darkness', 'minimal light']),

  /**
   * What Blind, Deaf, Color Blind and Night Blindness add to a Perception Test of one sense, as rows the dialog offers: each
   * `{ key, name, value, checked, page, label }`. Blind and Deaf and Night Blindness (in the dark) start ticked; Color Blind
   * is offered unticked, since it counts only when colours matter. `sense`: 'sight' | 'sound'. `condition`: a Visibility Table row.
   * Never applied unasked: the GM can untick, and the TN stays editable.
   */
  senseOffers(rows, { sense = 'sight', condition = '' } = {}) {
    const dark = EdgesFlaws.DARK_CONDITIONS.includes(norm(condition));
    const out = [];
    for (const r of rows ?? []) {
      for (const d of r.entry?.effects ?? []) {
        if (d.k !== 'senseTN' || d.sense !== sense) continue;
        if (d.dark && !dark) continue;
        const value = int(d.value);
        out.push({ key: r.key, name: r.name, value, checked: !d.offer, page: r.entry.page,
          label: `${r.name} ${value > 0 ? '+' : '−'}${Math.abs(value)}${d.offer ? ' (when colours matter)' : ''}` });
      }
    }
    return out;
  },

  /** The sum of the offers that are ticked. */
  senseTotal: offers => (offers ?? []).filter(o => o.checked).reduce((n, o) => n + o.value, 0),

  /** Warning lines for any window that shows the character's eyes and ears (the ranged GM window, the vision reminder). */
  senseNotes(rows, sense = '') {
    const out = [];
    for (const r of rows ?? []) {
      for (const d of r.entry?.effects ?? []) {
        if (d.k !== 'senseTN' || (sense && d.sense !== sense)) continue;
        const what = d.sense === 'sound' ? 'hearing' : 'vision';
        out.push(`${r.name}: ${int(d.value) > 0 ? '+' : '−'}${Math.abs(int(d.value))} to ${what}-based tests${d.dark ? ' in Full Darkness or Minimal Light, on top of the usual darkness modifier' : ''}${d.offer ? ' when colours matter' : ''} (SRComp p.${r.entry.page})`);
      }
    }
    return out;
  },

  /** Night Vision gives a human metahuman low-light vision (SRComp p.20; SR3 p.232): true when this actor has it and is not a metahuman with it already. */
  hasLowLight: rows => (rows ?? []).some(r => (r.entry?.effects ?? []).some(d => d.k === 'lowLight')),

  // ---- The Surprise Test · SR3 p.109 · Lightning Reflexes, Combat Paralysis, Deaf -----------------------------------
  /** SR3 p.109: Reaction dice against TN 4; ambushers who delayed their actions get -2. */
  SURPRISE_TN: 4,
  SURPRISE_AMBUSH: -2,

  /** What the Edges and Flaws add to a Surprise Test: Reaction (Lightning Reflexes) and target numbers (Combat Paralysis, Deaf). */
  surpriseMods(rows) {
    let reaction = 0, tn = 0;
    const parts = [];
    for (const r of rows ?? []) {
      for (const d of r.entry?.effects ?? []) {
        if (d.k === 'surpriseReaction') {
          const v = Math.min(d.cap ?? Infinity, Math.floor(Math.abs(r.points) / (d.perPoints || 2)));
          if (v) { reaction += v; parts.push({ name: r.name, kind: 'reaction', value: v, page: r.entry.page }); }
        } else if (d.k === 'surpriseTN') {
          tn += int(d.value);
          parts.push({ name: r.name, kind: 'tn', value: int(d.value), page: r.entry.page });
        }
      }
    }
    return { reaction, tn, parts };
  },

  /** The whole Surprise Test: dice = Reaction + Lightning Reflexes (+ the roller's own); TN 4, -2 for an ambush, + Combat Paralysis / Deaf; never below 2. */
  surpriseTest(rows, { reaction = 0, ambusher = false, extraDice = 0, extraTN = 0 } = {}) {
    const m = EdgesFlaws.surpriseMods(rows);
    const tn = Math.max(2, EdgesFlaws.SURPRISE_TN + (ambusher ? EdgesFlaws.SURPRISE_AMBUSH : 0) + m.tn + int(extraTN));
    const dice = Math.max(0, int(reaction) + m.reaction + int(extraDice));
    return { dice, tn, mods: m,
      note: m.parts.map(p => `${p.name} ${p.kind === 'reaction' ? `+${p.value} Reaction` : `${p.value > 0 ? '+' : '−'}${Math.abs(p.value)} TN`}`).join(', ') };
  },

  // ---- Disease and toxins · SRComp pp.20-21 -------------------------------------------------------------------------
  /** Resistance to Pathogens / Weak Immune System as a situational bonus the Body roll OFFERS (ticked by the roller, disease only), or null. */
  diseaseBonus(summary) {
    const dice = int(summary?.diseaseDice);
    if (!dice) return null;
    return { label: `${dice > 0 ? 'Resistance to Pathogens' : 'Weak Immune System'} (disease only, SRComp p.21)`, situation: 'toxin', dice, tn: 0, pool: 0 };
  },

  /**
   * Natural Immunity (SRComp p.20): lines for a drug or toxin card when the substance is the one the Edge names. A name match only
   * (either way round, any case): the GM decides, nothing is struck off. `body` sets "one dose per Body / 2 days is harmless".
   */
  immunityNotes(rows, substance, body = 1) {
    const sub = norm(substance);
    if (!sub) return [];
    const out = [];
    for (const r of rows ?? []) {
      if (!(r.entry?.effects ?? []).some(d => d.k === 'immunity')) continue;
      const t = norm(r.target);
      if (!t || !(sub.includes(t) || t.includes(sub))) continue;
      const days = Math.max(1, Math.floor(Math.max(1, int(body)) / 2));
      out.push(`Natural Immunity (${r.target}): immune to this (SRComp p.20); one dose every ${days} day${days === 1 ? '' : 's'} is harmless. `
        + (Math.abs(r.points) >= 3 ? 'The GM rules it.' : 'A 1-point immunity covers natural diseases and toxins only; the GM rules whether this counts.'));
    }
    return out;
  },

  // ---- Sustaining · Focused Concentration · SRComp p.28 ---------------------------------------------------------------
  /** How many spells a character may sustain: the Sorcery rating (SR3 p.178), or Intelligence + 1 with Focused Concentration. */
  sustainLimit(sorcery, intelligence, summary) {
    return summary?.sustainLimitPlus != null ? int(intelligence) + int(summary.sustainLimitPlus) : Math.max(0, int(sorcery));
  },

  // ---- The Matrix · Codeslinger, Cracker, Codeblock, Choker · SRComp p.28 --------------------------------------------
  /**
   * Dice from Codeslinger / Cracker (+1) and Codeblock / Choker (−1) on a System Test or hacking action: the item's target names a
   * subsystem (Access, Control...) or an operation, and matches the one being rolled. `ctx`: `{ subsystem, operation }`.
   * @returns {{dice:number, parts:{name:string, value:number}[]}}
   */
  matrixDice(rows, { subsystem = '', operation = '' } = {}) {
    const sub = norm(subsystem), op = norm(operation);
    const parts = [];
    for (const r of rows ?? []) {
      for (const d of r.entry?.effects ?? []) {
        if (d.k !== 'matrixDice') continue;
        const t = norm(r.target);
        if (!t) continue;
        const hit = (sub && (sub === t || sub.includes(t) || t.includes(sub))) || (op && (op === t || op.includes(t)));
        if (hit) parts.push({ name: r.name, value: int(d.value) });
      }
    }
    return { dice: parts.reduce((n, p) => n + p.value, 0), parts };
  },

  /** "Cracker +1 die" for a roll card. */
  matrixNote: m => (m?.parts ?? []).map(p => `${p.name} ${p.value > 0 ? '+' : '−'}${Math.abs(p.value)} die`).join(', '),

  // ---- A line on the roll card, no number · Water Sprite -------------------------------------------------------------------
  /** Lines for a roll of `ctx.skill` from the entries that carry a `note` effect (Water Sprite on a swimming roll). */
  rollNotes(rows, ctx = {}) {
    const out = [];
    for (const r of rows ?? []) {
      for (const d of r.entry?.effects ?? []) {
        if (d.k === 'note' && d.scope === 'swimming' && /swim|athletic/i.test(String(ctx.skill ?? ''))) out.push(`${d.text} (SRComp p.${r.entry.page})`);
      }
    }
    return out;
  },

  // ---- Vehicle Empathy · SRComp p.32 ----------------------------------------------------------------------------------
  /** The change to a vehicle's Handling for a driver or rigger: −1 with Vehicle Empathy (in contact: manual controls or jacked in). */
  handlingMod(rows) {
    let value = 0;
    const parts = [];
    for (const r of rows ?? []) {
      for (const d of r.entry?.effects ?? []) if (d.k === 'handling') { value += int(d.value); parts.push(`${r.name} ${int(d.value) > 0 ? '+' : '−'}${Math.abs(int(d.value))} (SRComp p.${r.entry.page})`); }
    }
    return { value, note: parts.join(', ') };
  },

  // ---- Daredevil · SRComp p.29 ---------------------------------------------------------------------------------------------
  /** The Daredevil point: `{ has, used }` — `used` is the row's Active box ("used this session"); the GM clears it for the next session. */
  daredevil(rows) {
    const r = (rows ?? []).find(x => (x.entry?.effects ?? []).some(d => d.k === 'daredevil'));
    return { has: !!r, used: !!r?.active, id: r?.id ?? null };
  },

  /**
   * The GM's ✅ on Daredevil's card (SRComp p.29, the maintainer 2026-12-18): one extra Karma Pool point, once a session. → `{ ok, from, to,
   * warnings }`; `to` is the Pool after it. A point already used this session is NOT granted (said, never refused for the GM to override by hand).
   */
  daredevilGrant({ used = false, pool = 0 } = {}) {
    const from = Math.max(0, Math.trunc(Number(pool) || 0));
    if (used) return { ok: false, from, to: from, warnings: ['Its Karma Pool point is already used this session (clear "Used this session" for the next).'] };
    return { ok: true, from, to: from + 1, warnings: [] };
  },

  /** The ↺ on the result card: the point comes back off the Pool (never below 0) and the box is cleared. */
  daredevilTakeBack({ used = false, pool = 0 } = {}) {
    const from = Math.max(0, Math.trunc(Number(pool) || 0));
    const to = Math.max(0, from - 1);
    return { ok: used && from > 0, from, to, warnings: [!used ? 'The point is not marked used, so there is nothing to take back.' : from < 1 ? 'The Karma Pool is already empty.' : ''].filter(Boolean) };
  },

  /**
   * The session ends (SRComp p.29: the extra point "lasts one session"; the maintainer, 2026-12-20): when the GM refreshes the Karma Pool, or clears
   * "Used this session", a point that was granted comes back off the Pool (never below 0), as a Ledger line the caller writes. `used` is whether the
   * point was marked used when the session ended — an Edge never used has no point to take. A hand-cleared box passes `used: true` itself.
   * @returns {{ ok:boolean, from:number, to:number, clearBox:boolean, warnings:string[] }}
   */
  daredevilSessionEnd({ has = true, used = false, pool = 0 } = {}) {
    if (!has || !used) return { ok: false, from: Math.max(0, Math.trunc(Number(pool) || 0)), to: Math.max(0, Math.trunc(Number(pool) || 0)), clearBox: false, warnings: [] };
    const t = EdgesFlaws.daredevilTakeBack({ used: true, pool });
    return { ok: t.ok, from: t.from, to: t.to, clearBox: true, warnings: t.warnings };
  },

  // ---- Initiative · Simsense Vertigo (SRComp p.25) and Combat Paralysis (SRComp p.22) · TODO 436 ----------------------------
  /**
   * What the Edges and Flaws add to the Initiative SCORE: Simsense Vertigo's -1 while the Flaw is Active ("while using simsense gear",
   * the row's Active box), part of the formula and shown in the breakdown (the maintainer, 2026-12-20: applied to the roll).
   * @returns {{ value:number, note:string }}
   */
  initiativeMod(rows) {
    const r = (rows ?? []).find(x => x.key === 'simsense-vertigo' && x.active);
    return r ? { value: -1, note: 'Simsense Vertigo -1 (SRComp p.25)' } : { value: 0, note: '' };
  },

  /** `initiativeMod` for an actor's items — the one call every Initiative roll makes, so a rigger's vehicle and the chase window carry it too. */
  initiativeModOf(items) { return EdgesFlaws.initiativeMod(EdgesFlaws.rows(items)); },

  /** Combat Paralysis: `{ has }` — he freezes on his first Initiative roll of a combat (SRComp p.22). */
  combatParalysis(rows) { return { has: (rows ?? []).some(x => x.key === 'combat-paralysis') }; },

  /**
   * The first Initiative roll of a combat for Combat Paralysis (SRComp p.22: "the lowest his Initiative dice allow"): every die shows a 1, so the
   * score is the base plus one per die. Offered, never forced — `offer` is true only on the first roll of a combat (`first`) for a character who has it.
   * @returns {{ offer:boolean, score:number, dice:number[] }}
   */
  paralysisMinimum({ rows, first = false, base = 0, dice = 1 } = {}) {
    const n = Math.max(1, int(dice));
    return { offer: !!first && EdgesFlaws.combatParalysis(rows).has, score: int(base) + n, dice: Array.from({ length: n }, () => 1) };
  },

  // ---- Scorched · SRComp p.29 ---------------------------------------------------------------------------------------------
  /** Does the character carry the Scorched Flaw (no Willpower Test to ignore psychotropic IC's conditioning)? `{ has, id }`. */
  scorched(rows) {
    const r = (rows ?? []).find(x => x.key === 'scorched');
    return { has: !!r, id: r?.id ?? null };
  },

  // ---- Jack Itch · SRComp p.28-29 ------------------------------------------------------------------------------------------
  /** The most the itch can reach: at +8 the character frenzies and jacks out screaming. */
  JACK_ITCH_MAX: 8,

  /**
   * The itch from the minutes the character has been jacked in: +1 once Willpower minutes have passed and +1 more for every further Willpower
   * minutes, to all tests (a target number). At +8 he frenzies and jacks out screaming — `frenzy`, a warning, never a refusal.
   * `jacked` and `sinceUnjack` are minutes; `willpower` is the character's (at least 1). Pure; the Edge's row stores the result.
   * @returns {{ level:number, frenzy:boolean, minutesToNext:number|null }}
   */
  jackItch({ willpower = 1, jacked = 0 } = {}) {
    const w = Math.max(1, int(willpower)), m = Math.max(0, Number(jacked) || 0);
    const level = Math.min(EdgesFlaws.JACK_ITCH_MAX, Math.floor(m / w));
    return { level, frenzy: level >= EdgesFlaws.JACK_ITCH_MAX, minutesToNext: level >= EdgesFlaws.JACK_ITCH_MAX ? null : (level + 1) * w - m };
  },

  /** After he unjacks the ghost itch fades: the modifier drops by 1 every (Willpower ÷ 2) minutes (SRComp p.29). Never below 0. */
  jackItchFade({ willpower = 1, level = 0, minutes = 0 } = {}) {
    const every = Math.max(1, int(willpower)) / 2;
    return Math.max(0, int(level) - Math.floor(Math.max(0, Number(minutes) || 0) / every));
  },

  // ---- The sheet's summary lines ---------------------------------------------------------------------------------------
  /** The one-line balance for the tab header. */
  balanceLine(b) {
    if (!b) return '';
    const sign = n => (n > 0 ? `+${n}` : `${n}`);
    const bp = b.mode === 'build' ? ` · Build Points ${b.buildPoints > 0 ? 'gained' : b.buildPoints < 0 ? 'spent' : 'neutral'}: ${Math.abs(b.buildPoints)}` : '';
    return `Edges ${sign(b.edges)} (${b.edgeCount}) · Flaws ${sign(b.flaws)} (${b.flawCount}) · net ${sign(b.net)}${bp}`;
  },
};

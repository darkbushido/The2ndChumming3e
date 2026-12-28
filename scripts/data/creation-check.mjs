/**
 * An imported Nullsheen character against the character creation rules · TODO 437. Pure — no Foundry.
 *
 * ⚠ **Warn, never refuse, never change a number.** `check()` only reads; the importer shows the lines on a card of their own.
 *
 * Severity: `over` = past a limit the book prints; `look` = legal or not, the GM should see it; `skip` = "not checked: …", when the
 * file does not carry what the check needs. What passed is one short summary (`passed`).
 *
 * Creation systems: the file's `cgmethod` says which. Priority (SR3 pp.54-63) checks everything; a Sum to Ten file may repeat a letter;
 * a point-based file (SRComp pp.13-14) has no priority budgets, and the GM's Building Point allotment is not in the file. An unknown
 * method or power level skips the budget lines rather than guess.
 *
 * A character already played (Karma spent, an initiation) is past creation: one line, and no budget lines. Good Karma still unspent
 * has bought nothing, so the budgets are checked and one line says so.
 *
 * ⚠ The generator's `plevel` 2 is the book's own table; 1 gives less (its Resources D is 10,000¥) and others differ too. A file at
 * another level is still read by the book when the allotments it carries are the book's.
 */
import { NullsheenChargen } from './nullsheen-chargen.mjs';
import { NullsheenEdges } from './nullsheen-edges.mjs';
import { EdgesFlaws } from './edges-flaws.mjs';
import { AdeptGeasa } from './adept-geasa.mjs';
import { MagicalPower } from './magical-power.mjs';
import { GoodKarma } from './karma-uses.mjs';
import { WeaponSkill } from './weapon-skill.mjs';
import { Shotgun } from './shotgun.mjs';
import { AmmoStock } from './ammo-stock.mjs';
import { WEAPON_SPECIFIC } from './ammo-shop.mjs';

/** The Master Character Creation Table · SR3 p.54. */
export const PRIORITY = Object.freeze({
  attributes: Object.freeze({ A: 30, B: 27, C: 24, D: 21, E: 18 }),
  skills:     Object.freeze({ A: 50, B: 40, C: 34, D: 30, E: 27 }),
  resources:  Object.freeze({ A: 1000000, B: 400000, C: 90000, D: 20000, E: 5000 }),
});
/** The priority each race is taken at · SR3 p.54. */
export const RACE_PRIORITY = Object.freeze({ human: 'E', dwarf: 'D', ork: 'D', elf: 'C', troll: 'C' });
/** Free Spell Points · SR3 pp.54-55; a magician adept's per level of Magical Power · MitS p.22. */
export const SPELL_POINTS = Object.freeze({ full: 25, aspected: 35, perMagicalPower: 6, max: 50 });

const ATTRS = ['body', 'quickness', 'strength', 'charisma', 'intelligence', 'willpower'];
const EXPORT_KEY = Object.freeze({ body: 'Body', quickness: 'Quickness', strength: 'Strength', charisma: 'Charisma', intelligence: 'Intelligence', willpower: 'Willpower' });
const ASPECTED = Object.freeze(['Conjurer', 'Sorcerer', 'Elementalist', 'Shamanist', 'Wu Fa']);
/** The gun skills, for "the nearest skill they do have" (SR3 p.84-85: default to a related skill). */
const GUN_SKILLS = Object.freeze(['Pistols', 'Submachine Guns', 'Assault Rifles', 'Rifles', 'Shotguns', 'Heavy Weapons', 'Laser Weapons', 'Launch Weapons', 'Spray Weapons']);

const str = v => (v == null ? '' : String(v));
const list = v => (Array.isArray(v) ? v : []);
const has = v => v !== undefined && v !== null && v !== '';
const num = v => { const n = Number.parseFloat(str(v).replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };
const yen = n => `${Math.round(n).toLocaleString('en-US')}¥`;
const esc = s => str(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const names = xs => xs.join(', ');

export const CreationCheck = {
  PRIORITY, RACE_PRIORITY, SPELL_POINTS,

  /** 'priority' | 'sumtoten' | 'points' | 'unknown'. A file with no `cgmethod` but five different priority letters is priority. */
  method(cj) {
    const m = str(cj?.cgmethod).trim().toLowerCase();
    if (/sum|ten|become/.test(m)) return 'sumtoten';
    if (/point|build|karma/.test(m)) return 'points';
    if (/priorit/.test(m)) return 'priority';
    if (m) return 'unknown';
    const letters = Object.values(cj?.priorities ?? {}).filter(l => /^[A-E]$/.test(str(l)));
    return letters.length === 5 && new Set(letters).size === 5 ? 'priority' : 'unknown';
  },

  /** Why the character is past creation ('' when it is not). */
  played(cj) {
    const why = [];
    if (num(cj?.karmaSpent) > 0) why.push('Karma spent');
    if (num(cj?.karmaPool) > 1 || num(cj?.karmaPoolBurned) > 0) why.push('a Karma Pool past the starting point');
    if (num(cj?.initiateGrade) > 0) why.push('an initiation');
    return why.join(', ');
  },

  /** Are the file's budgets the book's (SR3 p.54)? Power level 2, none given, or allotments that match the table. */
  standardLevel(cj) {
    if (!has(cj?.plevel) || num(cj.plevel) === 2) return true;
    const p = cj?.priorities ?? {};
    return [['maxAttributePoints', PRIORITY.attributes[p.Attributes]], ['maxSkillPoints', PRIORITY.skills[p.Skills]], ['chargenCash', PRIORITY.resources[p.Resources]]]
      .every(([key, book]) => has(cj?.[key]) && num(cj[key]) === book);
  },

  /** Skill Points for `rating` against its linked Attribute · SR3 p.57. */
  skillCost(rating, attribute) {
    const r = Math.max(0, Math.trunc(num(rating))), a = Math.max(0, Math.trunc(num(attribute)));
    return Math.min(r, a) + 2 * Math.max(0, r - a);
  },

  /** The Magic the character has, as the check reads it: 'full' | 'magicianAdept' | 'aspected' | 'adept' | 'none'. */
  magicKind(cj, magicType, items = []) {
    const power = !!MagicalPower.find(items);
    const said = `${str(cj?.magicalChoice)} ${str(cj?.magicalTradition?.name ?? cj?.magicalTradition)}`;
    if (power || /magician adept|adept magician/i.test(said)) return 'magicianAdept';
    if (magicType === 'Full Magician') return 'full';
    if (ASPECTED.includes(magicType)) return 'aspected';
    if (magicType === 'Adept') return 'adept';
    return 'none';
  },

  /**
   * @param {object} cj   the export
   * @param {{ items?:object[], attributes?:object, magicType?:string, tradition?:string, weaponSkills?:object }} ctx
   *   the importer's parsed form: its item data, the finished (racial) Attributes, the Magic Type and tradition it will write,
   *   and `SR3EItem.WEAPON_SKILL_MAP`. `bought`: skill item → the points the file gives it; the item's own rating may already be
   *   lowered for a specialization (`NullsheenChargen.baseRating`), and every budget and maximum counts the points.
   * @returns {{ method:string, played:string, lines:{severity:string, text:string, page:string}[], passed:string[] }}
   */
  check(cj, ctx = {}) {
    const out = { method: CreationCheck.method(cj), played: CreationCheck.played(cj), lines: [], passed: [] };
    const line = (severity, text, page = '') => out.lines.push({ severity, text, page });
    const items = list(ctx.items);
    const kind = CreationCheck.magicKind(cj, str(ctx.magicType), items);
    const c = { cj, ctx, items, kind, line, passed: out.passed, method: out.method, of: t => items.filter(i => i.type === t) };
    c.edges = NullsheenEdges.items(cj);
    c.rows = EdgesFlaws.rows(c.edges.items);

    c.bought = s => num(ctx.bought?.get?.(s) ?? s.system?.rating);
    CreationCheck._specializations(c);
    if (out.played) {
      line('look', `This character is past creation (${out.played}): the creation budgets and limits are not checked.`);
    } else {
      const plevel = num(cj?.plevel);
      c.tables = (out.method === 'priority' || out.method === 'sumtoten') && CreationCheck.standardLevel(cj);
      if (out.method === 'unknown') line('skip', `not checked: priorities and budgets — the file's creation method "${str(cj?.cgmethod) || 'none'}" is not one this check knows`, 'SR3 p.54');
      else if (out.method === 'points') line('skip', "not checked: Attribute and Active Skill Point budgets — a point-based character buys them with the GM's Building Points, and the allotment is not in the file", 'SRComp pp.13-14');
      else if (!c.tables) line('skip', `not checked: priority budgets — the file uses power level ${plevel}, not the book's standard table`, 'SR3 p.54');
      const karma = num(cj?.karma);
      if (karma > 0) line('look', `${karma} Good Karma in hand and none spent: read as a starting character. Nuyen earned in play would show as money left`);
      if (c.tables) CreationCheck._priorities(c);
      CreationCheck._attributes(c);
      CreationCheck._skills(c);
      CreationCheck._powerPoints(c);
      CreationCheck._spellPoints(c);
      CreationCheck._money(c);
      CreationCheck._edges(c);
    }
    CreationCheck._tradition(c);
    CreationCheck._language(c);
    CreationCheck._guns(c);
    CreationCheck._ammo(c);
    return out;
  },

  _priorities({ cj, kind, line, passed, method }) {
    const p = cj?.priorities ?? {};
    const cats = ['Race', 'Magic', 'Attributes', 'Skills', 'Resources'];
    const missing = cats.filter(k => !/^[A-E]$/.test(str(p[k])));
    if (missing.length) line('skip', `not checked: no priority in the file for ${names(missing)}`, 'SR3 p.54');
    let ok = !missing.length;

    if (method === 'priority') {
      const byLetter = {};
      for (const k of cats) if (/^[A-E]$/.test(str(p[k]))) (byLetter[p[k]] ??= []).push(k);
      for (const [letter, ks] of Object.entries(byLetter)) {
        if (ks.length > 1) { ok = false; line('over', `Priority ${letter} is on ${ks.join(' and ')}: each of A-E goes to one category`, 'SR3 p.54'); }
      }
    }

    const race = str(cj?.race || 'human').toLowerCase();
    const need = RACE_PRIORITY[race];
    if (!need || cj?.isGhoul || cj?.isMetaVariant) line('skip', `not checked: the Race priority for ${str(cj?.race)}${cj?.isGhoul ? ' (ghoul)' : cj?.isMetaVariant ? ' (metavariant)' : ''}`, 'SR3 p.54');
    else if (/^[A-E]$/.test(str(p.Race)) && p.Race !== need) {
      ok = false;
      line(p.Race > need ? 'over' : 'look', `Race is at Priority ${p.Race}: ${race} is taken at Priority ${need}`, 'SR3 p.54');
    }

    const m = str(p.Magic);
    if (/^[A-E]$/.test(m) && !cj?.isOtaku) {
      const label = { full: 'A full magician', magicianAdept: 'A magician adept', aspected: 'An aspected magician', adept: 'An adept' }[kind];
      if (kind === 'full' && m !== 'A') { ok = false; line('over', `${label} has Magic at Priority ${m}: the book needs Priority A`, 'SR3 p.54'); }
      else if (kind === 'magicianAdept' && m !== 'A') { ok = false; line('over', `${label} has Magic at Priority ${m}: the book needs Priority A`, 'MitS p.22'); }
      else if ((kind === 'aspected' || kind === 'adept') && m > 'B') { ok = false; line('over', `${label} has Magic at Priority ${m}: the book needs Priority B`, 'SR3 p.54'); }
      else if ((kind === 'aspected' || kind === 'adept') && m === 'A') { ok = false; line('look', `${label} has Magic at Priority A: Priority B is enough`, 'SR3 p.54'); }
      else if (kind === 'none' && !cj?.magical && !cj?.adept && m < 'C') { ok = false; line('look', `No magical ability, but Magic has Priority ${m}`, 'SR3 p.54'); }
    }
    if (ok) passed.push('priorities');
  },

  /** How far past 6 points an Attribute may start: Exceptional Attribute and Bonus Attribute Point (SRComp p.17). */
  _attributeCap(rows, attr) {
    let cap = 6;
    for (const key of ['exceptional-attribute', 'bonus-attribute-point']) {
      if (rows.some(r => r.key === key && (!r.target || r.target.trim().toLowerCase() === attr))) cap++;
    }
    return cap;
  },

  _attributes(c) {
    const { cj, ctx, rows, line, passed } = c;
    const a = cj?.attributes ?? {};
    const missing = ATTRS.filter(k => !has(a[EXPORT_KEY[k]]));
    if (missing.length) { line('skip', `not checked: Attribute Points — the file has no ${names(missing.map(k => EXPORT_KEY[k]))}`, 'SR3 p.55'); return; }
    let ok = true;
    for (const k of ATTRS) {
      const v = num(a[EXPORT_KEY[k]]), cap = CreationCheck._attributeCap(rows, k);
      if (v < 1) { ok = false; line('over', `${EXPORT_KEY[k]} has ${v} Attribute Points: every Attribute needs at least 1`, 'SR3 p.55'); }
      else if (v > cap) { ok = false; line('over', `${EXPORT_KEY[k]} has ${v} Attribute Points: at most ${cap} before racial modifiers`, 'SR3 p.55'); }
      const final = ctx.attributes?.[k];
      if (v >= 1 && final !== undefined && final < 1) { ok = false; line('over', `${EXPORT_KEY[k]} is ${final} after racial modifiers: no Attribute may be below 1`, 'SR3 p.55'); }
    }
    if (c.tables) {
      const table = PRIORITY.attributes[cj?.priorities?.Attributes];
      if (table) {
        const bonus = rows.filter(r => r.key === 'bonus-attribute-point').length;
        const budget = table + bonus;
        const spent = ATTRS.reduce((s, k) => s + num(a[EXPORT_KEY[k]]), 0);
        if (spent > budget) { ok = false; line('over', `Attribute Points: ${spent} spent, ${budget} allowed (Priority ${cj.priorities.Attributes}${bonus ? ' + Bonus Attribute Point' : ''})`, 'SR3 p.54'); }
        else if (spent < budget) { ok = false; line('look', `Attribute Points: ${budget - spent} of ${budget} not spent`, 'SR3 p.54'); }
        else passed.push(`Attribute Points ${spent}/${budget}`);
      }
    }
    if (ok) passed.push('Attribute limits');
  },

  /** What the import did with each specialized skill (`NullsheenChargen.baseRating`) · SR3 p.57. Told for a played character too. */
  _specializations({ cj, line, passed, bought, of }) {
    let any = false;
    for (const s of of('skill')) {
      const spec = str(s.system?.specialisation).trim();
      if (!spec) continue;
      any = true;
      if (cj?.purseIsNet) continue;   // our own export: the rating came in as the sheet had it
      const n = bought(s), r = num(s.system.rating);
      if (r < n) line('look', `${s.name} (${spec}): bought at ${n}, imported as ${r} (${r + 2}). If the base was already lowered by hand in the generator, raise it by 1`, 'SR3 p.57');
      else line('over', `${s.name} (${spec}): bought at ${n}, so specializing would leave a base below 1. Imported as ${r} (${r + 2})`, 'SR3 p.57');
    }
    if (!any) passed.push('specializations');
  },

  _skills(c) {
    const { cj, ctx, line, passed } = c;
    const skills = c.of('skill');
    if (!list(cj?.skills).length) { line('skip', 'not checked: skill points — the file lists no skills', 'SR3 p.57'); return; }
    const final = ctx.attributes ?? {};
    const aug = k => num(final[k]) + Math.max(0, num(cj?.cyberAttributeBonuses?.[EXPORT_KEY[k]]));
    const attrOf = (s, at) => {
      const k = s.system?.skillType === 'language' || s.system?.linkedAttribute === 'lan' ? 'intelligence' : s.system?.linkedAttribute;
      return k === 'reaction' ? Math.floor((at('quickness') + at('intelligence')) / 2) : at(k);
    };
    const natural = k => num(final[k]);
    const bought = skills.filter(s => !/read\s*\/?\s*write/i.test(s.name));
    const of = type => bought.filter(s => s.system?.skillType === type);
    const total = (xs, at) => xs.reduce((n, s) => n + CreationCheck.skillCost(c.bought(s), attrOf(s, at)), 0);

    // Maximum ratings, and specializations.
    let maxOk = true, slack = 0;
    for (const s of bought) {
      const r = c.bought(s), spec = str(s.system.specialisation).trim();
      if (r > 6) { maxOk = false; line('over', `${s.name} ${r}: no skill starts above 6`, s.system.skillType === 'active' ? 'SR3 p.57' : 'SR3 p.59'); }
      if (!spec) continue;
      slack += CreationCheck.skillCost(r + 1, attrOf(s, natural)) - CreationCheck.skillCost(r, attrOf(s, natural));
    }
    if (maxOk) passed.push('skill maximums');

    const int = natural('intelligence');
    if (!(int > 0)) { line('skip', 'not checked: skill points — no finished Intelligence to reckon them from', 'SR3 p.57'); return; }

    /** One budget line. `cost(at)` = what was spent, reading Attributes through `at`. */
    const budgetLine = (label, cost, budget, page) => {
      const spent = cost(natural), more = budget(natural);
      if (spent > more) {
        const fits = cost(aug) <= budget(aug);
        line(fits ? 'look' : 'over', `${label}: ${spent} spent, ${more} allowed${fits ? ' — it fits only if cyberware-raised Attributes count' : ''}`, page);
      } else if (spent < more) {
        line('look', `${label}: ${more - spent} of ${more} not spent (they cannot be saved)${slack && more - spent <= slack ? ' — a specialized base lowered by hand in the generator would explain it, and is then 1 too low here' : ''}`, page);
      } else passed.push(`${label} ${spent}/${more}`);
    };

    if (c.tables) {
      const table = PRIORITY.skills[cj?.priorities?.Skills];
      if (table) budgetLine('Active Skill Points', at => total(of('active'), at), () => table, 'SR3 p.54');
    }
    if (c.method === 'unknown') return;
    // Languages have their own points (Intelligence × 1.5); what they cost beyond that comes out of the Knowledge Points (× 5).
    const langBudget = at => Math.floor(at('intelligence') * 1.5);
    const langCost = at => total(of('language'), at);
    budgetLine('Knowledge Skill Points (Intelligence × 5, with any Language overflow)',
      at => total(of('knowledge'), at) + Math.max(0, langCost(at) - langBudget(at)), at => at('intelligence') * 5, 'SR3 p.58');
    const lc = langCost(natural), lb = langBudget(natural);
    if (lc < lb) line('look', `Language Skill Points (Intelligence × 1.5): ${lb - lc} of ${lb} not spent`, 'SR3 p.59');
    else passed.push(`Language Skill Points ${Math.min(lc, lb)}/${lb}`);
  },

  _powerPoints(c) {
    const { cj, line, passed, kind } = c;
    const powers = c.of('adeptpower');
    if (!powers.length) return;
    if (kind !== 'adept' && kind !== 'magicianAdept') { line('over', `${powers.length} adept power(s) on a character who is not an adept`, 'SR3 p.55'); return; }
    const used = Math.round(powers.reduce((n, p) => n + AdeptGeasa.baseCost(p.system), 0) * 100) / 100;
    if (!has(cj?.attributes?.Magic)) { line('skip', 'not checked: Power Points — the file has no Magic Attribute', 'SR3 p.55'); return; }
    const magic = num(cj.attributes.Magic);
    const bought = num(cj?.purchasedPowerPoints);
    if (bought > 0) line('over', `${bought} Power Point(s) bought: a starting adept cannot buy extra ones`, 'SR3 p.55');
    // Magic is Essence rounded down (p.56). Essence-free attachments may be listed with a cost, so this is only worth a look.
    const ess = list(cj?.cyberware).reduce((n, w) => n + num(w?.EssCost ?? w?.essCost), 0);
    const fromEssence = Math.max(0, Math.floor(6 - ess + 1e-9));
    if (used > magic) line('over', `Power Points: ${used} spent, Magic Attribute ${magic}`, 'SR3 p.55');
    else if (used > fromEssence) line('look', `Power Points: ${used} spent; the listed cyberware takes ${Math.round(ess * 100) / 100} Essence, which would leave Magic ${fromEssence}`, 'SR3 p.56');
    else passed.push(`Power Points ${used}/${magic}`);
  },

  _spellPoints(c) {
    const { cj, items, line, passed, kind } = c;
    const spells = c.of('spell');
    const foci = list(cj?.foci);
    if (kind === 'none' || kind === 'adept') {
      if (spells.length) line('over', `${spells.length} spell(s) on ${kind === 'adept' ? 'an adept, who gets no Spell Points' : 'a character with no magic'}`, 'SR3 p.55');
      return;
    }
    const bought = Math.max(0, num(cj?.purchasedSpellPoints));
    let allowed, page;
    if (kind === 'magicianAdept') {
      const level = MagicalPower.level(MagicalPower.find(items));
      if (!level) { line('skip', 'not checked: Spell Points — a magician adept with no Magical Power level in the file', 'MitS p.22'); return; }
      allowed = SPELL_POINTS.perMagicalPower * level; page = 'MitS p.22';
      if (bought) line('look', `${bought} Spell Point(s) bought: the book gives a magician adept ${SPELL_POINTS.perMagicalPower} per level of Magical Power, and names buying only for full and aspected magicians`, 'MitS p.22');
      allowed += bought;
    } else {
      const free = kind === 'full' ? SPELL_POINTS.full : SPELL_POINTS.aspected;
      allowed = free + bought; page = 'SR3 p.55';
      if (allowed > SPELL_POINTS.max) line('over', `${allowed} Spell Points (${free} free + ${bought} bought): at most ${SPELL_POINTS.max}`, 'SR3 p.60');
    }
    let ok = true, spent = 0, unrated = 0;
    for (const s of spells) {
      const f = num(s.system?.force);
      if (!f) { unrated++; continue; }
      spent += f;
      if (f > 6) { ok = false; line('over', `${s.name} at Force ${f}: no spell starts above Force 6`, 'SR3 p.60'); }
    }
    for (const f of foci) {
      const force = num(f?.Force ?? f?.Rating), name = str(f?.Name ?? f?.name) || 'Focus';
      if (force > 6) { ok = false; line('over', `${name} at Force ${force}: no focus starts above Force 6`, 'SR3 p.60'); }
      if (str(f?.Bound).toLowerCase() !== 'yes') continue;
      const cost = GoodKarma.bondingCost(NullsheenChargen.focusKind(name), force);
      if (cost === null) line('skip', `not checked: the bonding cost of ${name} — its kind or Force is not in the file`, 'SR3 p.190');
      else spent += cost;
    }
    if (spent > allowed) { ok = false; line('over', `Spell Points: ${spent} spent, ${allowed} allowed — a fetish or exclusive spell costs less, and the file does not say which are`, page); }
    else if (unrated) { ok = false; line('skip', `not checked: Spell Points — ${unrated} spell(s) have no Force in the file (${spent} of ${allowed} counted)`, page); }
    if (ok) passed.push(`Spell Points ${spent}/${allowed}`);
  },

  _money(c) {
    const { cj, line, passed } = c;
    if (cj?.purseIsNet) { line('skip', 'not checked: money — the file carries the purse as it is now, not the creation budget', 'SR3 p.60'); return; }
    let budget = 0;
    if (c.tables) budget = PRIORITY.resources[cj?.priorities?.Resources] ?? 0;
    else if (c.method === 'points') budget = num(cj?.chargenCash);   // the file's own starting sum: Resources are bought with Building Points
    else return;
    if (!budget) { line('skip', 'not checked: money — the file has no Resources priority or starting sum', 'SR3 p.54'); return; }
    const unpriced = [...list(cj?.gear), ...list(cj?.cyberware), ...list(cj?.bioware)].filter(r => !has(r?.Cost ?? r?.cost)).length;
    if (unpriced) line('skip', `not checked: the price of ${unpriced} item(s) with none in the file — the total may be low`, 'SR3 p.60');
    const s = NullsheenChargen.spent(cj);
    const sum = `gear, ware and lifestyle ${yen(s.gear)}, contacts by the book ${yen(s.contacts)}${s.spellPoints ? `, Spell Points ${yen(s.spellPoints)}` : ''}`;
    const left = budget - s.total;
    if (left < 0) line('over', `Money: ${yen(s.total)} spent of ${yen(budget)}, ${yen(-left)} over (${sum})`, 'SR3 p.60; contacts p.61');
    else passed.push(`money ${yen(s.total)} of ${yen(budget)}, ${yen(left)} left (${sum}; starting cash is a tenth of what is left plus 3D6 × 100¥, SR3 p.63)`);
  },

  _edges(c) {
    const { cj, rows, line, passed, kind, edges } = c;
    if (!rows.length) return;
    if (c.method === 'unknown') { line('skip', 'not checked: the balance of Edges and Flaws — it depends on the creation system', 'SRComp p.16'); return; }
    const b = EdgesFlaws.balance(rows, { mode: c.method === 'points' ? 'build' : 'priority' });
    for (const w of b.warnings) line('over', w.replace(/\s*\(SRComp p\.\d+\)\.?$/, ''), 'SRComp p.16');
    // The file does not say who decks or rigs, nor always what an Edge is aimed at: those checks are left to the sheet.
    const odd = EdgesFlaws.checks(rows, { awakened: kind !== 'none', decker: true, rigger: true, metatype: str(cj?.race || 'human') })
      .filter(w => !/: name the /.test(w));
    for (const w of odd) line('look', w.replace(/\s*\(SRComp p\.(\d+)\)\.?$/, ''), `SRComp p.${/SRComp p\.(\d+)/.exec(w)?.[1] ?? 16}`);
    if (edges.unmatched) line('skip', `not checked: ${edges.unmatched} Edge(s) or Flaw(s) not in the book's list are counted at the file's points`, 'SRComp p.16');
    if (!b.warnings.length && !odd.length) passed.push(`Edges and Flaws (+${b.edges} / ${b.flaws})`);
  },

  _tradition({ ctx, line, kind }) {
    if (str(ctx.tradition).trim() && ctx.tradition !== 'Somatic') return;
    if (kind === 'magicianAdept') line('look', 'No tradition in the file: a magician adept chooses shamanic or hermetic', 'MitS p.22');
    else if (kind === 'full' || kind === 'aspected') line('look', 'No tradition chosen: a magician follows the shamanic or the hermetic tradition', 'SR3 p.55');
  },

  _language(c) {
    const langs = c.of('skill').filter(s => s.system?.skillType === 'language' && !/read\s*\/?\s*write/i.test(s.name));
    if (!langs.length) { c.line('over', 'No Language Skill: every character knows at least one language', 'SR3 p.59'); return; }
    const best = Math.max(...langs.map(s => num(s.system.rating)));
    if (best < 3) c.line('look', `No language looks like a native one (the best is ${best})`, 'SR3 p.59');
    else c.passed.push('a language');
  },

  _guns(c) {
    const map = c.ctx.weaponSkills ?? {};
    const guns = c.of('firearm');
    if (!guns.length) return;
    const all = [...new Set(Object.values(map).map(v => v.skill))];
    const skills = c.of('skill').filter(s => num(s.system?.rating) > 0);
    const seen = new Set();
    let ok = true;
    for (const g of guns) {
      if (seen.has(g.name)) continue;
      seen.add(g.name);
      const code = Shotgun.skillCode(g.system ?? {}) ?? (str(g.system?.category) || /\(([^)]+)\)/.exec(g.name)?.[1]);
      const wanted = map[code]?.skill;
      if (!wanted) { ok = false; c.line('skip', `not checked: the skill for ${g.name} — its weapon category is not known`, 'SR3 p.86'); continue; }
      if (WeaponSkill.find(skills, wanted, all)) continue;
      ok = false;
      const near = skills.filter(s => GUN_SKILLS.some(n => WeaponSkill.fits(s.name, n, all)))
        .sort((x, y) => num(y.system.rating) - num(x.system.rating))[0];
      c.line('look', `${g.name}: no ${wanted} skill — ${near ? `the nearest they have is ${near.name} ${num(near.system.rating)}` : 'they have no gun skill at all'}`, 'SR3 p.84');
    }
    if (ok) c.passed.push('a skill for every gun');
  },

  /** Does this ammunition item go into one of the guns or bows? */
  _fitsSome(ammo, guns) {
    const sys = ammo.system ?? {};
    const special = WEAPON_SPECIFIC.find(w => w.box.test(str(ammo.name)));
    const mech = str(sys.loadMechanism).toLowerCase();
    return guns.some(g => {
      if (special) return special.gun.test(g.name);
      if (mech === 'arrow' || mech === 'bolt') return g.nocks === mech;
      if (g.nocks) return false;
      if (sys.countedIn !== 'reloads') return true;   // loose rounds load into any firearm (SR3 p.280)
      const size = num(sys.roundsPerReload);
      if (!g.capacity.length || !size) return true;
      return g.capacity.some(cap => cap.size === size && (!mech || cap.mech === mech));
    });
  },

  _ammo(c) {
    const ammo = c.of('ammunition');
    if (!ammo.length) return;
    const guns = c.of('firearm').map(g => ({ name: g.name, capacity: AmmoStock.capacities([g.system?.ammunition]) }));
    for (const b of c.of('projectile')) {
      const cat = str(b.system?.category);
      if (/^bow$/i.test(cat)) guns.push({ name: b.name, capacity: [], nocks: 'arrow' });
      else if (/CB$/i.test(cat)) guns.push({ name: b.name, capacity: [], nocks: 'bolt' });
    }
    // A built-in or home-made gun is in the file without a magazine to compare.
    for (const w of list(c.cj?.cyberware)) if (/cyber\s*weapon/i.test(str(w?.Type)) && /gun|pistol|smg|rifle|taser|launcher/i.test(str(w?.Name))) guns.push({ name: str(w?.Name), capacity: [] });
    for (const w of list(c.cj?.customWeapons)) guns.push({ name: str(w?.name ?? w?.Name), capacity: [] });
    const vehicles = list(c.cj?.vehicles).length + list(c.cj?.drones).length;
    const lost = ammo.filter(a => !CreationCheck._fitsSome(a, guns));
    for (const a of lost) c.line('look', `${a.name} fits no gun or bow they own${vehicles ? ' (a vehicle weapon is not checked)' : ''}`, 'SR3 p.281');
    if (!lost.length) c.passed.push('ammunition');
  },

  /** The report's card, every name escaped. `result` = `check()`'s. */
  html(result, name) {
    const part = (severity, title) => {
      const rows = result.lines.filter(l => l.severity === severity);
      return rows.length ? `<p><strong>${title}</strong></p><ul>${rows.map(l => `<li>${esc(l.text)}${l.page ? ` <em>(${esc(l.page)})</em>` : ''}</li>`).join('')}</ul>` : '';
    };
    const body = part('over', 'Over the limit') + part('look', 'Worth a look') + part('skip', 'Not checked');
    return `<div class="sr3e-creation-check"><h3>Creation check: ${esc(name)}</h3>${body || '<p>Nothing over a limit, and nothing to look at.</p>'}`
      + (result.passed.length ? `<p><strong>Within the book:</strong> ${esc(result.passed.join('; '))}.</p>` : '')
      + '</div>';
  },

  /** One line for the pop-up beside the card. */
  brief(result) {
    const n = s => result.lines.filter(l => l.severity === s).length;
    if (!n('over') && !n('look')) return 'Creation check: nothing over a limit — see the card in chat.';
    return `Creation check: ${n('over')} over the limit, ${n('look')} worth a look — see the card in chat.`;
  },
};

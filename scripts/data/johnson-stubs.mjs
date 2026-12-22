/**
 * The Little Black Book contacts' compound gear stubs, split or retyped · TODO 326. **Pure — no Foundry.**
 *
 * TODO 86 left one `gear` item naming several things. One table, two users: `tools/split-johnson-stubs.mjs` corrects
 * `packs-src`, and the 0.10.0 migration corrects contacts already in a world. Book: Mr. Johnson's Little Black Book
 * (LBB) printed page, per row.
 *
 *  · `metamagic` — the stub is not gear: the actor's `initiateGrade` and `metamagic` list are how this system
 *    records it (MitS techniques; Psychometry is State of the Art 2063 p.49).
 *  · `split`     — real gear, replaced by copies of the system's own pack entries.
 *                  A contact may have several; each is all or nothing on its own.
 *  · `note`      — a category, not an item: it stays plain `gear` with a short GM note.
 *  · `magic`     — Magic Type, tradition and totem, only where the printed entry says them. BLANK fields only.
 *
 * The Trid Pirate's cyberware (LBB p.42) is Cybereyes, not cyberears, plus a cyberarm. Swapping it changes no
 * Essence: only a contact with a RECORDED `essence.lost` is touched, and the writes carry `sr3eDataFix`, so
 * sr3e.js neither deepens that figure nor records an Essence hole.
 *
 * Goggles (low-light, thermographic) is NOT here: TODO 86 already made it the pack's single item (SR3 p.290).
 *
 * ⚠ **The migration OVERWRITES and removes, and argues for it:** only a stub that is still exactly what the pack
 *   shipped (name, type, numbers, no text of its own, stock picture, not worn or stored) is touched. A GM's edit
 *   of any of those keeps the stub as it is, and the actor's Initiate Grade or metamagic already set are never
 *   overwritten. Replacements are copied from the CORRECTED pack contact; if one is missing, nothing is removed.
 */
import { CONTACTS_PACK } from './johnson-gear-fixes.mjs';
import { isStockImage } from './item-icons.mjs';

const SYS = 'The2ndChumming3e';

/** `[pack, id]` of each replacement, and the name it takes on the contact (null = the pack's). */
export const REPLACEMENTS = {
  'Light Security Armor': { pack: 'sr3e-sr3-armor', id: 'sr3e-armor-0238' },
  'Security Helmet':      { pack: 'sr3e-sr3-armor', id: 'sr3e-armor-0241' },
  'CMT Avatar (with vidlink display)': { pack: 'sr3e-sr3-odm-cyberdecks', id: '4395bb98525735fa' },
  'Electronic Shop':      { pack: 'sr3e-sr3-gear', id: '917a5af8359533e6' },
  'Eyes, Cyber Replacement': { pack: 'sr3e-sr3-cyberware', id: 'sr3e-cyberware-0410' },
  // `note` is added to the contact's copy: the book's words for this arm, not a separate item.
  'Obvious Cyberarm':     { pack: 'sr3e-sr3-cyberware', id: 'sr3e-cyberware-0635',
    note: { page: 'LBB p.42', text: 'The book lists this cyberarm with electronics tools built in.' } },
};

/** What the old pack shipped on the Trid Pirate where the book prints cybereyes. */
const PIRATE_EARS = { name: 'Ears Cyber Replacement', type: 'cyberware', essenceCost: 0.3, cost: 4000, capacity: 0.5,
  availability: '2/24 hours', bookPage: 'sr3.299', text: 'Holds .5 Essence of ear mods free of Essence cost' };

/** The initiate records. `area` is stored as the sheet stores a centering skill ("Centering: …"). */
const meta = (stub, grade, ...techniques) => ({ stub, grade, techniques });
const centering = skill => ({ key: 'centering', area: `special:${skill}` });

export const STUB_FIXES = [
  { contact: 'Antiquities and Oddities Dealer', id: 'gpA8WF1Kdu5GXDUQ', page: 'LBB p.59',
    metamagic: meta('Metamagic [Initiate Grade 3]: Divining, Masking, Shielding', 3,
      { key: 'divining' }, { key: 'masking' }, { key: 'shielding' }) },
  { contact: 'Hermetic Academic', id: 'UhjHYVx2fmCAgbZA', page: 'LBB p.61',
    magic: { magicTradition: 'Hermetic' },
    metamagic: meta('Metamagic [Initiate Grade 2]: Centering (Incantations), Psychometry', 2,
      centering('Incantations'), { key: 'psychometry' }) },
  { contact: 'Lorekeeper', id: '0ZnsivKcKAAnsgb1', page: 'LBB p.59',
    metamagic: meta('Metamagic [Initiate Grade 2]: Centering (Ancient Languages), Masking', 2,
      centering('Ancient Languages'), { key: 'masking' }),
    note: { name: 'Various Magical Scrolls, Tomes and Writings',
      text: 'A category, not one item. Choose the scrolls and books, and what they are good for.' } },
  { contact: 'Artificer/Enchanter', id: 'i9Xj7a03tQrOWxNE', page: 'LBB p.60',
    metamagic: meta('Metamagic [Initiate Grade 1]: Anchoring', 1, { key: 'anchoring' }) },
  { contact: 'Talislegger', id: '9BdiJphXIGFuZs8e', page: 'LBB p.60',
    metamagic: meta('Metamagic [Initiate Grade 1]: Invoking', 1, { key: 'invoking' }) },
  { contact: 'Cult Member', id: 'OAkZb0VzsiBVAUUw', page: 'LBB p.46',
    note: { name: 'Cult Regalia (clothes, badges of membership, etc.)',
      text: 'A category, not one item. Choose the clothes and badges that mark this cult.' } },
  { contact: 'Gunsmith', id: 'y1NKVzNHEXoUXVuP', page: 'LBB p.58',
    note: { name: 'Firearms Accessories (scopes, barrels, etc.)',
      text: 'A category, not one item. Add real accessories from the packs as the job needs them.' } },
  // "7/6 with helmet, 6/4 without": the suit (6/4) and the Security Helmet (+1/+2), SR3 p.284.
  { contact: 'Corporate Security Guard', id: 'BNFhAogDxlAk3cj5', page: 'LBB p.38',
    split: {
      remove: [
        { name: 'Light Security Armor [helmeted 7/6, unhelmeted 6/4]', type: 'armor', ballistic: 6, impact: 4,
          cost: 7500, availability: '12/10days', streetIndex: '2', bookPage: 'sr3.284', concealability: '-' },
        { name: 'Light Security Armor', type: 'armor', ballistic: 7, impact: 6, cost: 0, availability: '',
          streetIndex: '', bookPage: '', concealability: '' },
      ],
      add: ['Light Security Armor', 'Security Helmet'],
    } },
  // The book's gear line: "CMT Avatar with vidlink display, electronics shop". Its cyberware line: "Cyberarm with
  // electronics tools, Cybereyes (…)".
  { contact: 'Trid Pirate', id: '6vxWCIyiUQ7PDA9c', page: 'LBB p.42',
    split: [{
      remove: [{ name: 'CMT Avatar (with vidlink display, electronics tools)', type: 'gear' }],
      add: ['CMT Avatar (with vidlink display)', 'Electronic Shop'],
    }, {
      essence: true,
      remove: [PIRATE_EARS],
      add: ['Eyes, Cyber Replacement', 'Obvious Cyberarm'],
    }] },
  { contact: 'Parasecurity Expert', id: 'JaY2wBr97Xu1JdNC', page: 'LBB p.39', magic: { magicType: 'Conjurer' } },
  { contact: 'Triad Member', id: 'TljlYTW1J7Yzv8yO', page: 'LBB p.54',
    magic: { magicType: 'Adept', magicTradition: 'Somatic' } },
  { contact: 'Paramed Shaman', id: 'k7VeWlTwyxBNtoSJ', page: 'LBB p.66',
    magic: { magicTradition: 'Shamanic', magicTotem: 'Bear' } },
];

export const noteHtml = (fix, text) => `<p>GM note (${fix.page.replace('LBB', 'Little Black Book')}): ${text}</p>`;

/** Text the GM or the pack wrote, with the system's own generated notes and the markup taken out. */
const ownText = html => String(html ?? '')
  .replace(/<div class="sr3e-(?:gear|vm|ware)-note">[\s\S]*?<\/div>/g, '')
  .replace(/<[^>]*>|&nbsp;/g, '').trim();

const blank = v => v === undefined || v === null || v === '';
const zero = v => !Number(v);

export const JohnsonStubs = {
  /** The table entry for this actor, or null. `_stats.compendiumSource` first, else an NPC of that exact name. */
  entryFor(actor) {
    const src = String(actor?._stats?.compendiumSource ?? '');
    const bySource = STUB_FIXES.find(c => src.endsWith(`${CONTACTS_PACK}.Actor.${c.id}`));
    if (bySource) return bySource;
    if (src && !src.includes(CONTACTS_PACK)) return null;   // copied from something else entirely
    return actor?.type === 'npc' ? (STUB_FIXES.find(c => c.contact === actor.name) ?? null) : null;
  },

  /** Is this item still the stub as shipped? `want` = `{ name, type, …armour numbers }`. */
  untouched(item, want) {
    if (!item || item.name !== want.name || item.type !== (want.type ?? 'gear')) return false;
    const s = item.system ?? {};
    if (!isStockImage(item.img)) return false;
    if (Object.keys(item.flags?.[SYS] ?? {}).some(k => item.flags[SYS][k])) return false;   // worn, stored…
    if ([...(item.effects ?? [])].length) return false;
    if (![want.text ?? '', ''].includes(ownText(s.description)) || ownText(s.notes)) return false;
    if (!zero(s.rating) || !zero(s.weight) || !blank(s.modFor)) return false;
    if (item.type === 'cyberware') return JohnsonStubs.stockImplant(s, want);
    if (item.type === 'armor') {
      return ['ballistic', 'impact', 'cost'].every(k => Number(s[k] ?? 0) === want[k])
        && ['availability', 'streetIndex', 'bookPage', 'concealability'].every(k => String(s[k] ?? '') === want[k])
        && ![...(s.installed ?? [])].length;
    }
    return Number(s.quantity ?? 1) === 1 && zero(s.cost) && zero(s.focusForce)
      && ['category', 'concealability', 'availability', 'legality', 'streetIndex', 'bookPage', 'mount', 'focusKind', 'focusFor']
        .every(k => blank(s[k]));
  },

  /** An implant's own numbers as shipped: not regraded, worn, stressed, filled or given a bonus. */
  stockImplant(s, want) {
    return ['essenceCost', 'cost', 'capacity'].every(k => Number(s[k] ?? 0) === want[k])
      && ['availability', 'bookPage'].every(k => String(s[k] ?? '') === want[k])
      && ['', 'Standard'].includes(s.grade ?? '') && !s.essenceSlot && zero(s.stress) && zero(s.integrity)
      && [...(s.installed ?? [])].length === 0 && [...(s.modifiers ?? [])].length === 0
      && ['mods', 'improvedSkillName', 'improvedSkillCategory', 'bonusImpact', 'bonusBallistic'].every(k => blank(s[k]))
      && ['Bod', 'Qui', 'Str', 'Cha', 'Int', 'Wil', 'Rea', 'InitDice'].every(k => zero(s[`bonus${k}`]));
  },

  /** Is the contact's Essence a recorded figure? Without one it is summed from the implants, which a swap would change. */
  essenceRecorded(actor) {
    const lost = actor?.system?.attributes?.essence?.lost;
    return lost !== undefined && lost !== null;
  },

  /** Would adding `name` double something there? Any full cyberarm counts for the arm. */
  has(list, name) {
    const arm = /(obvious|synthetic) cyberarm/i;
    return list.some(i => i.name === name || (arm.test(name) && arm.test(i.name)));
  },

  /** The magic fields to fill, or null. One field the GM set differently leaves them all. */
  magicUpdate(actor, magic) {
    const sys = actor?.system ?? {};
    const fields = Object.entries(magic ?? {});
    if (fields.some(([k, v]) => !blank(sys[k]) && sys[k] !== v)) return null;
    const out = Object.fromEntries(fields.filter(([k]) => blank(sys[k])).map(([k, v]) => [`system.${k}`, v]));
    return Object.keys(out).length ? out : null;
  },

  /** Armour worn through the old single-piece field is in use, so it is not removed. */
  equippedId(actor) { return actor?.system?.equippedArmor || null; },

  /** All or nothing: a split that removes only half a suit would leave the GM a contradiction. */
  complete(found) { return found.every(Boolean); },

  /** The same techniques at the same grade: a run that wrote the actor and failed before removing the stub. */
  recorded(grade, known, fix) {
    const keys = list => list.map(t => t.key).sort().join();
    return grade === fix.grade && keys(known) === keys(fix.techniques);
  },

  /** The category stub still to be noted, or undefined: only an untouched one, so a GM's text is never written over. */
  noteStub(list, name) { return list.find(i => JohnsonStubs.untouched(i, { name })); },

  /** The copies of the corrected pack contact's items to create, or null if any is missing (then nothing is removed). */
  copies(src, names) {
    const out = [];
    for (const name of names) {
      const it = [...(src?.items ?? [])].find(i => i.name === name);
      if (!it) return null;
      const data = typeof it.toObject === 'function' ? it.toObject() : structuredClone(it);
      delete data._id;
      out.push(data);
    }
    return out;
  },

  /** The initiate update for an actor: `{ update }` to write, `{ done: true }` already there, or null (GM's own). */
  initiation(actor, fix) {
    const sys = actor?.system ?? {};
    const grade = Number(sys.initiateGrade ?? 0);
    const known = [...(sys.metamagic ?? [])];
    if (grade === 0 && !known.length) {
      return { update: {
        'system.initiateGrade': fix.grade,
        'system.metamagic': fix.techniques.map(t => ({ key: t.key, grade: 0, via: '', area: t.area ?? '' })),
      } };
    }
    return JohnsonStubs.recorded(grade, known, fix) ? { done: true } : null;
  },

  /**
   * What to change on one contact: `{ actorUpdate, updates, deletes, adds: [name] }`, or null.
   * `items` = the actor's items (`{ id|_id, name, type, system }`).
   */
  plan(actor, items = actor?.items ?? []) {
    const e = JohnsonStubs.entryFor(actor);
    if (!e) return null;
    const list = [...items].filter(i => i.type !== 'skill');
    const idOf = i => i.id ?? i._id;
    const updates = [], deletes = [], adds = [];
    let actorUpdate = null;
    const equipped = JohnsonStubs.equippedId(actor);

    if (e.metamagic) {
      const stub = list.find(i => JohnsonStubs.untouched(i, { name: e.metamagic.stub }));
      const state = stub && JohnsonStubs.initiation(actor, e.metamagic);
      if (state) {
        actorUpdate = state.update ?? null;
        deletes.push(idOf(stub));
      }
    }
    for (const split of [e.split ?? []].flat()) {
      if (split.essence && !JohnsonStubs.essenceRecorded(actor)) continue;
      const found = split.remove.map(w => list.find(i => idOf(i) !== equipped && JohnsonStubs.untouched(i, w)));
      if (JohnsonStubs.complete(found)) {
        deletes.push(...found.filter(Boolean).map(idOf));
        const kept = list.filter(i => !deletes.includes(idOf(i)));
        adds.push(...split.add.filter(n => !JohnsonStubs.has(kept, n)));
      }
    }
    const magic = JohnsonStubs.magicUpdate(actor, e.magic);
    if (magic) actorUpdate = { ...actorUpdate, ...magic };
    if (e.note) {
      const stub = JohnsonStubs.noteStub(list, e.note.name);
      if (stub) updates.push({ _id: idOf(stub), 'system.description': noteHtml(e, e.note.text) });
    }
    return actorUpdate || updates.length || deletes.length || adds.length
      ? { actorUpdate, updates, deletes, adds } : null;
  },

  /**
   * The migration's `fixActorItems` hook: writes the actor's fields itself (so a stub is never removed before its
   * Initiate Grade is recorded), then returns `{ updates, deletes, creates, options }` or null. Replacements are copied from the
   * corrected pack contact; if any is missing, that contact's stubs are all left. Idempotent.
   */
  async migrate(actor, fetchPackActor = id => globalThis.game?.packs?.get(`${SYS}.${CONTACTS_PACK}`)?.getDocument(id)) {
    const p = JohnsonStubs.plan(actor);
    if (!p) return null;
    const creates = p.adds.length
      ? JohnsonStubs.copies(await fetchPackActor(JohnsonStubs.entryFor(actor).id), p.adds) : [];
    if (!creates) return null;
    if (p.actorUpdate) {
      await actor.update(p.actorUpdate, { ledgerReason: 'Migration 0.10.0: Little Black Book contact corrections (TODO 326)' });
    }
    // `sr3eDataFix`: a data correction, not surgery — no Essence ratchet and no Essence hole (sr3e.js's item hooks).
    return { updates: p.updates, deletes: p.deletes, creates, options: { sr3eDataFix: true } };
  },
};

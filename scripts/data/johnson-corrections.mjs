/**
 * The Little Black Book contacts corrected against the printed pages (LBB pp.38-68), 2026-12-25. **Pure — no Foundry.**
 *
 * One table, two users: it was applied to `packs-src`, and the 0.10.0 migration corrects contacts already in a world.
 * Items the book prints and the pack lacked are in `add`; the migration copies them from the CORRECTED pack contact.
 *
 *  · `attrs`  — the pack held the bracketed (augmented) figure as the base while the ware adds the bonus again. `needs` is
 *               the bonus the actor's own cyberware / bioware must still give, else the base is left (it is then right).
 *  · `items`  — `{ name, type, when, set, spec }`: the item of that exact name and type, only while every `when` field
 *               still holds the shipped value. A skill whose rating the GM changed gets the new NAME only: a gun looks its
 *               skill up by name, so a raised "Pistol" was left defaulting to Quickness (found 2026-12-28).
 *  · `remove` — `{ name, type, when }`: same test.
 *  · `add`    — `[type, name]`: only when the contact has nothing of that type and name.
 *
 * ⚠ **The migration OVERWRITES and removes, and argues for it:** each change applies only while the copy still holds exactly
 *   what the old pack shipped, on a contact whose compendiumSource names the pack entry (else an NPC of its exact name).
 *
 * Left as they are on purpose: the Talislegger's Karma Pool 4 (p.60 prints no Dice Pools line; TODO 84 recorded the figure
 * as a judgement), and the High Stakes Negotiator's "Street 5" under Etiquette 6 (p.56; a specialisation below its base).
 */
import { CONTACTS_PACK } from './johnson-gear-fixes.mjs';

const SYS = 'The2ndChumming3e';

const skill = (from, rating, to = from, extra = {}) =>
  ({ name: from, type: 'skill', when: { 'system.rating': rating }, set: { name: to, 'system.skillName': to, ...extra } });
const strength = { 'system.linkedAttribute': 'strength' };
/** A surveillance rating the pack stored as a quantity. */
const rated = (name, quantity, rating) => ({ name, type: 'gear', when: { 'system.quantity': quantity, 'system.rating': null },
  set: { name: `${name} [Rating ${rating}]`, 'system.quantity': 1, 'system.rating': rating } });
const rename = (name, to, type = 'gear') => ({ name, type, when: {}, set: { name: to } });
const force = (name, n) => ({ name, type: 'spell', when: { 'system.force': 0 }, set: { 'system.force': n } });
const power = (name, when, set) => ({ name, type: 'adeptpower', when, set });
const knows = (...names) => names.map(n => ['skill', n]);
const att = (key, from, to, needs) => ({ key, from, to, needs });

export const CORRECTIONS = [
  { contact: 'Corporate Security Guard', id: 'BNFhAogDxlAk3cj5', page: 'LBB p.38', add: [['medical', 'Medkit']] },
  { contact: 'Supply Sergeant', id: 'qOL3jvPrikd5An3y', page: 'LBB p.39', items: [skill('Assault Rifle', 4, 'Assault Rifles')] },
  { contact: 'Mercenary', id: 'b6lYBmECTs8jtKHL', page: 'LBB p.40',
    attrs: [att('body', 7, 6, ['bonusBod', 1]), att('quickness', 6, 4, ['bonusQui', 2]), att('strength', 7, 5, ['bonusStr', 2])] },
  { contact: 'Security Rigger', id: 'IknZhjbhtsmRfTHE', page: 'LBB p.40',
    items: [rename('Pocket Secretary / Database of Runners', 'Pocket Secretary')] },
  { contact: 'Sleazy Tabloid Reporter', id: 'iSnbkIgiqhed9M7K', page: 'LBB p.41',
    items: [rated('Shotgun Microphone', 4, 4), rated('Dataline Tap', 5, 5), rated('Tracking Signal and Locator', 4, 4)],
    add: [['gear', 'Micro-camcorder [Rating 4]']] },
  { contact: 'Earnest Muckraker', id: 'rZvnofVa9YtF5AGO', page: 'LBB p.42',
    items: [rated('Shotgun Microphone', 1, 4), rated('Micro-recorder', 5, 5), rated('Micro-transceiver', 3, 3)],
    add: [['cyberware', 'Ears Cyber Replacement'], ['cyberware', 'Ear Hearing Amplification'],
      ['cyberware', 'Ear Recorder'], ['cyberware', 'Sound Filter']] },
  { contact: 'Club Hopper', id: 'GYTt86WFUcPhaeTa', page: 'LBB p.43',
    items: [skill('Accounting (or other appropriate profes- sional skill)', 3, 'Accounting (or other appropriate professional skill)')] },
  { contact: 'Simsense Star', id: 'rpxXt0N3xAUA4MbU', page: 'LBB p.43',
    items: [{ name: 'SimLink Simrig [1]', type: 'cyberware', when: { 'system.rating': 1, 'system.cost': 80000 },
      set: { name: 'SimLink Simrig [8]', 'system.rating': 8, 'system.cost': 150000 } }] },
  { contact: 'Ork Nation Organizer', id: 'K7iNkwexmt89TB3u', page: 'LBB p.44', items: [rated('Micro-transceiver', 3, 4)] },
  { contact: 'Terrorist', id: '6bktOJD4XNkiYpqW', page: 'LBB p.46', items: [skill('Assault Rifle', 6, 'Assault Rifles')] },
  { contact: 'Freedom Fighter', id: 'oETiCqM9UZymWdxs', page: 'LBB p.46',
    attrs: [att('quickness', 5, 3, ['bonusQui', 2])], add: [['gear', 'Survival Kit']] },
  { contact: 'Mr. Fix-It', id: 'uMiGWAP42oex9rPw', page: 'LBB p.48', items: [skill('Throwing', 5, 'Throwing Weapons', strength)] },
  { contact: 'Corp Bodyguard', id: 'DgWqCefrFmAodnTC', page: 'LBB pp.48-49',
    items: [skill('SMG', 6, 'Submachine Guns'), skill('Throwing', 6, 'Throwing Weapons', strength)] },
  { contact: 'Corp Decker', id: 'XOLmdhzKWv8IX1pe', page: 'LBB p.49',
    items: [{ name: 'Data Compactor [2]', type: 'cyberware', when: { 'system.rating': 2, 'system.essenceCost': 0.15, 'system.cost': 19000 },
      set: { name: 'Data Compactor [4]', 'system.rating': 4, 'system.essenceCost': 0.25, 'system.cost': 38000 } }] },
  { contact: 'Corp Scientist', id: 'E75RdSBD50bLjG7W', page: 'LBB p.49', add: knows('[Relevant Related Field]') },
  { contact: 'Tamanous Member', id: 'U7hLBhYLaMu45UkI', page: 'LBB p.51',
    items: [rename('Pocket Secretary / Database of Parts', 'Pocket Secretary')] },
  { contact: 'Street Vendor', id: 'EWjdPB35st93LwNI', page: 'LBB p.52', items: [skill('Pistol', 2, 'Pistols')] },
  // Essence prints as "5Z"; the block has no Dice Pools line, so no Karma Pool.
  { contact: 'Ghoul (Human Ghoul)', id: 'ZAYOZptSrv7kUZ1e', page: 'LBB p.52', essenceLost: 1,
    karma: { from: 1, to: 0, note: ' Karma Pool 1.' } },
  { contact: 'Yakuza Elder', id: 'wVjquKkp9WRbtIL9', page: 'LBB p.53',
    items: [rename('Ceremonial Katana (traditional Japanese clothing style)', 'Ceremonial Katana'),
      { name: 'Etiquette', type: 'skill', when: { 'system.rating': 5 }, spec: { name: 'Corporate', from: 2, to: 0 } }],
    add: [['gear', 'Tres Chic Clothing (traditional Japanese and corporate style)']] },
  { contact: 'Ambitious Mafia Lieutenant', id: 'UPEylREjjKD6B7xV', page: 'LBB p.54',
    items: [skill('SMG', 5, 'Submachine Guns'), skill('Pistol', 5, 'Pistols'), skill('Shotgun', 3, 'Shotguns')] },
  { contact: 'Triad Member', id: 'TljlYTW1J7Yzv8yO', page: 'LBB p.54',
    items: [
      skill('Throwing', 4, 'Throwing Weapons', strength),
      skill('Polearms/Staffs', 5, 'Pole Arms', strength),
      skill('Triad Signs 4 Adept Powers: Great Leap', 2, 'Triad Signs', { 'system.rating': 4 }),
      power('Improved Reflexes', { 'system.level': 1, 'system.bonusRea': 0, 'system.bonusInitDice': 0 },
        { 'system.level': 2, 'system.hasLevels': false, 'system.bonusRea': 4, 'system.bonusInitDice': 2, 'system.mods': '+4RCT,+2INI' }),
      power('Improved Physical Attribute (Quickness)', { 'system.bonusQui': 0 },
        { 'system.hasLevels': true, 'system.bonusQui': 1, 'system.mods': '+1QCK' }),
      power('Killing Hands', {}, { name: 'Killing Hands STR(Medium)' }),
    ],
    remove: [{ name: 'Improved Reflexes', type: 'skill', when: { 'system.rating': 2 } },
      { name: 'Mystic Armor', type: 'skill', when: { 'system.rating': 3 } }] },
  { contact: 'Family Member', id: 'zkYoNlI3grTYkC26', page: 'LBB pp.54-55', items: [skill('Pistol', 2, 'Pistols')] },
  { contact: 'Talent Scout', id: 'a2hy3yS7zpRRcNmv', page: 'LBB p.57', items: [skill('Pistol', 5, 'Pistols')] },
  { contact: 'Troll Street Dealer', id: 'qxq5dnZ1ybETg2CL', page: 'LBB p.57', items: [skill('Assault Rifle', 6, 'Assault Rifles')] },
  { contact: 'ID Manufacturer', id: '2jURt6imZxENHGtX', page: 'LBB p.57', items: [skill('Shotgun', 4, 'Shotguns')] },
  { contact: 'Lorekeeper', id: '0ZnsivKcKAAnsgb1', page: 'LBB p.59', add: knows('Talismongering') },
  { contact: 'Antiquities and Oddities Dealer', id: 'gpA8WF1Kdu5GXDUQ', page: 'LBB p.60', add: knows('Talismongering') },
  { contact: 'Artificer/Enchanter', id: 'i9Xj7a03tQrOWxNE', page: 'LBB p.60',
    items: [force('Clean Air (F4)', 4), force('Use Smithing (F6)', 6)], add: knows('Woodworking') },
  { contact: 'Talislegger', id: '9BdiJphXIGFuZs8e', page: 'LBB pp.60-61',
    items: [force('Clean Water (F4)', 4)], add: knows('Talismongering') },
  // M prints "6 (7)": Magic 6, and the Power Focus the contact carries is the 7.
  { contact: 'Wiz Kid Ganger', id: 'n8sEdmrXXrdH0oK4', page: 'LBB p.61',
    attrs: [att('magic', 7, 6)],
    items: [{ name: 'Power Focus (Rating 1)', type: 'gear', when: { 'system.focusActive': false }, magicWas: 7,
      set: { 'system.focusActive': true, [`flags.${SYS}.bonded`]: true } }] },
  { contact: 'Hermetic Academic', id: 'UhjHYVx2fmCAgbZA', page: 'LBB p.61',
    items: [{ name: 'Hermetic Library', type: 'gear', when: { 'system.rating': null },
      set: { name: 'Hermetic Library (Rating 7)', 'system.rating': 7 } }] },
  { contact: 'Highway Patrol', id: 'jAqRwHXJihqCkeUX', page: 'LBB p.62', items: [skill('SMG', 5, 'Submachine Guns')] },
  { contact: 'DocWagon Paramedic', id: 'evde7uJkZD9DBlpe', page: 'LBB p.65', items: [skill('Pistol', 2, 'Pistols')] },
  { contact: 'Elite Black Clinic Cybersurgeon', id: 'pP0slyC5QO1ul8kq', page: 'LBB p.65',
    attrs: [att('intelligence', 7, 6, ['bonusInt', 1])] },
  // The coat prints [4/2] and shipped as plain gear, so it gave no armour.
  { contact: 'Firefighter', id: '5l10yIunpBTTxUrk', page: 'LBB pp.66-67',
    items: [skill('Polearms/Staffs', 4, 'Pole Arms', strength)],
    remove: [{ name: 'Fire-resistant Coat (6 Points Fire Resistance)', type: 'gear', when: {} }],
    add: [['armor', 'Fire-resistant Coat (6 Points Fire Resistance)']] },
  { contact: 'Taxi Driver', id: '0yhDmnZRQKj25SJW', page: 'LBB p.67',
    items: [{ name: 'Radio', type: 'gear', when: { 'system.rating': null }, set: { name: 'Radio [Rating 3]', 'system.rating': 3 } }] },
  { contact: 'City Services Worker', id: 'ppuq7ZVD1W4j62Be', page: 'LBB pp.67-68',
    add: knows('[Specialty Skill (Electrical Systems, Sewers, etc.)]', 'City Knowledge', 'Combat Biker', 'Gang Territories',
      'Horror Trids') },
];

const read = (doc, path) => path.split('.').reduce((o, k) => o?.[k], doc);
/** A blank field reads as the blank the pack ships: null rating, force 0, unticked box. */
const same = (actual, want) => (want === null ? actual === null || actual === undefined || actual === ''
  : want === 0 || want === false ? !actual
    : actual === want);
const matches = (item, rule) => item.type === rule.type && item.name === rule.name
  && Object.entries(rule.when ?? {}).every(([k, v]) => same(read(item, k), v));
const lower = s => String(s).toLowerCase();

export const JohnsonCorrections = {
  /** The table entry for this actor, or null. `_stats.compendiumSource` first, else an NPC of that exact name. */
  entryFor(actor) {
    const src = String(actor?._stats?.compendiumSource ?? '');
    const bySource = CORRECTIONS.find(c => src.endsWith(`${CONTACTS_PACK}.Actor.${c.id}`));
    if (bySource) return bySource;
    if (src && !src.includes(CONTACTS_PACK)) return null;
    return actor?.type === 'npc' ? (CORRECTIONS.find(c => c.contact === actor.name) ?? null) : null;
  },

  /** What the actor's own implants give for one bonus field. */
  bonus(items, field) {
    return items.filter(i => i.type === 'cyberware' || i.type === 'bioware')
      .reduce((n, i) => n + (Number(i.system?.[field]) || 0), 0);
  },

  /** The actor's own fields to write, or null. */
  actorUpdate(actor, entry, items) {
    const sys = actor?.system ?? {};
    const out = {};
    for (const a of entry.attrs ?? []) {
      if (sys.attributes?.[a.key]?.base !== a.from) continue;
      if (a.needs && JohnsonCorrections.bonus(items, a.needs[0]) < a.needs[1]) continue;
      out[`system.attributes.${a.key}.base`] = a.to;
    }
    // A recorded `essence.lost` is the GM's (or an install's); only an unrecorded one with no implants is filled.
    const lost = sys.attributes?.essence?.lost;
    if (entry.essenceLost && (lost === null || lost === undefined) && !items.some(i => i.type === 'cyberware')) {
      out['system.attributes.essence.lost'] = entry.essenceLost;
    }
    if (entry.karma && sys.karmaPool === entry.karma.from) {
      // The note goes too, or a forced re-run of the notes migration would fill the pool back in.
      const notes = String(sys.notes ?? '');
      if (notes.includes(entry.karma.note)) {
        out['system.karmaPool'] = entry.karma.to;
        out['system.notes'] = notes.replace(entry.karma.note, '');
      }
    }
    return Object.keys(out).length ? out : null;
  },

  /** The change to one item, or null. */
  itemUpdate(item, rule, list, actor) {
    const renameOnly = !matches(item, rule) && rule.type === 'skill' && !!rule.set?.name && matches(item, { ...rule, when: {} });
    if (!renameOnly && !matches(item, rule)) return null;
    if (rule.magicWas && actor?.system?.attributes?.magic?.base !== rule.magicWas) return null;
    const to = rule.set?.name;
    if (to && to !== item.name && list.some(i => i.type === item.type && lower(i.name) === lower(to))) return null;
    if (renameOnly) return to !== item.name ? { name: to, 'system.skillName': to } : null;
    const set = { ...rule.set };
    if (rule.spec) {
      const specs = [...(item.system?.specialisations ?? [])].map(s => ({ name: s.name, level: s.level }));
      const spec = specs.find(s => s.name === rule.spec.name && s.level === rule.spec.from);
      if (!spec) return null;
      spec.level = rule.spec.to;
      set['system.specialisations'] = specs;
    }
    return set;
  },

  /**
   * What to change on one contact: `{ actorUpdate, updates, deletes, adds: [[type, name]] }`, or null.
   * `items` = the actor's items (`{ id|_id, name, type, system }`).
   */
  plan(actor, items = actor?.items ?? []) {
    const e = JohnsonCorrections.entryFor(actor);
    if (!e) return null;
    const list = [...items];
    const idOf = i => i.id ?? i._id;
    const updates = [], deletes = [];
    for (const rule of e.items ?? []) {
      for (const item of list) {
        const set = JohnsonCorrections.itemUpdate(item, rule, list, actor);
        if (!set) continue;
        updates.push({ _id: idOf(item), ...set });
        break;
      }
    }
    for (const rule of e.remove ?? []) {
      const item = list.find(i => matches(i, rule));
      if (item) deletes.push(idOf(item));
    }
    const adds = (e.add ?? []).filter(([type, name]) => !list.some(i => i.type === type && lower(i.name) === lower(name)));
    const actorUpdate = JohnsonCorrections.actorUpdate(actor, e, list);
    return actorUpdate || updates.length || deletes.length || adds.length ? { actorUpdate, updates, deletes, adds } : null;
  },

  /** Copies of the corrected pack contact's items, or null if any is missing (then nothing is changed). */
  copies(src, adds) {
    const out = [];
    for (const [type, name] of adds) {
      const it = [...(src?.items ?? [])].find(i => i.type === type && i.name === name);
      if (!it) return null;
      const data = typeof it.toObject === 'function' ? it.toObject() : structuredClone(it);
      delete data._id;
      out.push(data);
    }
    return out;
  },

  /**
   * The migration's `fixActorItems` hook: writes the actor's fields itself, then returns
   * `{ updates, deletes, creates, options }` or null. Idempotent.
   */
  async migrate(actor, fetchPackActor = id => globalThis.game?.packs?.get(`${SYS}.${CONTACTS_PACK}`)?.getDocument(id)) {
    const p = JohnsonCorrections.plan(actor);
    if (!p) return null;
    const creates = p.adds.length
      ? JohnsonCorrections.copies(await fetchPackActor(JohnsonCorrections.entryFor(actor).id), p.adds) : [];
    if (!creates) return null;
    if (p.actorUpdate) {
      await actor.update(p.actorUpdate, { ledgerReason: 'Migration 0.10.0: Little Black Book contacts against the printed pages' });
    }
    // `sr3eDataFix`: a data correction, not surgery — no Essence ratchet and no Essence hole (sr3e.js's item hooks).
    return { updates: p.updates, deletes: p.deletes, creates, options: { sr3eDataFix: true } };
  },
};

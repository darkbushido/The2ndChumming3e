/**
 * Magical Groups · *Magic in the Shadows pp.62-65* (TODO 378). The rules are `scripts/data/magic-group.mjs`; this
 * is the GM window (world setting `magicGroups`), the joining and link tests, leaving, and breaking records.
 * ⚠ Offer, never apply: a test rolls a card and the GM presses the outcome; nothing is deducted or written without
 * a confirm. Explosions (TN 7+) are clicked on the card before the GM answers.
 */
import { MagicGroups } from './data/magic-group.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';
import { GroupFinding, GroupResources, GroupGenerator, GroupDues } from './data/magic-group-resources.mjs';
import { Calendar } from './data/calendar.mjs';

const SYS = 'The2ndChumming3e';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const rid = () => foundry.utils.randomID();
const { DialogV2 } = foundry.applications.api;

export function groupList() { return MagicGroups.list(game.settings.get(SYS, 'magicGroups') ?? []); }
export function groupsOf(actor) { return MagicGroups.memberOf(groupList(), actorRef(actor)); }

async function save(groups) { await game.settings.set(SYS, 'magicGroups', groups); }
async function saveOne(group) {
  const all = groupList();
  const i = all.findIndex(g => g.id === group.id);
  if (i < 0) all.push(group); else all[i] = group;
  await save(all);
}

/** Everyone who could belong: live character/NPC actors with Magic. World-wide on purpose (a roster). */
function candidates() {
  return game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)
    && (a.system.attributes?.magic?.base ?? 0) > 0);
}
const nameOf = ref => actorFrom(ref)?.name ?? '(missing actor)';

/** Record a broken stricture on the member's own sheet. */
export async function recordBreach(actor, groupId, stricture, note = '') {
  const list = [...(actor.system.strictureBreaches ?? []), MagicGroups.breach(groupId, stricture, note)];
  await actor.update({ 'system.strictureBreaches': list });
}

/** Charge Good Karma and nuyen to whoever is paying, with a ledger line and ↺. A sheet without Karma is skipped. */
async function charge(actor, { karma = 0, nuyen = 0, reason }) {
  if (!actor || (!karma && !nuyen)) return;
  const update = {}, was = {};
  if (karma) {
    if (game.sr3e.SR3EActor.hasGoodKarma(actor)) {
      was['system.karma'] = actor.system.karma ?? 0;
      update['system.karma'] = was['system.karma'] - karma;
      if (update['system.karma'] < 0) ui.notifications.warn(`${actor.name} is short of Good Karma — paid anyway, GM's call.`);
    } else ui.notifications.warn(`${actor.name} carries no Good Karma — nothing deducted.`);
  }
  if (nuyen) {
    was['system.nuyen'] = actor.system.nuyen ?? 0;
    update['system.nuyen'] = was['system.nuyen'] - nuyen;
    if (update['system.nuyen'] < 0) ui.notifications.warn(`${actor.name} can't cover the dues — paid anyway, GM's call.`);
  }
  if (Object.keys(update).length) await actor.update(update, { ledgerReason: reason, ledgerRevert: { actor: was } });
}

/** A roll with no personal modifiers: a group's vibes, not one mage's wounds. */
async function plainRoll(actor, dice, tn, label) {
  if (!actor) { ui.notifications.warn('No member actor to roll with — roll at the table.'); return; }
  await actor.rollPool(dice, tn, label, { skipWoundMod: true, skipSustainMod: true, skipSignalMod: true });
}

const say = (content, actor) => ChatMessage.create({ speaker: actor ? ChatMessage.getSpeaker({ actor }) : { alias: 'GM' }, content });

/* ── Edit ────────────────────────────────────────────────────────────── */

async function editGroup(group, { draft = false } = {}) {
  const g = MagicGroups.normalize(group ?? { id: rid(), name: 'New group' });
  const all = candidates();
  // Members the list can't show (no Magic left, a missing actor) must survive a save — `leave` removes them.
  const hidden = g.members.filter(m => !all.some(a => actorRef(a) === m.ref));
  const rows = all.map(a => {
    const ref = actorRef(a), m = MagicGroups.member(g, ref);
    return `<div style="display:flex;gap:8px;font-size:12px">
      <label style="flex:1"><input type="checkbox" class="g-member" value="${ref}" ${m ? 'checked' : ''}/> ${esc(a.name)}</label>
      <label title="Already sworn the oath to this group"><input type="checkbox" class="g-oath" value="${ref}" ${m?.oath ? 'checked' : ''}/> oath</label></div>`;
  }).join('');
  let next = null;
  await DialogV2.wait({
    window: { title: group && !draft ? `Edit — ${g.name}` : 'New magical group' },
    content: `<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;font-size:12px">
        <label>Name</label><input id="g-name" value="${esc(g.name)}"/>
        <label>Type</label><select id="g-type">${MagicGroups.TYPES.map(t => `<option value="${t.key}" ${t.key === g.type ? 'selected' : ''}>${t.label}</option>`).join('')}</select>
        <label>Other members (no sheet)</label><input type="number" id="g-others" min="0" value="${g.others}"/>
        <label>Traditions admitted</label><input type="number" id="g-trad" min="1" value="${g.traditions}"/>
        <label title="Rated like lifestyles (MitS p.64): dues = the level's monthly cost ÷ members">Resource level</label>
        <select id="g-level"><option value="">— not set —</option>${GroupResources.LEVELS.map(l => `<option value="${l.key}" ${l.key === g.level ? 'selected' : ''} title="${esc(l.hint)}">${l.label} (${GroupResources.cost(l.key).toLocaleString('en-US')}¥/month)</option>`).join('')}</select>
        <label title="Leave 0 to use the resource level (÷ members, nothing under a paying patron)">Monthly dues (¥ each; 0 = from the level)</label><input type="number" id="g-dues" min="0" value="${g.dues}"/>
        <label>Next dues due (blank = not billed)</label><input type="datetime-local" id="g-duesat" value="${g.duesDueAt === null ? '' : Calendar.isoInput(g.duesDueAt)}"/>
        <label>Patron</label><label><input type="checkbox" id="g-patron" ${g.patron.on ? 'checked' : ''}/> the group has a patron</label>
        <label>Patron's name</label><input id="g-pname" value="${esc(g.patron.name)}" placeholder="Ares Macrotechnology, the Paladins…"/>
        <label>Kind</label><select id="g-pkind">${GroupResources.PATRON_KINDS.map(k => `<option value="${k.key}" ${k.key === g.patron.kind ? 'selected' : ''} title="${esc(k.hint)}">${k.label}</option>`).join('')}</select>
        <label>Picks up the resources</label><label><input type="checkbox" id="g-ppays" ${g.patron.pays ? 'checked' : ''}/> dues low or none (MitS p.64)</label>
        <label>Services owed</label><input id="g-pserv" value="${esc(g.patron.services)}" placeholder="What the members owe the patron"/>
        <label>Resources (note)</label><input id="g-res" value="${esc(g.resources)}" placeholder="A lodge in the Barrens…"/>
        <label>Notes</label><input id="g-notes" value="${esc(g.notes)}" placeholder="Customs, avatar…"/>
        <label>Magical link</label><label><input type="checkbox" id="g-linked" ${g.linked ? 'checked' : ''}/> established (group initiation costs less)</label>
      </div>
      <div style="margin-top:8px;font-size:11px;color:var(--sr-muted)">STRICTURES (MitS p.63) — changing a linked group's strictures breaks its link</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;font-size:12px">${MagicGroups.STRICTURES.map(s =>
        `<label title="${esc(s.hint)}"><input type="checkbox" class="g-str" value="${s.key}" ${g.strictures.includes(s.key) ? 'checked' : ''}/> ${s.label}${s.group ? ' (group)' : ''}</label>`).join('')}</div>
      <div style="margin-top:8px;font-size:11px;color:var(--sr-muted)">MEMBERS WITH SHEETS</div>
      <div style="max-height:160px;overflow:auto">${rows || '<em style="font-size:12px">No Awakened actors.</em>'}</div>`,
    buttons: [
      { label: 'Save', action: 'ok', default: true, callback: (_e, _b, d) => {
        const el = d.element, v = id => el.querySelector(id)?.value;
        const oath = new Set([...el.querySelectorAll('.g-oath:checked')].map(c => c.value));
        next = MagicGroups.normalize({ ...g,
          name: v('#g-name')?.trim() || g.name, type: v('#g-type'), others: v('#g-others'), traditions: v('#g-trad'),
          dues: v('#g-dues'), resources: v('#g-res'), level: v('#g-level'),
          duesDueAt: v('#g-duesat') ? Calendar.fromDate(v('#g-duesat')) : null,
          patron: { on: el.querySelector('#g-patron')?.checked, name: v('#g-pname'), kind: v('#g-pkind'),
            pays: el.querySelector('#g-ppays')?.checked, services: v('#g-pserv') }, notes: v('#g-notes'), linked: el.querySelector('#g-linked')?.checked,
          strictures: [...el.querySelectorAll('.g-str:checked')].map(c => c.value),
          members: [...hidden, ...[...el.querySelectorAll('.g-member:checked')].map(c => ({ ref: c.value, oath: oath.has(c.value) }))],
        });
        next.founded = g.founded;
      } },
      { label: 'Cancel', action: 'cancel' },
    ],
  });
  if (!next) return;
  if (MagicGroups.strictureChangeBreaksLink(g, next) && next.linked) {
    let breakIt = false;
    await DialogV2.wait({
      window: { title: 'Strictures changed' },
      content: `<p style="font-size:12px">A group that changes its strictures loses its magical link and must forge a new one (MitS p.62).</p>`,
      buttons: [
        { label: 'Mark the link broken', action: 'break', default: true, callback: () => { breakIt = true; } },
        { label: 'Keep the link (GM call)', action: 'keep' },
      ],
    });
    if (breakIt) next.linked = false;
  }
  await saveOne(next);
}

/* ── Joining (p.65) ──────────────────────────────────────────────────── */

async function joinGroup(group) {
  const all = candidates().filter(a => !MagicGroups.member(group, actorRef(a)));
  const payers = candidates();
  if (!all.length) { ui.notifications.warn('No Awakened actor left to apply.'); return; }
  const skillRating = a => Math.max(0, ...a.items.filter(i => i.type === 'skill'
    && String(i.system.category ?? '').trim().toLowerCase() === 'magical skills').map(i => int(i.system.rating)));
  const dice = a => Math.max(skillRating(a), a.system.attributes?.magic?.value ?? 0);
  const opts = list => list.map(a => `<option value="${actorRef(a)}">${esc(a.name)}</option>`).join('');
  let choice = null;
  await DialogV2.wait({
    window: { title: `Join ${group.name}` },
    content: `<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;font-size:12px">
        <label>Applicant</label><select id="j-who">${opts(all)}</select>
        <label>Lost Magic with no geas</label><input type="number" id="j-lost" min="0" value="0"/>
        <label>3 Karma paid by</label><select id="j-karma">${opts(payers)}</select>
        <label>First month's dues (${MagicGroups.duesOf(group)}¥) paid by</label><select id="j-dues">${opts(payers)}</select>
      </div>
      <div id="j-info" style="font-size:12px;margin:8px 0"></div>
      <button type="button" id="j-roll">🎲 Roll admission</button>
      <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">One success admits (MitS p.65). Nearly every group refuses a burnout magician. A refused application costs nothing here — charge by hand if the table wants.</div>`,
    buttons: [
      { label: 'Admit', action: 'admit', default: true, callback: (_e, _b, d) => { choice = read(d.element, true); } },
      { label: 'Refused', action: 'refuse', callback: (_e, _b, d) => { choice = read(d.element, false); } },
      { label: 'Cancel', action: 'cancel' },
    ],
    render: (_e, d) => {
      const el = d.element, q = s => el.querySelector(s);
      const state = () => {
        const a = actorFrom(q('#j-who').value);
        const failures = MagicGroups.failuresFor(group, q('#j-who').value);
        const tn = MagicGroups.joinTN({ size: MagicGroups.size(group), grade: a?.system.initiateGrade, ungeased: q('#j-lost').value, failures });
        return { a, failures, tn, dice: a ? dice(a) : 0 };
      };
      const refresh = () => {
        const s = state();
        q('#j-info').innerHTML = `${s.dice} dice vs TN ${s.tn} (membership ${MagicGroups.size(group)}${s.failures ? ', second try: TN halved' : ''})`
          + (MagicGroups.barred(s.failures) ? ' <span style="color:var(--sr-red)">⚠ failed twice — the group cannot admit them (MitS p.65)</span>' : '')
          + (s.failures === 1 ? ' — a second try comes 1D6 months later' : '');
      };
      const who = q('#j-who');
      const followPayer = () => { q('#j-karma').value = who.value; q('#j-dues').value = who.value; };
      who.addEventListener('change', () => { followPayer(); refresh(); });
      q('#j-lost').addEventListener('input', refresh);
      q('#j-roll').addEventListener('click', ev => { ev.preventDefault(); const s = state(); plainRoll(s.a, s.dice, s.tn, `Joining ${group.name}`); });
      followPayer(); refresh();
    },
  });
  function read(el, admit) {
    const v = id => el.querySelector(id)?.value;
    return { admit, who: v('#j-who'), karma: v('#j-karma'), dues: v('#j-dues') };
  }
  if (!choice) return;
  const fresh = groupList().find(g => g.id === group.id);
  const applicant = actorFrom(choice.who);
  if (!fresh || !applicant) return;
  if (!choice.admit) {
    const failures = MagicGroups.failuresFor(fresh, choice.who) + 1;
    fresh.applications = [...fresh.applications.filter(x => x.ref !== choice.who), { ref: choice.who, failures }];
    await saveOne(fresh);
    await say(`<p>${esc(applicant.name)} is not accepted by <strong>${esc(fresh.name)}</strong>${failures >= 2 ? ' — and never can be.' : ' — try again in 1D6 months, at half the target number.'}</p>`, applicant);
    return;
  }
  const dues = MagicGroups.duesOf(fresh);
  if (choice.karma === choice.dues) await charge(actorFrom(choice.karma), { karma: MagicGroups.JOIN_KARMA, nuyen: dues, reason: `Joining ${fresh.name} (MitS p.65)` });
  else {
    await charge(actorFrom(choice.karma), { karma: MagicGroups.JOIN_KARMA, reason: `${applicant.name} joins ${fresh.name} (MitS p.65)` });
    await charge(actorFrom(choice.dues), { nuyen: dues, reason: `${applicant.name}'s dues, ${fresh.name}` });
  }
  fresh.members.push({ ref: choice.who, oath: false });
  fresh.applications = fresh.applications.filter(x => x.ref !== choice.who);
  fresh.founded = [...new Set([...fresh.founded, choice.who])];
  // The first month is paid: the calendar bills from a month on (the GM can set or clear the date in Edit).
  if (fresh.duesDueAt === null && dues > 0) fresh.duesDueAt = GroupDues.start(game.time?.worldTime ?? 0);
  await saveOne(fresh);
  await say(`<p><strong>${esc(applicant.name)}</strong> joins <strong>${esc(fresh.name)}</strong>.</p>`, applicant);
}

/* ── Founding or restoring the link (p.65) ───────────────────────────── */

async function linkTest(group) {
  const members = group.members.map(m => actorFrom(m.ref)).filter(Boolean);
  const size = MagicGroups.size(group);
  const prior = members.some(a => (a.system.initiationLog ?? []).some(l => l.group));
  const rows = members.map(a => {
    const ref = actorRef(a), paid = group.founded.includes(ref);
    return `<div style="display:flex;gap:10px;align-items:center;font-size:12px" data-ref="${ref}">
      <span style="flex:1">${esc(a.name)} <span style="color:var(--sr-muted)">(${game.sr3e.SR3EActor.hasGoodKarma(a) ? `${a.system.karma ?? 0} Karma` : 'no Karma'})</span></span>
      <label title="Each founder pays 3 Karma once (MitS p.65)"><input type="checkbox" class="l-fee" ${paid ? '' : 'checked'}/> founding 3</label>
      <label>bought dice <input type="number" class="l-dice" min="0" value="0" style="width:48px"/></label></div>`;
  }).join('');
  let choice = null;
  await DialogV2.wait({
    window: { title: `${group.linked ? 'Link test' : 'Found'} — ${group.name}` },
    content: `<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;font-size:12px">
        <label>Traditions admitted (+2 each beyond the first; adepts are one)</label><input type="number" id="l-trad" min="1" value="${group.traditions}"/>
        <label>A member was initiated in a group before (−2)</label><input type="checkbox" id="l-prior" ${prior ? 'checked' : ''}/>
        <label>Months of dedicated work by all (−1 each)</label><input type="number" id="l-months" min="0" value="0"/>
      </div>
      <div style="margin-top:6px">${rows || '<em style="font-size:12px">No member actors — add them in Edit.</em>'}</div>
      <div id="l-info" style="font-size:12px;margin:8px 0"></div>
      <button type="button" id="l-roll">🎲 Roll the Magical Link Test</button>
      <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">Once a month (MitS p.65). Either outcome below charges the Karma ticked above; Cancel charges nothing.</div>`,
    buttons: [
      { label: 'Link established', action: 'link', default: true, callback: (_e, _b, d) => { choice = read(d.element, true); } },
      { label: 'No link this month', action: 'nolink', callback: (_e, _b, d) => { choice = read(d.element, false); } },
      { label: 'Cancel', action: 'cancel' },
    ],
    render: (_e, d) => {
      const el = d.element, q = s => el.querySelector(s);
      const state = () => {
        const bought = [...el.querySelectorAll('.l-dice')].reduce((n, i) => n + Math.max(0, int(i.value)), 0);
        const tn = MagicGroups.linkTN({ traditions: q('#l-trad').value, strictures: group.strictures.length,
          priorInitiate: q('#l-prior').checked, dedicatedMonths: q('#l-months').value });
        return { dice: MagicGroups.linkDice(size, bought), bought, tn };
      };
      const refresh = () => {
        const s = state();
        q('#l-info').innerHTML = `${s.dice} dice (${size} members${s.bought ? ` + ${s.bought} bought for ${MagicGroups.diceCost(s.bought)} Karma` : ''}) vs TN ${s.tn} · ${group.strictures.length} strictures`
          + (size < 2 ? ' <span style="color:var(--sr-red)">⚠ founding needs two or more Awakened</span>' : '');
      };
      el.querySelectorAll('input').forEach(i => i.addEventListener('input', refresh));
      q('#l-prior').addEventListener('change', refresh);
      q('#l-roll').addEventListener('click', ev => { ev.preventDefault(); const s = state(); plainRoll(members[0], s.dice, s.tn, `Magical Link Test — ${group.name}`); });
      refresh();
    },
  });
  function read(el, linked) {
    return { linked, traditions: int(el.querySelector('#l-trad').value),
      pay: [...el.querySelectorAll('[data-ref]')].map(r => ({ ref: r.dataset.ref,
        fee: r.querySelector('.l-fee').checked, dice: Math.max(0, int(r.querySelector('.l-dice').value)) })) };
  }
  if (!choice) return;
  const fresh = groupList().find(g => g.id === group.id);
  if (!fresh) return;
  for (const p of choice.pay) {
    const karma = (p.fee ? MagicGroups.FOUND_KARMA : 0) + MagicGroups.diceCost(p.dice);
    await charge(actorFrom(p.ref), { karma, reason: `Magical Link Test, ${fresh.name} (MitS p.65)` });
    if (p.fee) fresh.founded = [...new Set([...fresh.founded, p.ref])];
  }
  fresh.traditions = Math.max(1, choice.traditions);
  if (choice.linked) fresh.linked = true;
  await saveOne(fresh);
  await say(`<p><strong>${esc(fresh.name)}</strong>: ${choice.linked ? 'the magical link is made — members initiate at the group rate.' : 'no link this month.'}</p>`);
}

/* ── Leaving, expulsion, the link ───────────────────────────────────── */

/** Losing membership of a group you swore an oath to means a Magic loss check (p.62) — offered, not rolled. */
export async function removeMember(groupId, ref, { expelled = false } = {}) {
  const group = groupList().find(g => g.id === groupId);
  const actor = actorFrom(ref);
  if (!group) return;
  const sworn = actor ? MagicGroups.swornTo(group, ref, actor.system.initiationLog) : !!MagicGroups.member(group, ref)?.oath;
  let ok = false;
  await DialogV2.wait({
    window: { title: `${expelled ? 'Expel' : 'Remove'} ${actor?.name ?? 'member'}` },
    content: `<p style="font-size:12px">${esc(actor?.name ?? ref)} ${expelled ? 'is expelled from' : 'leaves'} ${esc(group.name)}.${sworn ? ' An oath was sworn: they must check for Magic loss (MitS p.62).' : ''}</p>`,
    buttons: [
      { label: expelled ? 'Expel' : 'Remove', action: 'ok', default: true, callback: () => { ok = true; } },
      { label: 'Cancel', action: 'cancel' },
    ],
  });
  if (!ok) return;
  group.members = group.members.filter(m => m.ref !== ref);
  await saveOne(group);
  if (actor) await actor.update({ 'system.strictureBreaches': MagicGroups.wipe(actor.system.strictureBreaches, groupId) });
  const check = sworn && actor && (actor.system.attributes?.magic?.base ?? 0) > 0;
  await say(`<p><strong>${esc(actor?.name ?? ref)}</strong> ${expelled ? 'is expelled from' : 'leaves'} <strong>${esc(group.name)}</strong>.</p>${
    check ? `<button type="button" class="sr-group-magicloss-btn" data-payload='${JSON.stringify({ actorId: ref }).replace(/'/g, '&#39;')}'>🎲 Magic loss check (oath, MitS p.62)</button>` : ''}`, actor);
}

async function deleteGroup(group) {
  let ok = false;
  await DialogV2.wait({
    window: { title: `Delete ${group.name}` },
    content: '<p style="font-size:12px">Delete this group? Members\' Magic tabs stop listing it. No Magic loss check is offered.</p>',
    buttons: [{ label: 'Delete', action: 'ok', callback: () => { ok = true; } }, { label: 'Cancel', action: 'cancel', default: true }],
  });
  if (ok) await save(groupList().filter(g => g.id !== group.id));
}

/* ── Finding a group (pp.64-65) ──────────────────────────────────────── */

/** The dice for Etiquette (Magical): that skill's rating, a Magical specialization first; 0 when the sheet has none. */
export function etiquetteDice(actor) {
  const skills = actor.items.filter(i => i.type === 'skill' && /etiquette/i.test(i.name));
  const best = skills.find(i => /magic/i.test(`${i.name} ${i.system.specialization ?? ''}`)) ?? skills[0];
  return best ? Math.max(0, int(best.system.rating)) : 0;
}

/**
 * 🔎 Find a group. The seeker's player rolls Etiquette (Magical) at TN 12 − Magic − contacts; the GM reads the
 * successes into the box (explosions are clicked on the card first) and the days are posted. Nothing is written.
 */
export async function findGroup() {
  const seekers = game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a));
  if (!seekers.length) { ui.notifications.warn('No character is looking for a group.'); return; }
  let choice = null;
  await DialogV2.wait({
    window: { title: '🔎 Find a magical group' },
    content: `<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;font-size:12px">
        <label>Who is looking</label><select id="f-who">${seekers.map(a => `<option value="${actorRef(a)}">${esc(a.name)}</option>`).join('')}</select>
        <label title="Awakened, a talismonger, or a fixer who deals with the Awakened (−1 TN each)">Useful contacts</label><input type="number" id="f-contacts" min="0" value="0"/>
        <label title="Etiquette (Magical) — the sheet's rating is filled in; change it for a default or a specialization">Etiquette (Magical) dice</label><input type="number" id="f-dice" min="0" value="0"/>
        <label title="The character knows a group's name or one member personally: at worst 30 days">Knows a name or a member</label><input type="checkbox" id="f-known"/>
        <label>Successes rolled</label><input type="number" id="f-succ" min="0" value="0"/>
      </div>
      <div id="f-info" style="font-size:12px;margin:8px 0"></div>
      <button type="button" id="f-roll">🎲 Roll Etiquette (Magical)</button>
      <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">Base time 60 days ÷ successes; none wastes them (MitS p.65). The same rules apply to a mundane character, who gets no Magic modifier. Read the successes into the box, then Post.</div>`,
    buttons: [
      { label: 'Post the result', action: 'ok', default: true, callback: (_e, _b, d) => {
        const el = d.element, v = id => el.querySelector(id);
        choice = { who: v('#f-who').value, contacts: int(v('#f-contacts').value), successes: int(v('#f-succ').value), known: v('#f-known').checked };
      } },
      { label: 'Cancel', action: 'cancel' },
    ],
    render: (_e, d) => {
      const el = d.element, q = s => el.querySelector(s);
      const state = () => {
        const a = actorFrom(q('#f-who').value);
        const tn = GroupFinding.tn({ magic: a?.system.attributes?.magic?.value ?? 0, contacts: q('#f-contacts').value });
        return { a, tn, dice: Math.max(0, int(q('#f-dice').value)) };
      };
      const refresh = () => { const s = state(); q('#f-info').innerHTML = `${s.dice} dice vs TN ${s.tn}${(s.a?.system.attributes?.magic?.value ?? 0) > 0 ? ` (12 − Magic ${s.a.system.attributes.magic.value}${int(q('#f-contacts').value) ? ` − ${int(q('#f-contacts').value)} contacts` : ''})` : ' (a mundane seeker: no Magic modifier)'}`; };
      q('#f-who').addEventListener('change', () => { const a = actorFrom(q('#f-who').value); q('#f-dice').value = a ? etiquetteDice(a) : 0; refresh(); });
      q('#f-contacts').addEventListener('input', refresh);
      q('#f-dice').addEventListener('input', refresh);
      q('#f-roll').addEventListener('click', ev => { ev.preventDefault(); const s = state(); plainRoll(s.a, s.dice, s.tn, 'Etiquette (Magical) — finding a magical group'); });
      const first = actorFrom(q('#f-who').value); if (first) q('#f-dice').value = etiquetteDice(first);
      refresh();
    },
  });
  if (!choice) return;
  const seeker = actorFrom(choice.who);
  const res = GroupFinding.search(choice.successes, { known: choice.known });
  await say(`<div class="sr-roll-card"><div class="sr-roll-header">🔎 ${esc(seeker?.name ?? 'The seeker')} — looking for a magical group</div>
    <div class="sr-roll-result">${choice.successes} success${choice.successes === 1 ? '' : 'es'}. ${GroupFinding.text(res)}</div></div>`, seeker);
}

/* ── A random group (p.66) ───────────────────────────────────────────── */

const d = sides => Math.floor(CONFIG.Dice.randomUniform() * sides) + 1;
const twoD6 = () => d(6) + d(6);

/** 🎲 Roll the Magical Group Generation Tables for a type the GM picks; the result opens in Edit, unsaved until Save. */
export async function randomGroup() {
  let type = null;
  await DialogV2.wait({
    window: { title: '🎲 Random magical group' },
    content: `<p style="font-size:12px">The GM chooses the type; the size, restrictions, strictures, resources and patron are rolled on the tables (MitS p.66). The result opens in Edit — change anything, then Save.</p>
      <select id="r-type" style="width:100%">${MagicGroups.TYPES.map(t => `<option value="${t.key}">${t.label}</option>`).join('')}</select>`,
    buttons: [
      { label: 'Roll', action: 'ok', default: true, callback: (_e, _b, dlg) => { type = dlg.element.querySelector('#r-type').value; } },
      { label: 'Cancel', action: 'cancel' },
    ],
  });
  if (!type) return;
  const g = GroupGenerator.generate(type, twoD6, d);
  const draft = MagicGroups.normalize({
    id: rid(), name: `${MagicGroups.TYPES.find(t => t.key === type).label} group`, type,
    others: g.size, strictures: g.strictures, level: g.level,
    patron: { on: g.patron, name: '', kind: 'other', pays: true, services: '' },
    notes: GroupGenerator.notes(g),
  });
  await editGroup(draft, { draft: true });
}

/* ── Monthly dues, from the calendar (p.64) ──────────────────────────── */

/** The member actors owing dues at `now`: [{ group, bill, actors }] — the calendar's ticked list (SR3ECalendar.offerDue). */
export function dueDues(now) {
  return groupList().map(group => ({ group, bill: MagicGroups.duesBill(group, now),
    actors: group.members.map(m => ({ ref: m.ref, actor: actorFrom(m.ref) })).filter(m => m.actor) }))
    .filter(r => r.bill && r.actors.length);
}

/**
 * Charge the ticked members and move the group's bill date on. Unticked members are waived this round — a group with
 * nobody ticked keeps waiting. Nuyen only; no Karma, no roll. Through the ledger, so ↺ can undo each.
 */
export async function billDues(groupId, actorRefs, now) {
  const group = groupList().find(g => g.id === groupId);
  const bill = group && MagicGroups.duesBill(group, now);
  if (!bill || !actorRefs.length) return;
  for (const ref of actorRefs) {
    await charge(actorFrom(ref), { nuyen: bill.total, reason: `${group.name} dues, ${bill.months} month${bill.months === 1 ? '' : 's'} (MitS p.64)` });
  }
  group.duesDueAt = GroupDues.advance(group.duesDueAt, bill.months);
  await saveOne(group);
}

/* ── The window ─────────────────────────────────────────────────────── */

export class SR3EMagicGroups extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: 'sr3e-magic-groups', classes: ['sr3e'], tag: 'div',
    window: { title: 'Magical Groups', resizable: true }, position: { width: 480, height: 540 },
  };

  static instance = null;
  static dueDues = dueDues;     // the calendar's monthly-dues rows (TODO 389)
  static billDues = billDues;

  static open() {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM edits magical groups.'); return null; }
    if (!SR3EMagicGroups.instance || SR3EMagicGroups.instance.rendered === false) SR3EMagicGroups.instance = new SR3EMagicGroups();
    SR3EMagicGroups.instance.render(true);
    return SR3EMagicGroups.instance;
  }

  static refresh() { if (SR3EMagicGroups.instance?.rendered) SR3EMagicGroups.instance.render(); }

  async _renderHTML() {
    const div = document.createElement('div');
    div.style.cssText = 'flex:1;min-height:0;overflow:auto;font-size:12px';
    const cards = groupList().map(g => `
      <div style="border:1px solid var(--sr-border);border-radius:var(--r);padding:8px;margin-bottom:8px" data-group="${g.id}">
        <div style="display:flex;gap:6px;align-items:center">
          <strong style="flex:1">${esc(g.name)}</strong>
          <span>${esc(MagicGroups.TYPES.find(t => t.key === g.type)?.label)} · ${MagicGroups.size(g)} members · ${g.linked ? '🔗 linked' : '<span style="color:var(--sr-amber)">no link</span>'}</span>
        </div>
        <div style="color:var(--sr-muted)">${g.strictures.map(k => `<span title="${esc(MagicGroups.stricture(k).hint)}">${MagicGroups.label(k)}</span>`).join(' · ') || 'No strictures'}${g.resources ? ` · ${esc(g.resources)}` : ''}</div>
        ${g.level || MagicGroups.duesOf(g) ? `<div style="color:var(--sr-muted)" title="MitS p.64">${esc(GroupResources.summary(g, MagicGroups.size(g)) || `Dues ${MagicGroups.duesOf(g)}¥`)}${g.duesDueAt !== null ? ` · next bill ${Calendar.format(g.duesDueAt)}` : ''}</div>` : ''}
        ${g.patron.on ? `<div style="color:var(--sr-muted)">🏛 ${esc(GroupResources.patronText(g))}</div>` : ''}
        ${g.members.map(m => `<div style="display:flex;gap:6px" data-ref="${m.ref}"><span style="flex:1">${esc(nameOf(m.ref))}${m.oath ? ' · sworn' : ''}</span>
          <a data-act="leave">leave</a><a data-act="expel">expel</a></div>`).join('')}
        <div style="display:flex;gap:4px;margin-top:6px">
          <button type="button" data-act="join">Join…</button>
          <button type="button" data-act="link">${g.linked ? 'Link test…' : 'Found / link test…'}</button>
          ${g.linked ? '<button type="button" data-act="unlink" title="A group that breaks a group stricture, or keeps a failed member, loses its link (MitS p.62)">Break link</button>' : ''}
          <button type="button" data-act="edit">Edit…</button>
          <button type="button" data-act="delete">🗑</button>
        </div>
      </div>`).join('');
    div.innerHTML = `<div style="display:flex;gap:4px"><button type="button" data-act="new" class="btn-add">+ New group</button>
      <button type="button" data-act="random" class="btn-add" title="Roll the Magical Group Generation Tables (MitS p.66)">🎲 Random group…</button>
      <button type="button" data-act="find" class="btn-add" title="How long a search for a group takes (MitS p.64-65)">🔎 Find a group…</button></div>${cards || '<p>No magical groups yet.</p>'}`;
    return div;
  }

  _replaceHTML(result, content) { content.replaceChildren(result); }

  _onRender() {
    this.element.querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', async ev => {
      ev.preventDefault();
      const act = btn.dataset.act;
      if (act === 'new') return editGroup(null);
      if (act === 'random') return randomGroup();
      if (act === 'find') return findGroup();
      const group = groupList().find(g => g.id === btn.closest('[data-group]')?.dataset.group);
      if (!group) return;
      const ref = btn.closest('[data-ref]')?.dataset.ref;
      if (act === 'edit') return editGroup(group);
      if (act === 'join') return joinGroup(group);
      if (act === 'link') return linkTest(group);
      if (act === 'delete') return deleteGroup(group);
      if (act === 'unlink') return saveOne({ ...group, linked: false });
      if (act === 'leave' || act === 'expel') return removeMember(group.id, ref, { expelled: act === 'expel' });
    }));
  }
}

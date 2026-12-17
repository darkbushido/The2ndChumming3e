/**
 * Good Karma and spirits, and the first bonding of a focus · *Magic in the Shadows* (TODO 219). The rules are
 * `data/spirit-karma.mjs` and `FirstBonding` in `data/foci-stack.mjs`; this is the Spend Karma window's side of them:
 * each use asks what it needs in a small dialog, charges the Good Karma with a ledger line and a ↺ (TODO 212), and says
 * what the table must now do on a chat card.
 *
 * ⚠ Offer, never apply. Watchers, allies and Magic Points are conjured at the table; a card says what was paid and what is
 * still owed (the Magic Point an ally costs, the nuyen of ritual materials). A shortage of Karma is WARNED, never refused.
 */
import { Watchers, GuardSpirits, Serviteur, AllyKarma, FreeSpiritKarma } from './data/spirit-karma.mjs';
import { FirstBonding, FociStack } from './data/foci-stack.mjs';
import { GoodKarma } from './data/karma-uses.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

const SYS = 'The2ndChumming3e';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const int = n => (Number.isFinite(Number(n)) ? Math.trunc(Number(n)) : 0);
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
const { DialogV2 } = foundry.applications.api;
const flag = (a, k) => game.sr3e.SR3ESpiritSummoning._spiritFlag(a, k);
const say = (content, actor) => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content });

const input = (k, label, value = 0, attrs = 'min="0"') =>
  `<label style="display:flex;justify-content:space-between;gap:8px;align-items:center">${label}<input type="number" data-k="${k}" value="${value}" ${attrs} style="width:70px"/></label>`;
const tick = (k, label, on = false) =>
  `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-k="${k}" ${on ? 'checked' : ''} style="appearance:auto;-webkit-appearance:checkbox"/> ${label}</label>`;

/** A form dialog: every `[data-k]` control is read on Confirm. `buttons` may add a second outcome. Null when cancelled. */
async function askForm(title, body, { buttons = [{ action: 'ok', label: 'Pay' }], preview = null, info = '' } = {}) {
  let out = null;
  const read = el => {
    const v = {};
    for (const c of el.querySelectorAll('[data-k]')) v[c.dataset.k] = c.type === 'checkbox' ? c.checked : c.type === 'number' ? int(c.value) : c.value;
    return v;
  };
  await DialogV2.wait({
    window: { title },
    content: `<div style="display:flex;flex-direction:column;gap:5px;padding:6px 8px;font-size:12px">${body}
      <div id="sk-preview" style="margin-top:6px;color:var(--sr-gold);font-weight:600"></div>
      ${info ? `<div style="color:var(--sr-muted);font-size:11px">${info}</div>` : ''}</div>`,
    buttons: [...buttons.map((b, i) => ({ action: b.action, label: b.label, default: i === 0,
      callback: (_e, _btn, d) => { out = { action: b.action, ...read(d.element) }; } })), { action: 'cancel', label: 'Cancel' }],
    render: (_e, d) => {
      if (!preview) return;
      const el = d.element, show = () => { el.querySelector('#sk-preview').innerHTML = preview(read(el)); };
      el.addEventListener('input', show); el.addEventListener('change', show); show();
    },
  });
  return out;
}

/** Charge Good Karma: a ledger line with the ↺. A shortage is warned about and allowed — the GM's call. */
async function pay(actor, karma, reason, revertActor = {}, others = []) {
  if (!(karma > 0)) return;
  const have = actor.system.karma ?? 0;
  if (karma > have) ui.notifications.warn(`${actor.name} has ${have} Good Karma — ${karma} charged anyway, GM's call.`);
  await actor.update({ 'system.karma': have - karma }, { ledgerReason: reason, ledgerRevert: { actor: revertActor, ...(others.length ? { others } : {}) } });
}

const gmSet = (doc, changes) => game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: doc.uuid, changes });

export const SR3ESpiritKarma = {
  /* ── Watchers · MitS p.100 ───────────────────────────────────────────────────────────────── */

  async watcher(actor) {
    const magic = actor.system.attributes?.magic?.value ?? actor.system.attributes?.magic?.base ?? 0;
    const cha = actor.system.attributes?.charisma?.value ?? actor.system.attributes?.charisma?.base ?? 0;
    const r = await askForm(`Watcher spirit — ${actor.name}`,
      input('weeks', 'Life span in weeks', 1, 'min="1"') + input('units', 'Units of ritual materials (1,000¥ each) standing in for weeks', 0),
      { preview: v => { const p = Watchers.lifeSpanPayment(v); return `${p.karma} Karma + ${p.units} unit${p.units === 1 ? '' : 's'} (${p.nuyen.toLocaleString()}¥)${p.surplus ? ` — ${p.surplus} unit(s) more than the weeks are not used` : ''}`; },
        info: `A watcher's Force is at most ${Watchers.maxForce(magic)} (Magic ÷ 2, rounded up); you keep up to ${Watchers.maxCount(cha)} at once (Charisma). It can only ever have 1 Karma Point. The Conjuring Test and its Drain are rolled at the table (${Watchers.PAGE}). Nuyen is shown, never deducted.` });
    if (!r) return;
    const p = Watchers.lifeSpanPayment(r);
    if (p.weeks < 1) return;
    await pay(actor, p.karma, `Watcher for ${p.weeks} week${p.weeks === 1 ? '' : 's'} (${Watchers.PAGE})`);
    await say(`<p><strong>${esc(actor.name)}</strong> conjures a watcher to last <strong>${p.weeks} week${p.weeks === 1 ? '' : 's'}</strong>: ${p.karma} Karma paid`
      + `${p.units ? ` and ${p.units} unit${p.units === 1 ? '' : 's'} of ritual materials (${p.nuyen.toLocaleString()}¥ — take it off the sheet)` : ''} (${Watchers.PAGE}).</p>`, actor);
  },

  /* ── A guard elemental · MitS pp.88, 98 ──────────────────────────────────────────────────── */

  async guard(actor, spirit) {
    if (!spirit) return;
    const force = int(flag(spirit, 'force'));
    const cost = GuardSpirits.karma(force);
    const r = await askForm(`Bind ${spirit.name} as a guard — ${actor.name}`,
      `<div>Binding <strong>${esc(spirit.name)}</strong> (Force ${force}) to guard a site costs <strong>${cost}</strong> Good Karma (${GuardSpirits.PAGE}).</div>
       <div style="color:var(--sr-muted)">It guards for one year and one day, until banished or killed in astral combat; a disrupted guard returns in ${GuardSpirits.returnDays(force)} days. It then no longer counts against your Charisma limit.</div>`,
      { buttons: [{ action: 'ok', label: `Pay ${cost} Karma` }] });
    if (!r) return;
    // The ↺ clears the guard flag on the spirit too (GM-routed), so undoing the purchase fully reverses it.
    await pay(actor, cost, `Bound ${spirit.name} as a site guard (${GuardSpirits.PAGE})`, {},
      [{ uuid: spirit.uuid, name: spirit.name, update: { [`flags.${SYS}.guard`]: false, [`flags.${SYS}.guardUntil`]: 0 } }]);
    const now = game.time?.worldTime ?? 0;
    await gmSet(spirit, { [`flags.${SYS}.guard`]: true, [`flags.${SYS}.guardSince`]: now, [`flags.${SYS}.guardUntil`]: now + GuardSpirits.DAYS_GUARDED * 86400 });
    await say(`<p><strong>${esc(actor.name)}</strong> binds <strong>${esc(spirit.name)}</strong> to guard a site for a year and a day (${cost} Karma). It no longer counts against the Charisma limit. `
      + `<em>The ledger's ↺ refunds the Karma and clears the spirit's guard flag.</em></p>`, actor);
  },

  /* ── Becoming a serviteur · MitS p.104 ───────────────────────────────────────────────────── */

  async serviteur(actor) {
    if (actor.getFlag(SYS, 'serviteur')) { ui.notifications.info(`${actor.name} is already a serviteur.`); return; }
    const r = await askForm(`Become a serviteur — ${actor.name}`,
      `<div>A houngan's ritual makes ${esc(actor.name)} a serviteur — open to possession by a loa — for a flat <strong>${Serviteur.FEE}</strong> Good Karma (${Serviteur.PAGE}).</div>
       <div style="color:var(--sr-muted)">"A serious commitment": the houngan checks the character's sincerity first. That is the GM's call.</div>`,
      { buttons: [{ action: 'ok', label: `Pay ${Serviteur.FEE} Karma` }] });
    if (!r) return;
    await pay(actor, Serviteur.FEE, `Became a serviteur (${Serviteur.PAGE})`, { [`flags.${SYS}.serviteur`]: false });
    await actor.setFlag(SYS, 'serviteur', true);
    await say(`<p><strong>${esc(actor.name)}</strong> becomes a serviteur (${Serviteur.FEE} Karma, ${Serviteur.PAGE}).</p>`, actor);
  },

  /* ── An ally spirit · MitS pp.108-113 ────────────────────────────────────────────────────── */

  async ally(actor) {
    const kind = await askForm(`Ally spirit — ${actor.name}`,
      `<div>Design a new ally (Karma is paid when the ritual of summoning succeeds) or change one you have (a ritual of change).</div>`,
      { buttons: [{ action: 'design', label: 'Design a new ally…' }, { action: 'change', label: 'Ritual of change…' }] });
    if (!kind) return;
    return kind.action === 'design' ? SR3ESpiritKarma.allyDesign(actor) : SR3ESpiritKarma.allyChange(actor);
  },

  async allyDesign(actor) {
    const spells = s => String(s ?? '').split(/[,\s]+/).map(int).filter(n => n > 0);
    const plan = v => AllyKarma.design({ force: v.force, forms: v.forms,
      physical: { body: v.body || v.force, quickness: v.quickness || v.force, strength: v.strength || v.force },
      skills: { active: v.active, knowledge: v.knowledge }, senseLink: v.sense, spells: spells(v.spells), karmaPool: v.pool });
    const r = await askForm(`Design an ally — ${actor.name}`,
      input('force', 'Force', 4, 'min="1"') + input('forms', 'Forms it can materialize in (the first is free)', 1, 'min="0"')
      + input('body', 'Body (blank = Force)', 0) + input('quickness', 'Quickness (blank = Force)', 0) + input('strength', 'Strength (blank = Force)', 0)
      + input('active', 'Active skill points (1 Karma each)', 0) + input('knowledge', 'Knowledge skill points (½ Karma each)', 0)
      + tick('sense', 'Sense link (5 Karma)') + `<label style="display:flex;justify-content:space-between;gap:8px">Additional spells, their Forces<input type="text" data-k="spells" placeholder="e.g. 4, 3" style="width:90px"/></label>`
      + input('pool', 'Karma Pool (1 free; the rest from your own Karma Pool)', 1, 'min="1"'),
      { buttons: [{ action: 'pay', label: 'Pay — the ritual succeeded' }, { action: 'plan', label: 'Just post the plan' }],
        preview: v => { const p = plan(v);
          return `${p.karma} Karma · complexity ${p.complexity} (formula TN ${p.formulaTN}, ${p.baseDays} days at one success)`
            + (p.poolPoints ? ` · ${p.poolPoints} of your Karma Pool` : '') + (p.warnings.length ? `<br><span style="color:var(--sr-amber)">${esc(p.warnings.join(' '))}</span>` : ''); },
        info: `1 Magic Point is given up for the first point of Force and never comes back. Materials ${AllyKarma.PAGE.includes('110') ? 'Force × 1,000¥' : ''}; the summoning ritual takes Force days (MitS p.111). Nothing is created for you — the ally is conjured at the table.` });
    if (!r) return;
    const p = plan(r);
    const ritual = AllyKarma.summoningRitual({ force: r.force, successes: 1 });
    const lines = p.lines.map(l => `${esc(l.label)}: ${l.karma}`).join(' · ');
    const card = `<p><strong>${esc(actor.name)}</strong> designs an ally of <strong>Force ${r.force}</strong>: <strong>${p.karma} Karma</strong> (${lines || 'no extras'}). Complexity ${p.complexity}: the formula is a Conjuring Test at TN ${p.formulaTN}, ${p.baseDays} days at one success. `
      + `The ritual: ${ritual.materialsNuyen.toLocaleString()}¥ of materials, ${r.force} days at one success, Drain (Force + days)L Stun each day. Costs 1 Magic Point for ever${p.poolPoints ? ` and ${p.poolPoints} Karma Pool` : ''}.</p>`;
    if (r.action === 'pay') await pay(actor, p.karma, `Ally spirit, Force ${r.force} (${AllyKarma.PAGE})`);
    await say(card + (r.action === 'pay' ? '' : '<p><em>Plan only — no Karma charged.</em></p>'), actor);
  },

  async allyChange(actor) {
    const pair = (k, label) => `<div style="display:flex;justify-content:space-between;gap:6px;align-items:center">${label}<span>from <input type="number" data-k="${k}0" value="0" min="0" style="width:50px"/> to <input type="number" data-k="${k}1" value="0" min="0" style="width:50px"/></span></div>`;
    const plan = v => AllyKarma.change({ force: v.force, forceTo: v.forceTo || null,
      attributes: [['body', v.b0, v.b1], ['quickness', v.q0, v.q1], ['strength', v.s0, v.s1]].map(([, from, to]) => ({ from, to })).filter(a => a.to > a.from),
      skills: [{ from: v.k0, to: v.k1 }].filter(a => a.to > a.from), forms: v.forms, senseLink: v.sense,
      spells: String(v.spells ?? '').split(/[,\s]+/).map(int).filter(n => n > 0), poolAdded: v.pool });
    const r = await askForm(`Ritual of change — ${actor.name}`,
      input('force', "The ally's Force now", 4, 'min="1"') + input('forceTo', 'Raise Force to (0 = no)', 0)
      + pair('b', 'Body') + pair('q', 'Quickness') + pair('s', 'Strength') + pair('k', 'One skill')
      + input('forms', 'Forms added', 0) + tick('sense', 'Sense link (5 Karma)') + `<label style="display:flex;justify-content:space-between;gap:8px">Spells learned for it, their Forces<input type="text" data-k="spells" style="width:90px"/></label>`
      + input('pool', 'Karma Pool points added (from your own Karma Pool)', 0),
      { buttons: [{ action: 'pay', label: 'Pay — the ritual succeeded' }, { action: 'plan', label: 'Just post the plan' }],
        preview: v => { const p = plan(v); return `${p.karma} Karma · Conjuring TN ${p.tn} (${p.points} point${p.points === 1 ? '' : 's'} added) · ${p.days} days at one success, ${p.materialsNuyen.toLocaleString()}¥`; },
        info: `"He must have enough Karma to pay for the changes before beginning the ritual." If the test fails the ally tries to go free; the Karma is paid only on success (${AllyKarma.PAGE}). Use the original formula. An ally's skill can't pass its master's.` });
    if (!r) return;
    const p = plan(r);
    if (r.action === 'pay') await pay(actor, p.karma, `Ritual of change on an ally (${AllyKarma.PAGE})`);
    await say(`<p><strong>${esc(actor.name)}</strong>'s ritual of change on an ally: <strong>${p.karma} Karma</strong>, Conjuring TN ${p.tn}, ${p.days} days (÷ successes), ${p.materialsNuyen.toLocaleString()}¥ of materials, `
      + `Drain (Force + cumulative days)L Stun each day.${p.poolPoints ? ` ${p.poolPoints} of the master's Karma Pool pass to the ally.` : ''}${r.action === 'pay' ? '' : ' <em>Plan only — no Karma charged.</em>'}</p>`, actor);
  },

  /* ── Good Karma given to a free spirit · MitS p.116 ──────────────────────────────────────── */

  /** The spirits that can be given Good Karma: those marked free; the GM may also pick any spirit and make it free. */
  freeSpirits() {
    return game.actors.filter(a => game.sr3e.isLiveActor(a) && flag(a, 'isSpirit') && (flag(a, 'free') || game.user.isGM));
  },

  async donate(actor) {
    const list = SR3ESpiritKarma.freeSpirits();
    if (!list.length) { ui.notifications.warn('No free spirit on the table. The GM marks a spirit free first (Insect Queen falls, or ask the GM).'); return; }
    const kind = FreeSpiritKarma.donorKind(actor.system.magicType);
    const base = FreeSpiritKarma.ratioFor(kind);
    const opts = list.map(s => `<option value="${actorRef(s)}">${esc(s.name)} — F${int(flag(s, 'force'))}, SE ${int(flag(s, 'spiritEnergy'))}${flag(s, 'free') ? '' : ' (not free yet — the GM makes it so)'}</option>`).join('');
    const r = await askForm(`Give Good Karma to a free spirit — ${actor.name}`,
      `<label style="display:flex;justify-content:space-between;gap:8px">Spirit<select data-k="spirit" style="max-width:300px">${opts}</select></label>`
      + input('gift', 'Good Karma the spirit is to receive', 1, 'min="1"')
      + tick('ritual', `The Conjuring ritual succeeded (improves your ratio by 1; once per payment)`),
      { buttons: [{ action: 'ok', label: 'Pay and give' }],
        preview: v => { const ratio = FreeSpiritKarma.improvedRatio(base, v.ritual); return `Ratio ${ratio}:1 — you pay ${FreeSpiritKarma.cost(v.gift, ratio)} Karma`; },
        info: `${kind === 'magician' ? 'A full magician gives 1:1.' : kind === 'mundane' ? 'A mundane gives 3:1.' : 'An aspected magician or adept gives 2:1.'} The ritual is a Conjuring Test at TN spirit's Force + Spirit Energy (+2 if performed for someone else), one try (${FreeSpiritKarma.PAGE}). The spirit cannot take Karma; it must be given freely.` });
    if (!r) return;
    const spirit = actorFrom(r.spirit);
    if (!spirit || r.gift < 1) return;
    const ratio = FreeSpiritKarma.improvedRatio(base, r.ritual);
    const cost = FreeSpiritKarma.cost(r.gift, ratio);
    await pay(actor, cost, `Gave ${r.gift} Good Karma to ${spirit.name} (${FreeSpiritKarma.PAGE})`);
    const total = await game.sr3e.SR3EQuery.asGM('sr3e.spirit.karma', { uuid: spirit.uuid, add: r.gift });
    const payload = json({ spiritRef: actorRef(spirit) });
    await say(`<p><strong>${esc(actor.name)}</strong> gives <strong>${esc(spirit.name)}</strong> ${r.gift} Good Karma (paid ${cost} at ${ratio}:1). It now holds <strong>${int(total?.karma ?? r.gift)}</strong>.</p>`
      + `<div class="sr-soak-action"><button type="button" class="sr-spiritkarma-btn" data-payload='${payload}'>GM: the spirit spends its Good Karma…</button></div>`, actor);
  },

  /* ── What a free spirit does with Good Karma · MitS p.116 (GM) ───────────────────────────── */

  async spiritSpend(spirit) {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM spends a free spirit\'s Good Karma.'); return; }
    const karma = int(flag(spirit, 'spiritKarma'));
    const force = int(flag(spirit, 'force')), se = int(flag(spirit, 'spiritEnergy'));
    const pool = int(spirit.system?.karmaPool);
    const f = FreeSpiritKarma.raiseForce({ force, spiritEnergy: se, karma });
    const opt = (v, label, note, off = false) => `<label style="display:grid;grid-template-columns:16px 1fr;gap:6px;${off ? 'opacity:.5' : ''}"><input type="radio" name="sk-use" value="${v}" ${off ? 'disabled' : ''}/><span>${label}<br><span style="color:var(--sr-muted);font-size:11px">${note}</span></span></label>`;
    let pick = null;
    await DialogV2.wait({
      window: { title: `${spirit.name} spends Good Karma` },
      content: `<div style="display:flex;flex-direction:column;gap:6px;padding:6px 8px;font-size:12px">
        <div><strong>${esc(spirit.name)}</strong>: Force ${force}, Spirit Energy ${se}, Karma Pool ${pool}, Good Karma <strong>${karma}</strong></div>
        ${opt('se', `Spirit Energy ${se} → ${se + 1}`, `${FreeSpiritKarma.spiritEnergyCost(se)} Karma (the new value). Never above its Force.`, !FreeSpiritKarma.canRaiseSpiritEnergy({ force, spiritEnergy: se }))}
        ${opt('force', `Force ${force} → ${force + 1}`, `${f.cost} Karma and 1 Spirit Energy${f.short ? ` — ${f.short} short: convert ${f.convert} SE to Karma 1:1 (needs ${f.convert + 1} SE in all)` : ''}`, !f.ok)}
        ${opt('pool', `Karma Pool ${pool} → ${pool + 1}`, `${FreeSpiritKarma.poolCost(1)} Karma — at the gamemaster's discretion`)}
        ${opt('free', 'A skill point or a spell', 'The usual SR3 prices (p.245, p.180: a spell costs its Force). Type the Karma; set the skill or spell by hand.')}
        <label>Karma for a skill or spell <input type="number" id="sk-free" value="0" min="0" style="width:60px"/></label></div>`,
      buttons: [{ action: 'ok', label: 'Spend', default: true, callback: (_e, _b, d) => {
        pick = { use: d.element.querySelector('input[name="sk-use"]:checked')?.value, free: int(d.element.querySelector('#sk-free')?.value) };
      } }, { action: 'cancel', label: 'Cancel' }],
    });
    if (!pick?.use) return;
    const changes = {};
    let spent = 0, note = '';
    if (pick.use === 'se') { spent = FreeSpiritKarma.spiritEnergyCost(se); changes[`flags.${SYS}.spiritEnergy`] = se + 1; note = `Spirit Energy ${se} → ${se + 1}`; }
    else if (pick.use === 'force') {
      spent = f.karmaSpent; changes[`flags.${SYS}.force`] = f.forceAfter; changes[`flags.${SYS}.spiritEnergy`] = f.spiritEnergyAfter;
      note = `Force ${force} → ${f.forceAfter}, Spirit Energy ${se} → ${f.spiritEnergyAfter}${f.convert ? ` (${f.convert} SE converted to Karma)` : ''} — its Attributes and powers are the GM's to raise (it may gain new powers)`;
    } else if (pick.use === 'pool') { spent = FreeSpiritKarma.poolCost(1); changes['system.karmaPool'] = pool + 1; note = `Karma Pool ${pool} → ${pool + 1}`; }
    else { spent = pick.free; note = `a skill point or spell for ${spent} Karma`; }
    if (spent > karma && !(pick.use === 'force' && f.convert)) { ui.notifications.warn(`${spirit.name} holds ${karma} Good Karma, not ${spent}.`); return; }
    changes[`flags.${SYS}.spiritKarma`] = karma - Math.min(karma, spent);
    await gmSet(spirit, changes);
    await say(`<p><strong>${esc(spirit.name)}</strong> spends ${spent} Good Karma: ${esc(note)}. ${karma - Math.min(karma, spent)} left.</p>`, spirit);
  },

  /* ── The first bonding of a new focus · MitS pp.44-45 ────────────────────────────────────── */

  /** The parts of a focus for the First Bonding table: the item's own kind plus its stacked purposes. */
  focusParts(focus, force) {
    const main = GoodKarma.focusType(focus);
    return [{ kind: main?.key, force }, ...(focus.system?.focusStack ?? []).map(p => ({ kind: p.kind, force: int(p.force) }))];
  },

  /** The table's base cost for this focus at this Force, stacked or not (the highest base × the total Force). */
  firstBondBase(focus, force) {
    const parts = SR3ESpiritKarma.focusParts(focus, force);
    if (parts.length > 1) {
      const stacked = FociStack.firstBondingKarma(parts);
      if (stacked) return stacked;
    }
    return FirstBonding.base(parts[0].kind, force);
  },

  async firstBond(actor, focus, force = null) {
    const type = GoodKarma.focusType(focus);
    if (!type) return;
    const rated = focus.type === 'melee' ? null : game.sr3e.ItemRating.itemRating(focus);
    const f0 = int(force) || GoodKarma.focusForce(focus, rated) || 1;
    const calc = v => {
      const base = SR3ESpiritKarma.firstBondBase(focus, Math.max(1, v.force)) ?? 0;
      const total = FirstBonding.cost({ base, force: v.force, virgin: v.virgin, radicalUnits: v.units, radicalKinds: v.kinds, orichalcum: v.orich, successes: v.succ });
      return { base, total, ...FirstBonding.split(total, v.pays > 0 ? v.pays : total) };
    };
    const r = await askForm(`First bonding — ${focus.name}`,
      input('force', 'Force', f0, 'min="1"') + tick('virgin', 'Virgin telesma (−2)')
      + input('units', 'Units of alchemical radicals used (needs the Force)', 0) + input('kinds', 'Different radical materials (1-3: −1, −2, −4)', 0, 'min="0" max="3"')
      + input('orich', 'Units of orichalcum (−1 each)', 0) + input('succ', 'Successes on the extra Enchanting Test (every 2 is −1)', 0)
      + input('pays', `Karma ${esc(actor.name)} pays (0 = all; the enchanter pays the rest)`, 0),
      { buttons: [{ action: 'ok', label: 'Complete the enchantment' }],
        preview: v => { const c = calc(v); return `Costs ${c.total} (table ${c.base}, never under the Force) — ${esc(actor.name)} pays ${c.bonder}, the enchanter ${c.enchanter}`; },
        info: `The First Bonding Cost Table (${FirstBonding.PAGE}); bonding it again later uses the standard SR3 p.190 cost. The enchanter must pay or the enchantment aborts and the focus is useless; the person bonded to it must be present.` });
    if (!r) return;
    const c = calc(r);
    const isMelee = focus.type === 'melee';
    const was = isMelee ? !!focus.system.focusActive : !!focus.getFlag(SYS, 'bonded');
    const stackBefore = foundry.utils.deepClone(focus.system?.focusStack ?? []);
    const update = {};
    if (stackBefore.length) update['system.focusStack'] = stackBefore.map(p => ({ ...p, bonded: true }));
    if (isMelee) update['system.focusActive'] = true;
    if (Object.keys(update).length) await focus.update(update);
    if (!isMelee) await focus.setFlag(SYS, 'bonded', true);
    if (c.bonder > 0) {
      if (c.bonder > (actor.system.karma ?? 0)) ui.notifications.warn(`${actor.name} has ${actor.system.karma ?? 0} Good Karma — ${c.bonder} charged anyway, GM's call.`);
      await actor.update({ 'system.karma': (actor.system.karma ?? 0) - c.bonder }, { ledgerReason: `First bonding of ${focus.name} at Force ${r.force} (${FirstBonding.PAGE})`,
        ledgerRevert: { items: [{ id: focus.id, name: focus.name, update: { ...(isMelee ? { 'system.focusActive': was } : { 'flags.The2ndChumming3e.bonded': was }),
          ...(stackBefore.length ? { 'system.focusStack': stackBefore } : {}) } }] } });
    }
    await say(`<p><strong>${esc(actor.name)}</strong> completes the enchantment of <strong>${esc(focus.name)}</strong> (Force ${r.force}): ${c.total} Karma (table ${c.base}); ${esc(actor.name)} pays ${c.bonder}`
      + `${c.enchanter ? `, <strong>the enchanter pays ${c.enchanter}</strong> — charge them from their own sheet` : ''} (${FirstBonding.PAGE}).</p>`, actor);
    ui.notifications.info(`${focus.name} bonded (${c.bonder} karma spent).`);
  },

  /** The chat button the donation card carries. */
  async press({ spiritRef }) {
    const spirit = actorFrom(spiritRef);
    if (!spirit) return ui.notifications.warn('That spirit is gone.');
    return SR3ESpiritKarma.spiritSpend(spirit);
  },
};

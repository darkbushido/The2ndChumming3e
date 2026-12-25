/**
 * Initiation, geasa and metamagic on the Magic tab · MitS pp.30-34, 57-79 (TODO 228). The rules are
 * `scripts/data/initiation.mjs` and `scripts/data/geasa.mjs`; this is the sheet block and the dialogs.
 * ⚠ Offer, never apply: the dialog adds the Karma up and writes only what the player confirms; the tests
 * around initiation are rolled in `SR3EInitiationTests.js` (TODO 381).
 */
import { Initiation } from './data/initiation.mjs';
import { Geasa } from './data/geasa.mjs';
import { MagicGroups } from './data/magic-group.mjs';
import { GroupResources } from './data/magic-group-resources.mjs';
import { Centering, NOTES, knows } from './data/metamagic.mjs';
import { SR3EMagicGroups, groupList, recordBreach } from './SR3EMagicGroups.js';
import { actorRef, actorFrom } from './data/actor-ref.mjs';
import { MagicLoss } from './data/magic-loss.mjs';
import { AdeptGeasa } from './data/adept-geasa.mjs';
import { GeasSurrender } from './data/geas-surrender.mjs';
import { MagicalPower } from './data/magical-power.mjs';
import { SR3EInitiationTests } from './SR3EInitiationTests.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PHYS = ['body', 'quickness', 'strength'];

export const SR3EInitiation = {
  /** Adept, magician adept or magician — decides which techniques may be learned (MitS pp.24, 69). */
  kind(actor) {
    const type = actor.system.magicType ?? '';
    if (AdeptGeasa.isMagicianAdept(type, actor.items)) return 'magicianAdept';
    return type === 'Adept' ? 'adept' : 'magician';
  },

  /** An adept's geasa on powers (MitS p.33): one row each, the powers it covers, and the broken tick. */
  powerGeasaHtml(actor) {
    const geasa = AdeptGeasa.list(actor.system.powerGeasa);
    const powers = [...actor.items].filter(i => i.type === 'adeptpower');
    const source = { voluntary: 'voluntary, 75 % cost', loss: 'for lost Magic', ordeal: 'ordeal — can never be removed' };
    return geasa.map(g => {
      const under = powers.filter(p => p.system.geasId === g.id).map(p => p.name);
      return `
      <div style="display:flex;gap:6px;align-items:center;font-size:12px;padding:2px 0">
        <label style="display:flex;gap:4px;align-items:center" title="Tick when this geas is broken: the powers under it stop working (MitS p.33). No TN penalty.">
          <input type="checkbox" data-sr-init="togglePowerGeas" data-geas-id="${esc(g.id)}" ${g.broken || g.givenUp ? 'checked' : ''} ${g.givenUp ? 'disabled' : ''}/> broken
        </label>
        <strong>${esc(Geasa.label(g.kind))}</strong>
        <span style="color:var(--sr-muted);flex:1">${esc(g.note)} — ${under.length ? esc(under.join(', ')) : 'no power yet (⛓ on a power)'} <em>(${g.givenUp ? 'given up for good — those powers are off (MitS p.33)' : (source[g.source] ?? esc(g.source))})</em></span>
        ${GeasSurrender.canGiveUp(g) && !g.givenUp ? `<button type="button" data-sr-init="giveUpPowerGeas" data-geas-id="${esc(g.id)}" title="Stop obeying this geas for good: its powers are lost with the Magic it offset, and no new geas or initiation after (MitS p.33)">Give up…</button>` : ''}
        <a data-sr-init="removePowerGeas" data-geas-id="${esc(g.id)}" title="Remove this geas (a correction — the record only)">✕</a>
      </div>`;
    }).join('');
  },

  /** A magician adept's Magical Power line: what Sorcery and Conjuring run on, the power focus box (MitS pp.22, 24). */
  magicalPowerHtml(actor) {
    const sys = actor.system;
    if ((sys.magicType ?? '') !== 'Adept') return '';
    const mp = MagicalPower.find(actor.items);
    if (!mp && !sys.magicalPowerLost) return '';
    const off = !!mp && AdeptGeasa.powerOff(mp.system, sys.powerGeasa);
    const lost = !!sys.magicalPowerLost && !mp;
    const bad = !!MagicalPower.barredWhy({ off, lost });
    return `
        <div style="font-size:12px;margin-top:6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <span class="${bad ? 'sr-alert sr-alert--danger' : ''}" style="${bad ? 'padding:0 6px' : 'color:var(--sr-muted)'}">${esc(MagicalPower.note({ level: MagicalPower.level(mp), off, lost, focus: sys.powerFocusMagic }))}</span>
          <label title="Magic Attribute Points from a bonded power focus. They add to Magical Skills only, never to adept powers, and give no Power Points (MitS p.24)">
            Power focus Magic <input type="number" min="0" step="1" style="width:44px" data-sr-init="powerFocusMagic" value="${sys.powerFocusMagic ?? 0}"/></label>
        </div>`;
  },

  /** Asked before a new geas or an initiation once a geas was given up — a warning, never a refusal (MitS p.33). */
  async warnClosed(actor, what) {
    const msg = GeasSurrender.warning(actor.system, what);
    if (!msg) return true;
    return !!await foundry.applications.api.DialogV2.confirm({ window: { title: 'Geas given up' }, content: `<p>${esc(msg)}</p>` });
  },

  /** A line in the chat and the date, for a geas given up. */
  _stamp() { return new Date().toISOString().slice(0, 10); },

  /** A magician gives up ALL the geasa that stand for lost Magic, at once and for good (MitS p.33). */
  async giveUpAll(actor) {
    const sys = actor.system;
    const gone = GeasSurrender.allAtOnce(Geasa.list(sys.geasa));
    if (!gone.length) { ui.notifications.warn(`${actor.name} holds no geas that can be given up (voluntary and ordeal ones never can — MitS pp.33, 60).`); return; }
    const kept = Geasa.list(sys.geasa).filter(g => !gone.includes(g));
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: 'Give up all geasa' },
      content: `<p>MitS p.33: giving up geasa is for good. ${esc(actor.name)} may no longer work magic as if they still had the Magic Points
        the geasa offset (${gone.length} point${gone.length === 1 ? '' : 's'} — gone), and may <strong>never take another geas or initiate</strong>.
        It starts them on the path to burnout (p.30). All of them go at once.${kept.length ? ` (${kept.length} ordeal geas${kept.length === 1 ? '' : 'a'} cannot be given up and stay.)` : ''}</p>
        <p>Give up: ${esc(gone.map(g => `${Geasa.label(g.kind)}${g.note ? ` (${g.note})` : ''}`).join(', '))}.</p>`,
    });
    if (!ok) return;
    const when = SR3EInitiation._stamp();
    await actor.update({
      'system.geasa': kept, 'system.geasClosed': true,
      'system.geasaGivenUp': [...(sys.geasaGivenUp ?? []), ...gone.map(g => GeasSurrender.record(g, 'magician', [], when))],
    });
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p>${esc(actor.name)} gave up ${gone.length} geas${gone.length === 1 ? '' : 'a'} for good: the Magic is gone, no new geas, no more initiating (MitS p.33).</p>` });
  },

  /** An adept gives up ONE geas for good: the powers under it stop for good (MitS p.33). */
  async giveUpPowerGeas(actor, id) {
    const sys = actor.system;
    const g = AdeptGeasa.find(sys.powerGeasa, id);
    if (!g) return;
    if (!GeasSurrender.canGiveUp(g)) { ui.notifications.warn(GeasSurrender.whyNot(g)); return; }
    const under = [...actor.items].filter(i => i.type === 'adeptpower' && i.system.geasId === id);
    const mpUnder = under.some(p => MagicalPower.isPower(p));
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: 'Give up this geas' },
      content: `<p>MitS p.33: giving up a geas is for good. ${esc(actor.name)} may no longer use ${under.length ? esc(under.map(p => p.name).join(', ')) : 'the powers under it'},
        the lost Magic is truly gone, and they may <strong>never take another geas or initiate</strong>. It starts them on the path to burnout (p.30).</p>
        ${mpUnder ? '<p class="sr-alert sr-alert--danger">Magical Power is under it: no Magical Skill may ever be used again (MitS p.24).</p>' : ''}`,
    });
    if (!ok) return;
    const when = SR3EInitiation._stamp();
    await actor.update({
      'system.powerGeasa': AdeptGeasa.list(sys.powerGeasa).map(x => x.id === id ? { ...x, givenUp: true, broken: true } : x),
      'system.geasClosed': true,
      'system.geasaGivenUp': [...(sys.geasaGivenUp ?? []), GeasSurrender.record(g, 'adept', under.map(p => p.name), when)],
    });
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p>${esc(actor.name)} gave up a ${esc(Geasa.label(g.kind))} geas for good: ${under.length ? esc(under.map(p => p.name).join(', ')) : 'its powers'} off for good, no new geas, no more initiating (MitS p.33).</p>` });
  },

  /** The Magic-tab block: grade, geasa, techniques, and the buttons. */
  html(actor) {
    const sys = actor.system;
    const geasa = Geasa.list(sys.geasa);
    const known = Array.isArray(sys.metamagic) ? sys.metamagic : [];
    const log = Array.isArray(sys.initiationLog) ? sys.initiationLog : [];
    const wil = sys.attributes?.willpower?.base ?? 0;
    const magic = sys.attributes?.magic?.base ?? 0;
    const broken = Geasa.anyBroken(geasa);
    const geasRows = geasa.map(g => `
      <div style="display:flex;gap:6px;align-items:center;font-size:12px;padding:2px 0">
        <label style="display:flex;gap:4px;align-items:center" title="Tick when a geas is broken: Magic drops by one per geas and every Magical Skill Test takes +1 TN per geas (MitS p.33).">
          <input type="checkbox" data-sr-init="toggleGeasBroken" data-geas-id="${esc(g.id)}" ${g.broken ? 'checked' : ''}/> broken
        </label>
        <strong>${esc(Geasa.label(g.kind))}</strong>
        <span style="color:var(--sr-muted);flex:1">${esc(g.note)}${g.source === 'ordeal' ? ' (ordeal — can never be removed)' : ''}</span>
        <a data-sr-init="removeGeas" data-geas-id="${esc(g.id)}" title="Remove this geas (the book sheds one only at initiation — MitS p.58)">✕</a>
      </div>`).join('');
    const techRows = known.map((t, i) => `
      <span style="display:inline-flex;gap:4px;align-items:center;padding:1px 6px;border:1px solid var(--sr-border);border-radius:var(--r);font-size:12px"
            title="${esc(Initiation.technique(t.key)?.label ?? t.key)} — ${Initiation.technique(t.key)?.book ?? 'MitS'} p.${Initiation.technique(t.key)?.page ?? '?'}${t.grade ? `, grade ${t.grade}` : ''}">
        ${esc(SR3EInitiation.techniqueLabel(t))}<a data-sr-init="removeTechnique" data-index="${i}" title="Remove">✕</a>
      </span>`).join(' ');
    const next = (sys.initiateGrade ?? 0) + 1;
    const isAdept = (sys.magicType ?? '') === 'Adept';
    const powerRows = isAdept ? SR3EInitiation.powerGeasaHtml(actor) : '';
    const held = AdeptGeasa.held(sys);
    return `
      <div class="sr-initiation" style="margin-bottom:12px;padding:8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
          <div style="font-size:11px;color:var(--sr-muted);text-transform:uppercase;letter-spacing:0.05em;flex:1">Initiation · Geasa · Metamagic <span title="Magic in the Shadows pp.30-34, 57-79">(MitS)</span></div>
          <button type="button" data-sr-init="initiate" title="Initiate to grade ${next}: Good Karma ${Initiation.cost(next)} alone, ${Initiation.cost(next, { ordeal: true })} with an ordeal, ${Initiation.cost(next, { group: true })} in a group, ${Initiation.cost(next, { group: true, ordeal: true })} in a group with an ordeal (MitS p.58)">✦ Initiate to grade ${next}…</button>
          <button type="button" data-sr-init="tests" title="Meditation ordeal, astral quest preparation, astral signature and learning a technique — rolled (MitS pp.58-61, 69-70)">🎲 Initiation tests…</button>
          <button type="button" data-sr-init="magicLossCheck" title="Offer a Magic Loss check for drug abuse, stimpatch overuse, straying from the totem's path or astral disruption (SR3 p.160, p.163, p.176; MitS p.31, p.93) — a card with the player's own roll">🎲 Magic Loss check…</button>
          <button type="button" data-sr-init="stimpatchDay" title="End of a day with more than one stimpatch: the Magic Test against the total of their ratings; no successes offers the Magic Loss check (MitS p.31)">🧪 Stimpatch day…</button>
          <button type="button" data-sr-init="loseMagicPoint" title="Lose a point of Magic, and take a geas to keep working as if you still had it (MitS p.31, p.33)">⬇ Lose a Magic point…</button>
        </div>
        <div style="font-size:12px;margin-bottom:4px">Geasa ${held} / ${wil} (unaugmented Willpower)
          ${broken ? `<span class="sr-alert sr-alert--danger" style="padding:0 6px">⚠ broken: Magic −${Geasa.magicLostToBreak(geasa, magic)}, Magical Skill Tests +${Geasa.skillTN(geasa)} TN</span>` : ''}
          ${(sys.attributes?.magic?.base ?? 0) > 0 && geasa.length ? `<span style="color:var(--sr-muted)"> — kept geasa add ${Geasa.magicBonus(geasa, magic)} to Magic</span>` : ''}</div>
        ${geasRows}${powerRows}${geasRows || powerRows ? '' : '<div style="font-size:12px;color:var(--sr-dim)">No geasa.</div>'}
        ${!isAdept && GeasSurrender.allAtOnce(geasa).length ? `<button type="button" data-sr-init="giveUpAll" title="Stop obeying ALL your lost-Magic geasa at once, for good (MitS p.33)">Give up all geasa for good…</button>` : ''}
        ${GeasSurrender.closed(sys) ? `<div class="sr-alert sr-alert--warn" style="font-size:12px;margin-top:4px">⛔ Gave up a geas (MitS p.33): no new geas, no more initiating — on the road to burnout (p.30). ${
          (sys.geasaGivenUp ?? []).map(x => esc(`${Geasa.label(x.kind)}${x.note ? ` (${x.note})` : ''}${x.when ? `, ${x.when}` : ''}`)).join('; ')}</div>` : ''}
        ${SR3EInitiation.magicalPowerHtml(actor)}
        <div style="font-size:12px;margin-top:6px">Metamagic: ${techRows || '<span style="color:var(--sr-dim)">none learned</span>'}</div>
        ${SR3EInitiation.techniquesHtml(known)}
        ${game.sr3e.SR3EPossession.statusHtml(actor)}
        ${game.sr3e.SR3EInsectHive.blockHtml(actor)}
        ${(sys.signatureFailures ?? 0) ? `<div style="font-size:12px;color:var(--sr-muted)">Astral signature attempts failed: ${sys.signatureFailures} (next TN +${sys.signatureFailures})</div>` : ''}
        ${sys.thesis?.written ? `<div style="font-size:12px;color:var(--sr-muted)">Thesis written (${sys.thesis.days} day${sys.thesis.days === 1 ? '' : 's'}${sys.thesis.skill ? `, ${esc(sys.thesis.skill)}` : ''}) — guard its copies: all destroyed costs a Magic point (MitS p.61)</div>` : ''}
        ${SR3EInitiation.groupsHtml(actor)}
        ${log.length ? `<details style="font-size:12px;margin-top:4px"><summary>Initiation record (${log.length})</summary>${log.map(l =>
          `<div>Grade ${l.grade}: ${esc(Initiation.option(l.option)?.label ?? l.option)}${l.ordeal ? `, ${esc(Initiation.ordeal(l.ordeal)?.label ?? l.ordeal)}` : ''}${l.group ? ', group' : ''} — ${l.cost} Karma${l.note ? ` — ${esc(l.note)}` : ''}</div>`).join('')}</details>` : ''}
      </div>`;
  },

  techniqueLabel(t) {
    const label = Initiation.technique(t.key)?.label ?? t.key;
    if (!t.area) return label;
    const area = Centering.AREAS.find(a => a.key === t.area)?.label ?? t.area.replace(/^special:/, '');
    return `${label}: ${area}`;
  },

  /** What each technique known does (the stated notes, MitS pp.70-79), and the buttons for the ones with a test. */
  techniquesHtml(known) {
    const keys = [...new Set((known ?? []).map(t => t.key))];
    const btn = (key, action, label) => (knows(known, key) ? `<button type="button" data-sr-init="${action}">${label}</button>` : '');
    const buttons = [btn('cleansing', 'cleanse', '🧹 Cleanse…'), btn('divining', 'divine', '🔮 Divine…'),
      btn('possessing', 'possess', '🫥 Possess…'), btn('sacrificing', 'sacrifice', '🩸 Sacrifice…'), btn('tattoo', 'tattoo', '🖋 Tattoo quickening…'), btn('centering', 'opentest', '🎲 Open Test…'),
      `<button type="button" data-sr-init="pierce" title="An observer reading a masked aura (MitS p.76)">👁 See through masking…</button>`].join(' ');
    return `
      <div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap">${buttons}</div>
      ${keys.length ? `<details style="font-size:12px;margin-top:4px"><summary>What the techniques do</summary>${keys.map(k => NOTES[k]
        ? `<div style="margin:3px 0"><strong>${esc(Initiation.technique(k)?.label ?? k)}</strong> <span style="color:var(--sr-muted)">(${NOTES[k].book ?? 'MitS'} p.${NOTES[k].page})</span> — ${esc(NOTES[k].text)}</div>` : '').join('')}</details>` : ''}`;
  },

  /** The character's magical groups and broken strictures (MitS pp.62-63). Groups are the GM's to edit. */
  groupsHtml(actor) {
    const mine = MagicGroups.memberOf(groupList(), actorRef(actor));
    const breaches = actor.system.strictureBreaches ?? [];
    const rows = mine.map(g => {
      const own = MagicGroups.breaches(breaches, g.id);
      return `<div style="border-top:1px solid var(--sr-border);padding:4px 0">
        <div><strong>${esc(g.name)}</strong> <span style="color:var(--sr-muted)">${esc(MagicGroups.TYPES.find(t => t.key === g.type)?.label)} · ${g.linked ? '🔗 linked' : 'no link'}${MagicGroups.duesOf(g) ? ` · dues ${MagicGroups.duesOf(g)}¥` : ''}${g.level ? ` · ${esc(GroupResources.label(g.level))} resources` : ''}${g.patron.on ? ' · 🏛 patron' : ''}</span></div>
        <div style="color:var(--sr-muted)">${g.strictures.map(k => `<span title="${esc(MagicGroups.stricture(k).hint)} (MitS p.63)">${MagicGroups.label(k)}</span>`).join(' · ') || 'No strictures'}</div>
        ${own.map(b => `<div style="color:var(--sr-red)">⚠ broke ${esc(MagicGroups.label(b.stricture))}${b.note ? ` — ${esc(b.note)}` : ''} <a data-sr-init="removeBreach" data-breach-id="${esc(b.id)}" title="Remove this entry">✕</a></div>`).join('')}
        <button type="button" data-sr-init="addBreach" data-group-id="${g.id}" title="Record a broken stricture — settled by a Magic Test at your next initiation with this group (MitS p.62)">+ Broken stricture…</button>
      </div>`;
    }).join('');
    return `<div style="font-size:12px;margin-top:6px">Magical groups: ${mine.length ? '' : '<span style="color:var(--sr-dim)">none</span>'}
      ${game.user.isGM ? '<button type="button" data-sr-init="openGroups" title="Create and edit magical groups (MitS pp.62-65)">🔮 Magical Groups…</button>' : ''}${rows}</div>`;
  },

  async addBreach(actor, groupId) {
    const group = groupList().find(g => g.id === groupId);
    if (!group) return;
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Broken stricture` },
      content: `<div style="display:grid;gap:6px;font-size:12px">
        <select id="b-str">${group.strictures.map(k => `<option value="${k}">${MagicGroups.label(k)}</option>`).join('')}</select>
        <input id="b-note" placeholder="What happened"/>
        <div style="color:var(--sr-muted)">Each entry is one violation; the next initiation needs one success per violation on a Magic Test (MitS p.62).</div></div>`,
      buttons: [
        { label: 'Record', action: 'ok', default: true, callback: (_e, _b, d) => { r = { s: d.element.querySelector('#b-str')?.value, note: d.element.querySelector('#b-note')?.value ?? '' }; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (r?.s) await recordBreach(actor, groupId, r.s, r.note);
  },

  async removeBreach(actor, id) {
    await actor.update({ 'system.strictureBreaches': (actor.system.strictureBreaches ?? []).filter(b => b.id !== id) });
  },

  /** Wire the block's controls (sheet `_onRender`). */
  wire(sheet, root) {
    const actor = sheet.actor;
    const on = (sel, fn) => root.querySelectorAll(sel).forEach(el => el.addEventListener('click', ev => { ev.preventDefault(); fn(el); }));
    on('[data-sr-init="initiate"]', () => SR3EInitiation.initiate(actor));
    on('[data-sr-init="tests"]', () => SR3EInitiationTests.open(actor));
    on('[data-sr-init="magicLossCheck"]', () => SR3EInitiation.offerMagicLossCheck(actor));
    on('[data-sr-init="stimpatchDay"]', () => SR3EInitiation.stimpatchDay(actor));
    on('[data-sr-init="loseMagicPoint"]', () => SR3EInitiation.losePoint(actor));
    on('[data-sr-init="addBreach"]', el => SR3EInitiation.addBreach(actor, el.dataset.groupId));
    on('[data-sr-init="removeBreach"]', el => SR3EInitiation.removeBreach(actor, el.dataset.breachId));
    on('[data-sr-init="openGroups"]', () => SR3EMagicGroups.open());
    on('[data-sr-init="cleanse"]', () => game.sr3e.SR3EMetamagic.openCleanse(actor));
    on('[data-sr-init="divine"]', () => game.sr3e.SR3EMetamagic.openDivine(actor));
    on('[data-sr-init="pierce"]', () => game.sr3e.SR3EMetamagic.openPierce(actor));
    on('[data-sr-init="insectHive"]', () => game.sr3e.SR3EInsectHive.openHive(actor));
    on('[data-sr-init="insectPotencyRoll"]', () => game.sr3e.SR3EInsectHive.rollPotency(actor));
    on('[data-sr-init="insectMosquito"]', () => game.sr3e.SR3EInsectHive.openMosquito());
    on('[data-sr-init="insectMantid"]', () => game.sr3e.SR3EInsectHive.openMantid());
    root.querySelectorAll('input[data-sr-init="insectPotency"]').forEach(el =>
      el.addEventListener('change', () => actor.update({ 'system.insectPotency': Math.max(0, Math.trunc(Number(el.value) || 0)) })));
    on('[data-sr-init="possess"]', () => game.sr3e.SR3EPossession.open(actor));
    on('[data-sr-init="endPossession"]', () => game.sr3e.SR3EPossession.end({ actorId: actorRef(actor) }));
    on('[data-sr-init="sacrifice"]', () => game.sr3e.SR3EMetamagic.openSacrifice(actor));
    on('[data-sr-init="opentest"]', () => game.sr3e.SR3EMetamagic.openOpenTest(actor));
    on('[data-sr-init="tattoo"]', () => game.sr3e.SR3EMetamagic.openTattoo(actor));
    on('[data-sr-init="giveUpAll"]', () => SR3EInitiation.giveUpAll(actor));
    on('[data-sr-init="giveUpPowerGeas"]', el => SR3EInitiation.giveUpPowerGeas(actor, el.dataset.geasId));
    root.querySelectorAll('input[data-sr-init="powerFocusMagic"]').forEach(el =>
      el.addEventListener('change', () => actor.update({ 'system.powerFocusMagic': Math.max(0, Math.trunc(Number(el.value) || 0)) })));
    on('[data-sr-init="removeGeas"]', el => SR3EInitiation.removeGeas(actor, el.dataset.geasId));
    on('[data-sr-init="removeTechnique"]', el => SR3EInitiation.removeTechnique(actor, Number(el.dataset.index)));
    on('[data-sr-init="geasPower"]', el => SR3EInitiation.geasPower(actor, el.dataset.itemId));
    on('[data-sr-init="removePowerGeas"]', el => SR3EInitiation.removePowerGeas(actor, el.dataset.geasId));
    root.querySelectorAll('input[data-sr-init="togglePowerGeas"]').forEach(el =>
      el.addEventListener('change', () => SR3EInitiation.togglePowerBroken(actor, el.dataset.geasId, el.checked)));
    root.querySelectorAll('input[data-sr-init="toggleGeasBroken"]').forEach(el =>
      el.addEventListener('change', () => SR3EInitiation.toggleBroken(actor, el.dataset.geasId, el.checked)));
  },

  async toggleBroken(actor, id, broken) {
    const geasa = Geasa.list(actor.system.geasa).map(g => ({ ...g, broken: g.id === id ? !!broken : g.broken }));
    await actor.update({ 'system.geasa': geasa }, { ledgerReason: undefined });
  },

  async removeGeas(actor, id) {
    const geasa = Geasa.list(actor.system.geasa).filter(g => g.id !== id);
    await actor.update({ 'system.geasa': geasa });
  },

  async togglePowerBroken(actor, id, broken) {
    const list = AdeptGeasa.list(actor.system.powerGeasa).map(g => ({ ...g, broken: g.id === id ? !!broken : g.broken }));
    await actor.update({ 'system.powerGeasa': list });
  },

  /** Remove a power geas and take it off its powers. The book never removes a voluntary or ordeal one — asked first. */
  async removePowerGeas(actor, id) {
    const g = AdeptGeasa.find(actor.system.powerGeasa, id);
    if (!g) return;
    if (g.source !== 'loss' && !await foundry.applications.api.DialogV2.confirm({
      window: { title: 'Remove geas' },
      content: `<p>MitS p.${g.source === 'ordeal' ? '60: an ordeal geas can never be removed' : '33: a voluntary geas cannot be removed'}. Remove it anyway (a correction, or the GM's call)?</p>`,
    })) return;
    const under = [...actor.items].filter(i => i.type === 'adeptpower' && i.system.geasId === id);
    if (under.length) await actor.updateEmbeddedDocuments('Item', under.map(p => ({ _id: p.id, 'system.geasId': '' })));
    await actor.update({ 'system.powerGeasa': AdeptGeasa.list(actor.system.powerGeasa).filter(x => x.id !== id) });
  },

  /** ⛓ on a power: put it under one geas — an existing one, or a new voluntary one (MitS p.33). */
  async geasPower(actor, itemId) {
    const item = actor.items.get(itemId);
    if (!item) return;
    const sys = actor.system;
    const geasa = AdeptGeasa.list(sys.powerGeasa);
    const current = AdeptGeasa.find(geasa, item.system.geasId);
    const total = AdeptGeasa.baseCost(item.system);
    const room = AdeptGeasa.room(sys, sys.attributes?.willpower?.base ?? 0);
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${item.name} — Geas` },
      content: `<p style="font-size:12px">One geas per power; one geas may cover several powers. A voluntary geas costs 75 %
          (${total} → ${AdeptGeasa.geasedCost(total)} Power Points); one for lost Magic or an ordeal gives no discount (MitS pp.33, 60).</p>
        ${current && current.source !== 'loss' ? `<p class="sr-alert sr-alert--warn">This power is under a ${current.source} geas, which the book never removes.</p>` : ''}
        <select id="pg-pick" style="width:100%">
          <option value="">No geas</option>
          ${geasa.map(g => `<option value="${esc(g.id)}" ${g.id === current?.id ? 'selected' : ''}>${esc(Geasa.label(g.kind))} ${esc(g.note)} (${g.source})</option>`).join('')}
          ${AdeptGeasa.kinds().map(k => `<option value="new:${k.key}">New voluntary: ${k.label}</option>`).join('')}
        </select>
        <input id="pg-note" placeholder="Details of a new geas (the hours, the item, the place…)" style="width:100%;margin-top:4px"/>
        ${room ? '' : '<p class="sr-alert sr-alert--warn">Geasa are already at unaugmented Willpower (MitS p.33) — a new one goes over.</p>'}
        <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">The GM may disallow a geas that doesn't limit the power enough.</div>`,
      buttons: [
        { label: 'Apply', action: 'ok', default: true, callback: (_e, _b, d) => {
          r = { pick: d.element.querySelector('#pg-pick')?.value ?? '', note: d.element.querySelector('#pg-note')?.value ?? '' };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!r) return;
    if (r.pick.startsWith('new:') && !await SR3EInitiation.warnClosed(actor, 'geas')) return;
    let list = geasa;
    let id = r.pick;
    if (r.pick.startsWith('new:')) {
      const g = AdeptGeasa.make(r.pick.slice(4), r.note, 'voluntary');
      list = [...list, g];
      id = g.id;
    }
    await item.update({ 'system.geasId': id });
    // A voluntary geas left with no power is nothing at all; lost-point and ordeal ones stay.
    const used = new Set([...actor.items].filter(i => i.type === 'adeptpower').map(i => i.system.geasId));
    list = list.filter(g => g.source !== 'voluntary' || used.has(g.id));
    await actor.update({ 'system.powerGeasa': list });
  },

  /** An adept's lost point: 1 Power Point of powers may be geased to keep them (MitS p.33, SR3 p.168). */
  async loseAdeptPoint(actor) {
    const sys = actor.system;
    const base = sys.attributes?.magic?.base ?? 0;
    const geasa = AdeptGeasa.list(sys.powerGeasa);
    const room = base - 1 > 0 && AdeptGeasa.room(sys, sys.attributes?.willpower?.base ?? 0);
    const free = [...actor.items].filter(i => i.type === 'adeptpower' && !AdeptGeasa.find(geasa, i.system.geasId));
    const mage = SR3EInitiation.kind(actor) === 'magicianAdept';
    const mp = mage ? MagicalPower.find(actor.items) : null;
    const mpLevel = MagicalPower.level(mp);
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Lose a Magic point` },
      content: `<p style="font-size:12px">Magic ${base} → ${base - 1}. The adept gives up 1 Power Point of powers (SR3 p.168),
          unless the GM puts a geas on 1 point worth of them (MitS p.33). The geas is chosen now or never.</p>
        ${mp ? `<label style="display:block;margin:6px 0"><input type="checkbox" id="mp-take" checked/> Take the point off Magical Power
          (level ${mpLevel} → ${mpLevel - 1}) before any other power (MitS p.22)${mpLevel <= 1 ? ' — <strong>at 0 the Magical Skills are lost for good, and Magical Power can never be regained</strong>' : ''}.
          Not taken when a geas on powers (below) keeps the point instead.</label>` : ''}
        ${GeasSurrender.closed(sys) ? `<p class="sr-alert sr-alert--warn">${esc(GeasSurrender.warning(sys, 'geas'))}</p>` : ''}
        <label style="display:block;margin:6px 0"><input type="checkbox" id="geas-take" ${room ? 'checked' : 'disabled'}/> Geas powers for this point${room ? '' : ' (not possible: at the Willpower limit, or Magic would reach 0)'}</label>
        <div style="max-height:160px;overflow:auto">${free.map(p => `
          <label style="display:block;font-size:12px"><input type="checkbox" class="geas-power" value="${p.id}" data-cost="${AdeptGeasa.baseCost(p.system)}"/>
            ${esc(p.name)} (${AdeptGeasa.baseCost(p.system)} PP)</label>`).join('') || '<em>No power without a geas.</em>'}</div>
        <div id="geas-sum" style="font-size:12px;margin:4px 0"></div>
        <select id="geas-kind" style="width:100%">${AdeptGeasa.kinds().map(g => `<option value="${g.key}">${g.label}</option>`).join('')}</select>
        <input id="geas-note" placeholder="Details (the domain, the item, the condition…)" style="width:100%;margin-top:4px"/>`,
      buttons: [
        { label: 'Lose the point', action: 'ok', default: true, callback: (_e, _b, d) => {
          const el = d.element;
          r = { take: !!el.querySelector('#geas-take')?.checked, kind: el.querySelector('#geas-kind')?.value,
                note: el.querySelector('#geas-note')?.value ?? '',
                ids: [...el.querySelectorAll('.geas-power:checked')].map(x => x.value),
                mp: !!el.querySelector('#mp-take')?.checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_e, d) => {
        const el = d.element;
        const upd = () => {
          const sum = [...el.querySelectorAll('.geas-power:checked')].reduce((n, x) => n + Number(x.dataset.cost), 0);
          el.querySelector('#geas-sum').textContent = `Chosen: ${sum} Power Points${sum === 1 ? '' : ' — the book says 1 point worth'}`;
        };
        el.querySelectorAll('.geas-power').forEach(x => x.addEventListener('change', upd)); upd();
      },
    });
    if (!r) return;
    if (r.take && room && !await SR3EInitiation.warnClosed(actor, 'geas')) return;
    let note = `Magic ${base} → ${base - 1}`;
    const update = { 'system.attributes.magic.base': base - 1 };
    const geased = r.take && room;
    if (geased) {
      const g = AdeptGeasa.make(r.kind, r.note, 'loss');
      update['system.powerGeasa'] = [...geasa, g];
      if (r.ids.length) await actor.updateEmbeddedDocuments('Item', r.ids.map(id => ({ _id: id, 'system.geasId': g.id })));
      note += `, took a ${Geasa.label(r.kind)} geas on ${r.ids.map(id => actor.items.get(id)?.name).filter(Boolean).join(', ') || 'no power yet'}`;
    }
    // A magician adept's point comes off Magical Power first, unless the geas keeps it (MitS pp.22, 33).
    if (mp && r.mp && !(geased && r.ids.length)) {
      const out = MagicalPower.loss(mpLevel, 1);
      if (out.lost) {
        await mp.delete();
        update['system.magicalPowerLost'] = true;
        note += ', Magical Power gone: the Magical Skills are lost for good (MitS p.22)';
      } else {
        await mp.update({ 'system.level': out.level });
        note += `, Magical Power ${mpLevel} → ${out.level}`;
      }
    } else if (!geased) {
      note += ', and 1 Power Point of powers is given up (remove them from the sheet)';
    }
    await actor.update(update);
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p>${esc(actor.name)}: ${esc(note)} (MitS p.33).</p>` });
  },

  async removeTechnique(actor, i) {
    const known = [...(actor.system.metamagic ?? [])];
    known.splice(i, 1);
    await actor.update({ 'system.metamagic': known });
  },

  /** Offer a Magic Loss check as a card (TODO 236): the cause is picked, the roll stays the player's (SR3 p.160). */
  async offerMagicLossCheck(actor) {
    if (!MagicLoss.checkable(actor.system.attributes?.magic?.base)) { ui.notifications.warn(`${actor.name} has no Magic to lose.`); return; }
    const keys = ['stimulants', 'stimpatch', 'totem', 'disruption', 'quest'];
    let key = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Magic Loss check` },
      content: `<p style="font-size:12px">What calls for it? A card is posted with the check as a button — the player rolls it, nothing is rolled here.</p>
        <select id="ml-key" style="width:100%">${keys.map(k => `<option value="${k}">${esc(MagicLoss.trigger(k).label)} — ${esc(MagicLoss.trigger(k).page)}</option>`).join('')}</select>`,
      buttons: [
        { label: 'Post the card', action: 'ok', default: true, callback: (_e, _b, d) => { key = d.element.querySelector('#ml-key')?.value; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!key) return;
    const t = MagicLoss.trigger(key);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔮 ${esc(actor.name)}: ${esc(t.label)}</div>
        <div class="sr-heal-line">${esc(t.note)}</div>${MagicLoss.buttonHtml(key, actorRef(actor), esc)}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  },

  /**
   * A stimpatch day's Magic Test (MitS p.31, TODO 424): the ratings of every patch used in 24 hours are totalled and
   * the Magic Attribute is rolled against that total. No successes → a card offers the Magic Loss check; the check
   * itself is the player's button, never rolled here. One patch, or none, needs no test — said, and rolled if asked.
   */
  async stimpatchDay(actor) {
    if (!MagicLoss.checkable(actor.system.attributes?.magic?.base)) { ui.notifications.warn(`${actor.name} has no Magic to lose.`); return; }
    let text = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Stimpatch day` },
      content: `<p style="font-size:12px">The rating of each stimpatch used in the last 24 hours (MitS p.31: only a day with more than one calls for the test). The test is Magic against the total.</p>
        <input type="text" id="sp-ratings" placeholder="e.g. 4, 6" style="width:100%" autofocus/>`,
      buttons: [
        { label: '🎲 Roll the Magic Test', action: 'ok', default: true, callback: (_e, _b, d) => { text = d.element.querySelector('#sp-ratings')?.value ?? ''; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (text === null) return;
    const day = MagicLoss.stimpatchDay(MagicLoss.parseRatings(text));
    if (!day.total) { ui.notifications.warn('Enter at least one stimpatch rating.'); return; }
    if (!day.required) ui.notifications.warn(`${actor.name}: one stimpatch in a day calls for no test (MitS p.31) — rolled anyway.`);
    const magic = Math.max(1, actor.system.attributes?.magic?.value ?? actor.system.attributes?.magic?.base ?? 1);
    await game.sr3e.SR3EActor.rollThen(actor, magic, day.tn, {
      label: `Stimpatch day — Magic Test (${actor.name}, ${magic} dice vs TN ${day.tn})`,
      followUp: { kind: 'stimpatchDay', ctx: { actorId: actorRef(actor), total: day.total, count: day.count, tn: day.tn } },
    });
  },

  /** `rollThen` follow-up: the Magic Test is rolled; no successes offers the Magic Loss check (never rolls it). */
  async stimpatchRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const successes = res?.successes ?? 0;
    const needs = MagicLoss.stimpatchNeedsCheck(successes);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🧪 ${esc(actor.name)}: stimpatch day, Magic Test vs ${ctx.total}</div>
        <div class="sr-heal-line">${ctx.count} stimpatch${ctx.count === 1 ? '' : 'es'}, total rating ${ctx.total}: <strong>${successes}</strong> success${successes === 1 ? '' : 'es'} (TN ${ctx.tn}).
        ${needs ? 'No successes — a Magic Loss check is called for (MitS p.31).' : 'The body shrugs it off — no check.'}</div>
        ${needs ? MagicLoss.buttonHtml('stimpatch', ctx.actorId, esc) : ''}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  },

  /** A point of Magic is lost: the base drops one, and a geas may be taken for it (MitS p.31-33). */
  async losePoint(actor) {
    const sys = actor.system;
    const base = sys.attributes?.magic?.base ?? 0;
    if (base <= 0) { ui.notifications.warn(`${actor.name} has no Magic to lose.`); return; }
    if ((sys.magicType ?? '') === 'Adept') return SR3EInitiation.loseAdeptPoint(actor);
    const wil = sys.attributes?.willpower?.base ?? 0;
    const geasa = Geasa.list(sys.geasa);
    const room = Geasa.canTake(geasa, wil, base);
    const geasGroups = MagicGroups.memberOf(groupList(), actorRef(actor)).filter(g => MagicGroups.has(g, 'geas'));
    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Lose a Magic point` },
      content: `<p style="font-size:12px">Magic ${base} → ${base - 1}. A geas lets ${esc(actor.name)} work as if the point were still there — chosen now or never for this point (MitS p.31, p.33). Geasa held ${geasa.length} of ${wil}.</p>
        <label style="display:block;margin:6px 0"><input type="checkbox" id="geas-take" ${room ? 'checked' : 'disabled'}/> Take a geas for this point${room ? '' : ' (not possible: at the Willpower limit, or Magic would reach 0)'}</label>
        <select id="geas-kind" style="width:100%">${Geasa.STANDARD.map(g => `<option value="${g.key}">${g.label}</option>`).join('')}</select>
        <input id="geas-note" placeholder="Details (the domain, the item, the condition…)" style="width:100%;margin-top:4px"/>
        <div id="geas-hint" style="font-size:11px;color:var(--sr-muted);margin-top:4px"></div>
        ${geasGroups.length ? `<label id="geas-breach-row" style="display:block;margin-top:6px;font-size:12px">
          <input type="checkbox" id="geas-breach" ${room ? 'checked' : ''}/> Record a broken Geasa stricture (${esc(geasGroups.map(g => g.name).join(', '))}, MitS p.63)</label>` : ''}`,
      buttons: [
        { label: 'Lose the point', action: 'ok', default: true, callback: (_e, _b, d) => {
          const el = d.element;
          result = { take: !!el.querySelector('#geas-take')?.checked, kind: el.querySelector('#geas-kind')?.value, note: el.querySelector('#geas-note')?.value ?? '',
                     breach: !!el.querySelector('#geas-breach')?.checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_e, d) => {
        const sel = d.element.querySelector('#geas-kind'); const hint = d.element.querySelector('#geas-hint');
        const upd = () => { hint.textContent = Geasa.STANDARD.find(g => g.key === sel.value)?.hint ?? ''; };
        sel.addEventListener('change', upd); upd();
        const take = d.element.querySelector('#geas-take'), row = d.element.querySelector('#geas-breach-row');
        const rowShow = () => { if (row) row.style.display = take.checked ? 'none' : 'block'; };
        take.addEventListener('change', rowShow); rowShow();
      },
    });
    if (!result) return;
    if (result.take && room && !await SR3EInitiation.warnClosed(actor, 'geas')) return;
    const update = { 'system.attributes.magic.base': base - 1 };
    let note = `Magic ${base} → ${base - 1}`;
    if (result.take && room && (base - 1) > 0) {
      update['system.geasa'] = [...geasa, Geasa.make(result.kind, result.note, 'loss')];
      note += `, took a ${Geasa.label(result.kind)} geas`;
    }
    await actor.update(update, { ledgerReason: undefined });
    if (!result.take && result.breach) for (const g of geasGroups) await recordBreach(actor, g.id, 'geas', 'refused a geas for a lost Magic point');
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p>${esc(actor.name)}: ${esc(note)} (MitS p.33).</p>` });
  },

  /** The initiation dialog: one grade, its Karma, an ordeal, and one of the three options (MitS p.58). */
  async initiate(actor) {
    const sys = actor.system;
    if (!game.sr3e.SR3EActor.hasGoodKarma(actor)) { ui.notifications.warn(`${actor.name} carries no Good Karma (NPCs don't).`); return; }
    const base = sys.attributes?.magic?.base ?? 0;
    if (!Initiation.canInitiate(base)) { ui.notifications.warn(`${actor.name} isn't Awakened — only magicians, aspected magicians and adepts initiate (MitS p.57).`); return; }
    if (!await SR3EInitiation.warnClosed(actor, 'initiate')) return;
    const kind = SR3EInitiation.kind(actor);
    const adept = kind === 'adept' || kind === 'magicianAdept';
    const grade = sys.initiateGrade ?? 0;
    const geasa = Geasa.list(sys.geasa);
    const known = sys.metamagic ?? [];
    // Adept centering: each later grade may add one skill area instead of a new technique (MitS p.74).
    const areas = kind === 'adept' && knows(known, 'centering') ? Centering.openAreas(known) : [];
    const techniques = [...Initiation.available(known, kind),
      ...areas.map(a => ({ key: `centering:${a.key}`, label: `Centering: ${a.label}`, page: 74 })),
      ...(kind === 'adept' && knows(known, 'centering') ? [{ key: 'centering:special', label: 'Centering: a special skill (name it in the note)', page: 74 }] : [])];
    // Magician geasa, plus an adept's lost-point geasa on powers (voluntary and ordeal ones never come off).
    const shedable = [...geasa.filter(g => g.source !== 'ordeal'),
      ...(adept ? AdeptGeasa.list(sys.powerGeasa).filter(g => g.source === 'loss' && !g.givenUp) : [])];
    const failures = sys.signatureFailures ?? 0;
    const opt = (v, l, dis = false) => `<option value="${v}" ${dis ? 'disabled' : ''}>${l}</option>`;
    const ref = actorRef(actor);
    const mine = MagicGroups.memberOf(groupList(), ref);
    const sworn = MagicGroups.swornOrdeal(sys.initiationLog);
    const breaches = sys.strictureBreaches ?? [];
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Initiate to grade ${grade + 1}` },
      content: `<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;font-size:12px">
        <label>Initiating</label><select id="i-group">${opt('', 'Alone (× 3)')}${mine.map(g => opt(g.id, `In ${esc(g.name)} (× 2)${g.linked ? '' : ' — no link'}`, !g.linked)).join('')}${opt('other', 'A group not listed (× 2)')}</select>
        <label>Ordeal</label><select id="i-ordeal">${opt('', 'None')}${Initiation.ORDEALS.map(o => opt(o.key, o.label)).join('')}</select>
        <label>Option</label><select id="i-option">${Initiation.optionsFor(kind).map(o => opt(o.key, o.label, (o.key === 'technique' && !techniques.length) || (o.key === 'geas' && !shedable.length))).join('')}</select>
        <label id="l-tech">Technique</label><select id="i-tech">${techniques.map(t => opt(t.key, `${t.label} (MitS p.${t.page})`)).join('')}${opt('later', 'Not yet — roll the learning test (🎲 Initiation tests)')}</select>
        <label id="l-shed">Geas to shed</label><select id="i-shed">${shedable.map(g => opt(g.id, `${Geasa.label(g.kind)} ${esc(g.note)}`)).join('')}</select>
        <label id="l-sig">Signature test</label><select id="i-sig">${opt('', `Not rolled — TN ${Initiation.signatureTN(grade + 1, failures)}, 2+ successes, Magic dice plus Karma only`)}${opt('ok', 'Altered (2+ successes)')}${opt('fail', 'Failed (+1 TN next time)')}</select>
        <label id="l-asc">Asceticism: lose 1</label><select id="i-asc">${PHYS.map(a => opt(a, a)).join('')}</select>
        <label id="l-gk">Ordeal geas</label><select id="i-gk">${Geasa.STANDARD.filter(g => adept ? !g.shamanOnly : !g.adeptOnly).map(g => opt(g.key, g.label)).join('')}</select>
        <label>Note</label><input id="i-note" placeholder="Group name, the deed…"/>
      </div>
      <div id="i-breach" style="display:none;margin-top:8px;font-size:12px">
        <span id="i-breach-info"></span>
        <div style="display:flex;gap:6px;margin-top:4px">
          <button type="button" id="i-breach-roll">🎲 Roll Magic</button>
          <select id="i-bt" style="flex:1">${opt('', 'Not rolled yet')}${opt('pass', 'Passed — wipe the broken strictures')}${opt('fail', 'Failed — nothing spent; the group expels or loses its link')}</select>
        </div>
      </div>
      <label id="i-excl" style="display:none;margin-top:6px;font-size:12px"><input type="checkbox" id="i-excl-on" checked/> <span id="i-excl-info"></span></label>
      <div id="i-oath" style="font-size:12px;margin-top:6px;color:var(--sr-muted)"></div>
      <div id="i-hint" style="font-size:11px;color:var(--sr-muted);margin:8px 0"></div>
      <div id="i-cost" style="font-size:13px;font-weight:600"></div>
      ${kind === 'magicianAdept' ? '<div style="font-size:11px;color:var(--sr-muted);margin-top:4px">A magician adept takes a Power Point OR a technique (any one), not both (MitS p.24). Magic rises either way.</div>' : ''}
      <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">The GM decides when a character can initiate (MitS p.58). Learning a technique needs its own test and time (pp.69-70): roll it with 🎲 Initiation tests, or record it here if the table already has.</div>`,
      buttons: [
        { label: 'Initiate', action: 'ok', default: true, callback: (_e, _b, d) => {
          const el = d.element; const g = id => el.querySelector(id)?.value;
          r = { group: !!g('#i-group'), groupId: g('#i-group') === 'other' ? '' : g('#i-group'), ordeal: g('#i-ordeal'), option: g('#i-option'), tech: g('#i-tech'), shed: g('#i-shed'),
                sig: g('#i-sig'), asc: g('#i-asc'), gk: g('#i-gk'), note: g('#i-note'), breachTest: g('#i-bt'),
                exclusive: !!el.querySelector('#i-excl-on')?.checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_e, d) => {
        const el = d.element; const q = id => el.querySelector(id);
        const show = (id, on) => { const row = q(id); if (row) row.style.display = on ? '' : 'none'; const lab = q(id.replace('#i-', '#l-').replace('tech', 'tech')); };
        const refresh = () => {
          const gv = q('#i-group').value, grp = !!gv;
          const picked = mine.find(x => x.id === gv);
          // The oath ordeal is for group members only, and never repeated (p.61).
          const oathOpt = q('#i-ordeal option[value="oath"]');
          oathOpt.disabled = !grp || sworn;
          if (oathOpt.disabled && q('#i-ordeal').value === 'oath') q('#i-ordeal').value = '';
          const opt = q('#i-option').value, ord = q('#i-ordeal').value;
          const due = picked && MagicGroups.oathDue(picked, ref, sys.initiationLog);
          q('#i-oath').textContent = !due ? '' : sworn
            ? `${picked.name} requires its oath; you have sworn one before, so it binds but is not an ordeal (MitS p.63).`
            : `${picked.name} requires its oath at your first initiation with them — the Oath ordeal (MitS p.63).`;
          const needed = picked ? MagicGroups.breachNeeded(breaches, gv) : 0;
          q('#i-breach').style.display = needed ? '' : 'none';
          if (needed) q('#i-breach-info').textContent = `${needed} broken stricture${needed > 1 ? 's' : ''}: Magic Test, TN ${MagicGroups.breachTN(grade + 1)}, ${needed} success${needed > 1 ? 'es' : ''} needed (MitS p.62).`;
          const excl = grp && gv !== 'other' ? MagicGroups.exclusiveBreaches(mine, gv) : [];
          q('#i-excl').style.display = excl.length ? 'block' : 'none';
          if (excl.length) q('#i-excl-info').textContent = `Record Exclusive Membership broken: ${excl.map(id => mine.find(x => x.id === id).name).join(', ')} (MitS p.63)`;
          const vis = (sel, labSel, on) => { [q(sel), q(labSel)].forEach(x => { if (x) x.style.display = on ? '' : 'none'; }); };
          vis('#i-tech', '#l-tech', opt === 'technique'); vis('#i-shed', '#l-shed', opt === 'geas'); vis('#i-sig', '#l-sig', opt === 'signature');
          vis('#i-asc', '#l-asc', ord === 'asceticism'); vis('#i-gk', '#l-gk', ord === 'geas' && opt !== 'geas');
          q('#i-hint').textContent = ord ? (Initiation.ordeal(ord)?.hint ?? '') : '';
          const p = Initiation.plan({ grade, magicBase: base, karma: sys.karma ?? 0, option: opt, group: grp, ordeal: !!ord, ordealKey: ord });
          q('#i-cost').innerHTML = `Cost ${p.cost} Good Karma (have ${p.karma} → ${p.afterKarma})${p.short ? ' <span style="color:var(--sr-red)">⚠ not enough Karma — allowed, you are warned</span>' : ''}`;
        };
        q('#i-group').addEventListener('change', () => {
          // Offer the oath ordeal when this group demands it and it would still count.
          const picked = mine.find(x => x.id === q('#i-group').value);
          if (picked && !sworn && MagicGroups.oathDue(picked, ref, sys.initiationLog)) q('#i-ordeal').value = 'oath';
        });
        q('#i-breach-roll').addEventListener('click', ev => {
          ev.preventDefault();
          actor.rollPool(sys.attributes?.magic?.value ?? base, MagicGroups.breachTN(grade + 1), 'Magic Test — broken strictures (MitS p.62)');
        });
        el.querySelectorAll('select').forEach(s => s.addEventListener('change', refresh)); refresh();
      },
    });
    if (!r) return;
    await SR3EInitiation.apply(actor, r);
  },

  /** Write one confirmed initiation. Everything touched is put back by the ledger's ↺. */
  async apply(actor, r) {
    const sys = actor.system;
    const base = sys.attributes?.magic?.base ?? 0;
    const grade = sys.initiateGrade ?? 0;
    const ordeal = !!r.ordeal;
    const groups = groupList();
    const group = groups.find(g => g.id === r.groupId);
    const breaches = sys.strictureBreaches ?? [];
    const needed = group ? MagicGroups.breachNeeded(breaches, group.id) : 0;
    if (needed && r.breachTest === 'fail') {
      // A failed test stops the initiation with nothing spent; the group's choice is the GM's (MitS p.62).
      ui.notifications.warn(`${actor.name} failed the stricture test — no initiation, nothing spent.`);
      ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
        content: `<p><strong>${esc(actor.name)}</strong> fails the broken-stricture test. <strong>${esc(group.name)}</strong> must expel them or lose its magical link (MitS p.62) — GM: 🔮 Magical Groups.</p>` });
      return;
    }
    const plan = Initiation.plan({ grade, magicBase: base, karma: sys.karma ?? 0, option: r.option, group: r.group, ordeal, ordealKey: r.ordeal });
    const wil = sys.attributes?.willpower?.base ?? 0;
    let geasa = Geasa.list(sys.geasa);
    const was = {
      'system.karma': sys.karma ?? 0, 'system.initiateGrade': grade, 'system.attributes.magic.base': base,
      'system.geasa': geasa, 'system.metamagic': sys.metamagic ?? [], 'system.initiationLog': sys.initiationLog ?? [],
      'system.signatureFailures': sys.signatureFailures ?? 0, 'system.strictureBreaches': breaches,
      'system.powerGeasa': sys.powerGeasa ?? [], 'system.powerPointsForgone': sys.powerPointsForgone ?? 0,
    };
    const kind = SR3EInitiation.kind(actor);
    const adept = kind === 'adept' || kind === 'magicianAdept';
    const update = { 'system.karma': plan.afterKarma, 'system.initiateGrade': plan.grade, 'system.attributes.magic.base': plan.magic };
    const notes = [];
    if (plan.short) notes.push('Karma short — GM\'s call');
    if (r.option === 'technique' && r.tech === 'later') notes.push('technique still to learn');
    else if (r.option === 'technique' && r.tech) {
      const [key, sub2 = ''] = r.tech.split(':');
      const area = sub2 === 'special' ? `special:${(r.note ?? '').trim()}` : sub2;
      const entry = { key, grade: plan.grade, via: 'initiation', area };
      update['system.metamagic'] = [...(sys.metamagic ?? []), entry];
      notes.push(`learned ${SR3EInitiation.techniqueLabel(entry)}`);
    }
    const forgone = Initiation.powerPointsForgone(kind, r.option);
    if (forgone) {
      update['system.powerPointsForgone'] = (sys.powerPointsForgone ?? 0) + forgone;
      notes.push('no Power Point (magician adept)');
    }
    if (r.option === 'powerPoint') notes.push('extra Power Point');
    if (r.option === 'signature') {
      if (r.sig === 'fail') { update['system.signatureFailures'] = (sys.signatureFailures ?? 0) + 1; notes.push('signature attempt failed'); }
      else if (r.sig === 'ok') notes.push('signature altered');
      else notes.push('signature test still to roll');
    }
    if (r.option === 'geas' && r.shed) {
      const out = Geasa.shed(geasa, r.shed);
      if (out) { geasa = out; update['system.geasa'] = out; notes.push('shed a geas'); }
      const onPowers = AdeptGeasa.shed(sys.powerGeasa, r.shed);
      if (onPowers) {
        // The powers keep the dead id (a missing record is no geas), so the ledger's ↺ puts it all back.
        update['system.powerGeasa'] = onPowers; notes.push('shed a geas');
      }
    }
    if (r.ordeal === 'asceticism' && PHYS.includes(r.asc)) {
      const cur = sys.attributes?.[r.asc]?.base ?? 1;
      if (cur > 1) {
        update[`system.attributes.${r.asc}.base`] = cur - 1; was[`system.attributes.${r.asc}.base`] = cur;
        notes.push(`asceticism: ${r.asc} ${cur} → ${cur - 1} (and its racial limit −1 — adjust by hand)`);
      } else ui.notifications.warn(`${r.asc} is already 1 — asceticism needs another Attribute (MitS p.60).`);
    }
    if (plan.geasOrdeal) {
      const e = Geasa.make(r.gk, r.note, 'ordeal');
      if (!AdeptGeasa.room(sys, wil)) ui.notifications.warn(`${actor.name} already holds geasa up to unaugmented Willpower (MitS p.33).`);
      // An adept's ordeal geas goes on the new Power Point, so on powers (MitS p.60); no discount.
      if (adept) {
        update['system.powerGeasa'] = [...(update['system.powerGeasa'] ?? AdeptGeasa.list(sys.powerGeasa)), e];
        notes.push(`ordeal geas: ${Geasa.label(r.gk)} — put it on the powers bought with the new Power Point (⛓)`);
      } else {
        geasa = [...geasa, e]; update['system.geasa'] = geasa; notes.push(`ordeal geas: ${Geasa.label(r.gk)}`);
      }
    }
    let tally = breaches;
    if (needed && r.breachTest === 'pass') { tally = MagicGroups.wipe(tally, group.id); notes.push('broken strictures wiped clean'); }
    else if (needed) notes.push('broken-stricture test still to roll');
    const exclusive = group && r.exclusive ? MagicGroups.exclusiveBreaches(MagicGroups.memberOf(groups, actorRef(actor)), group.id) : [];
    if (exclusive.length) {
      tally = [...tally, ...exclusive.map(id => MagicGroups.breach(id, 'membership', `initiated in ${group.name}`))];
      notes.push('broke Exclusive Membership');
    }
    if (tally !== breaches) update['system.strictureBreaches'] = tally;
    const oathSworn = r.ordeal === 'oath' || (!!group && MagicGroups.oathDue(group, actorRef(actor), sys.initiationLog));
    if (group) notes.unshift(`in ${group.name}`);
    update['system.initiationLog'] = [...(sys.initiationLog ?? []), {
      grade: plan.grade, option: r.option, ordeal: r.ordeal ?? '', group: !!r.group, groupId: group?.id ?? '', oathSworn,
      cost: plan.cost, note: [r.note, ...notes].filter(Boolean).join('; '),
    }];
    await actor.update(update, { ledgerReason: `Initiated to grade ${plan.grade} (MitS p.58)`, ledgerRevert: { actor: was } });
    ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
      content: `<p><strong>${esc(actor.name)}</strong> initiates to <strong>grade ${plan.grade}</strong> — ${plan.cost} Good Karma${notes.length ? ` (${esc(notes.join('; '))})` : ''}. Magic ${base} → ${plan.magic}.</p>` });
  },
};

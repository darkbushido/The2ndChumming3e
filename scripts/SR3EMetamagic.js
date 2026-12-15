/**
 * Metamagic techniques in play · MitS pp.70-79 (TODO 379). The arithmetic is `scripts/data/metamagic.mjs`; this is
 * the dialogs and the rolls. ⚠ Offer, never apply: every technique is a choice the player ticks.
 */
import { Foci } from './data/foci.mjs';
import { Centering, Cleansing, Divining, Invoking, Masking, NOTES, Quickening, knows, knownEntries } from './data/metamagic.mjs';
import { drainLetter } from './data/sustaining.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const input = (id, label, value, extra = '') =>
  `<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:3px 0">
     <span>${label}</span><input type="number" id="${id}" value="${value}" ${extra} style="width:60px"/></label>`;
const card = (alias, header, body) => ChatMessage.create({ speaker: { alias },
  content: `<div class="sr-roll-card"><div class="sr-roll-header">${header}</div>${body}</div>`, style: CONST.CHAT_MESSAGE_STYLES.ROLL });
const num = (el, sel, dflt = 0) => { const v = parseInt(el?.querySelector?.(sel)?.value, 10); return Number.isFinite(v) ? v : dflt; };

const skillNamed = (actor, re) => actor?.items?.find(i => i.type === 'skill' && re.test(i.name));
const rating = item => item?.system?.rating ?? 0;
const grade = actor => Math.max(0, actor?.system?.initiateGrade ?? 0);
const known = actor => actor?.system?.metamagic ?? [];

export const SR3EMetamagic = {
  knows(actor, key) { return knows(known(actor), key); },

  /** The Centering rating, 0 without the technique or the skill. */
  centeringRating(actor) {
    return SR3EMetamagic.knows(actor, 'centering') ? rating(skillNamed(actor, /^centering/i)) : 0;
  },

  /* ── Centering · pp.72-74 ──────────────────────────────────────────── */

  /**
   * Ask whether to center this test. `uses` = which of success / drain / penalty apply here; `testTN` is the TN the
   * test will roll at (everything in), `baseTN` the unmodified one; `drainTN` the Drain Power. Null = no centering.
   */
  async promptCentering(actor, { uses, testTN = 4, baseTN = testTN, drainTN = 0, label = '' }) {
    const skill = SR3EMetamagic.centeringRating(actor);
    if (skill <= 0 || !uses.length) return null;
    const astral = ['dual', 'astral'].includes(actor.system.astralMode);
    let modifiers = Math.max(0, testTN - baseTN);
    let out = null;
    // A bonded, active Centering focus fills the box (MitS p.44); the player may change it — never added unseen.
    const focus = Foci.eligible(game.sr3e.SR3EFoci.list(actor), { kind: 'centering', cap: skill });
    const focusDice = focus.usable.reduce((n, f) => n + f.dice, 0);
    const focusNote = focus.usable.length ? ` — ${focus.usable.map(f => f.name).join(', ')}` : '';
    const USES = {
      success: `${Centering.USES.success.label} — TN ${testTN}${uses.includes('adept') || astral ? '' : ' (needs astral perception)'}`,
      drain:   `${Centering.USES.drain.label} — TN ${drainTN}`,
      penalty: `${Centering.USES.penalty.label} — TN ${Centering.penaltyTN(testTN, grade(actor))} (${testTN} − grade ${grade(actor)})`,
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Centering` },
      content: `
        <p style="margin:0 0 6px;font-size:12px">${esc(label)}<br>
          <span style="color:var(--sr-muted)">Free Action; one benefit per Combat Phase; you must be able to perform your creative skill freely (MitS pp.72-74).</span></p>
        ${uses.filter(u => u !== 'adept').map((u, i) => `<label style="display:flex;gap:6px;align-items:center;margin:3px 0">
          <input type="radio" name="sr-cen-use" value="${u}" ${i === 0 ? 'checked' : ''} style="appearance:auto;-webkit-appearance:radio"/> ${USES[u]}</label>`).join('')}
        ${input('sr-cen-focus', `Centering focus Force (capped at ${skill})${focusNote}`, focusDice, `min="0"`)}
        ${uses.includes('penalty') ? input('sr-cen-mods', 'Modifiers on this test (penalty use)', modifiers, 'min="0"') : ''}
        <p style="font-size:11px;color:var(--sr-muted);margin:4px 0 0">Centering ${skill} — never higher than your creative skill (p.72).</p>`,
      buttons: [
        { label: 'Center', action: 'go', default: true, callback: (_e, _b, d) => {
          const use = d.element.querySelector('input[name="sr-cen-use"]:checked')?.value;
          modifiers = Math.max(0, num(d.element, '#sr-cen-mods', modifiers));
          if (use) out = { use, dice: Centering.dice(skill, num(d.element, '#sr-cen-focus')),
            tn: use === 'drain' ? Math.max(2, drainTN) : use === 'penalty' ? Centering.penaltyTN(testTN, grade(actor)) : testTN, modifiers };
        } },
        { label: "Don't center", action: 'no' },
      ],
    });
    return out;
  },

  /**
   * Roll the Centering Test (first, p.73), then the test it centers. `next` = `{ pool, tn, label, options }`;
   * `options.spellContext` carries Drain centering to the Drain card.
   */
  async centeredRoll(actor, choice, next) {
    game.sr3e.SR3EActionLedger?.charge(actor, 'freeAction', 'Centering');
    const label = `🧘 ${actor.name} — Centering (${Centering.USES[choice.use].label.toLowerCase()})`;
    const ctx = { actorRef: actorRef(actor), choice, next };
    if (next.options?.physicalDice) {
      const hits = await game.sr3e.SR3EActor._promptPhysicalSuccesses(choice.dice, choice.tn, label);
      if (hits === null) return null;
      return SR3EMetamagic._centered(ctx, { successes: hits });
    }
    return game.sr3e.SR3EActor.rollThen(actor, choice.dice, choice.tn, { label, followUp: { kind: 'centered', ctx } });
  },

  /** The follow-up: fold the Centering successes into the roll that waited. */
  async _centered({ actorRef: ref, choice, next }, result) {
    const actor = actorFrom(ref);
    if (!actor) return null;
    const s = result.successes;
    const options = { ...next.options };
    let { tn, label } = next;
    if (choice.use === 'success') options.centeringBonus = Centering.half(s);
    else if (choice.use === 'penalty') {
      const off = Centering.penaltyReduction(s, choice.modifiers);
      tn -= off;
      label += off ? ` (centered −${off})` : ' (centering gave nothing)';
    } else if (options.spellContext) options.spellContext = { ...options.spellContext, centeringDrain: s };
    else if (options.conjuringContext) options.conjuringContext = { ...options.conjuringContext, centeringDrain: s };
    await card('Centering', `🧘 ${actor.name} — ${s} Centering success${s === 1 ? '' : 'es'}`,
      `<div class="sr-roll-meta">${choice.use === 'penalty' ? 'Penalties' : choice.use === 'drain'
        ? `+${Centering.half(s)} on Drain resistance, if that test rolls any success`
        : `+${Centering.half(s)} success${Centering.half(s) === 1 ? '' : 'es'}, if the test rolls any`} (MitS p.73)</div>`);
    return actor.rollPool(next.pool, tn, label, options);
  },

  /**
   * The roll every casting, conjuring and skill flow ends in: offers Centering first when the actor can center this
   * test, else rolls straight away.
   */
  async rollCentered(actor, { pool, tn, label, options }, { uses, testTN = tn, baseTN = tn, drainTN = 0 } = {}) {
    const choice = await SR3EMetamagic.promptCentering(actor, { uses, testTN, baseTN, drainTN, label });
    if (!choice) return actor.rollPool(pool, tn, label, options);
    return SR3EMetamagic.centeredRoll(actor, choice, { pool, tn, label, options });
  },

  /* ── Quickening · pp.77-78 ─────────────────────────────────────────── */

  async openQuicken(actor, sustainId) {
    const e = (actor.system.sustainedSpells ?? []).find(x => x.id === sustainId);
    if (!e) return;
    const spell = actor.items.get(e.spellItemId) ?? actor.items.find(i => i.type === 'spell' && i.name === e.name);
    const sorcery = rating(skillNamed(actor, /sorcery/i));
    const dice = Quickening.dice(sorcery, grade(actor));
    const range = Quickening.karmaRange(e.force);
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Quicken ${e.name}` },
      content: `
        <p style="margin:0 0 6px;font-size:12px">Exclusive, using astral perception (MitS p.77). Cast it sustained and resist its Drain first.</p>
        <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:3px 0"><span>Drain Level</span>
          <select id="sr-q-level">${['L', 'M', 'S', 'D'].map(l => `<option value="${l}" ${l === (drainLetter(spell?.system?.drain) ?? 'M') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        ${input('sr-q-cast', 'Dice used to cast it (the TN)', sorcery, 'min="2"')}
        ${input('sr-q-dice', `Dice: Sorcery ${sorcery} + grade ${grade(actor)}`, dice, 'min="1"')}
        ${input('sr-q-karma', `Karma to pay (${range.min}-${range.max}; you have ${actor.system.karma ?? 0})`, range.min, `min="${range.min}" max="${range.max}"`)}`,
      buttons: [
        { label: 'Roll the hold', action: 'go', default: true, callback: (_e, _b, d) => {
          const h = d.element;
          out = { level: h.querySelector('#sr-q-level')?.value, cast: Quickening.tn(num(h, '#sr-q-cast', sorcery)),
            dice: Math.max(1, num(h, '#sr-q-dice', dice)), karma: Quickening.clampKarma(e.force, num(h, '#sr-q-karma', range.min)) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    await game.sr3e.SR3EActor.rollThen(actor, out.dice, out.cast, {
      label: `✦ ${actor.name} — Quickening ${e.name}: hold test`,
      followUp: { kind: 'quickenHold', ctx: { actorRef: actorRef(actor), sustainId, level: out.level, karma: out.karma } },
    });
  },

  /** The hold test's result: how long to sustain, and the button that pays the Karma when it is over. */
  async _holdRolled(ctx, result) {
    const actor = actorFrom(ctx.actorRef);
    const e = (actor?.system?.sustainedSpells ?? []).find(x => x.id === ctx.sustainId);
    if (!e) return;
    const allOnes = result.dice.length > 0 && result.dice.every(d => d.isOne);
    const turns = Quickening.holdTurns(ctx.level, result.successes, allOnes);
    const payload = JSON.stringify({ actorId: actorRef(actor), sustainId: ctx.sustainId, karma: ctx.karma }).replace(/'/g, '&#39;');
    await card('Quickening', `✦ ${esc(e.name)} — quickening`, turns === null
      ? '<div class="sr-staging-result">All 1s — the spell ends. Drop it from the sheet (MitS p.77).</div>'
      : `<div class="sr-staging-result">Sustain it for <strong>${turns}</strong> Combat Turn${turns === 1 ? '' : 's'} (${result.successes} success${result.successes === 1 ? '' : 'es'}).</div>
         <div class="sr-soak-action"><button class="sr-quicken-pay-btn" data-payload='${payload}'>✦ Held it: pay ${ctx.karma} Karma</button></div>
         <div class="sr-roll-meta" style="font-size:11px">Aborting still owes the second Drain test (p.78).</div>`);
  },

  /** Pay the Karma, mark the spell quickened (no more TN), and offer the second Drain test. */
  async pay({ actorId, sustainId, karma }) {
    const actor = actorFrom(actorId);
    const list = actor?.system?.sustainedSpells ?? [];
    const e = list.find(x => x.id === sustainId);
    if (!e) return;
    const have = actor.system.karma ?? 0;
    if (have < karma) ui.notifications.warn(`${actor.name} has ${have} Good Karma, ${karma} to pay — GM's call.`);
    await actor.update({ 'system.karma': have - karma,
      'system.sustainedSpells': list.map(x => (x.id === sustainId ? { ...x, quickened: karma } : x)) });
    const spell = actor.items.get(e.spellItemId) ?? actor.items.find(i => i.type === 'spell' && i.name === e.name);
    const drain = JSON.stringify({ actorId: actorRef(actor), drainStr: spell?.system?.drain ?? '', force: e.force,
      sorceryRating: rating(skillNamed(actor, /sorcery/i)), spellName: e.name, drainIsPhysical: false }).replace(/'/g, '&#39;');
    await card('Quickening', `✦ ${esc(e.name)} is quickened`,
      `<div class="sr-roll-meta">${karma} Karma paid — dispel Force ${karma}. Resist its Drain once more (MitS p.77).</div>
       <div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${drain}'>⚡ ${esc(actor.name)}: Resist Drain</button></div>`);
  },

  /* ── Invoking · pp.75-76 ───────────────────────────────────────────── */

  /** The button a summoning result offers an invoker. */
  invokeButton(actor, conjuring) {
    if (!SR3EMetamagic.knows(actor, 'invoking')) return '';
    const payload = JSON.stringify({ actorId: actorRef(actor), force: conjuring.force, label: conjuring.spiritLabel,
      drainIsPhysical: !!conjuring.drainIsPhysical, centeringDrain: conjuring.centeringDrain ?? 0 }).replace(/'/g, '&#39;');
    return `<div class="sr-soak-action"><button class="sr-invoke-btn" data-payload='${payload}'>✦ Invoke the great form (MitS p.75)</button></div>`;
  },

  async invoke({ actorId, force, label, drainIsPhysical, centeringDrain }) {
    const actor = actorFrom(actorId);
    if (!actor) return;
    const conjuring = skillNamed(actor, /conjuring/i);
    const great = Invoking.force(force, grade(actor));
    await game.sr3e.SR3EActor.rollThen(actor, Math.max(1, rating(conjuring)), great, {
      label: `✦ ${actor.name} — Invoking ${label} (TN ${great})`,
      followUp: { kind: 'invoke', ctx: { actorRef: actorRef(actor), force, great, label, drainIsPhysical, centeringDrain } },
    });
  },

  async _invoked(ctx, result) {
    const actor = actorFrom(ctx.actorRef);
    if (!actor) return;
    const { SR3ESpiritSummoning } = game.sr3e;
    const charisma = actor.system.attributes?.charisma?.value ?? actor.system.attributes?.charisma?.base ?? 1;
    const drain = JSON.stringify({ actorId: ctx.actorRef, drainStr: '', force: ctx.great, sorceryRating: 0,
      spellName: `${ctx.label} (great form)`, drainIsPhysical: ctx.drainIsPhysical, drainTNOverride: ctx.great,
      drainLevel: SR3ESpiritSummoning._conjuringDrainLevel(ctx.great, charisma), resistAttr: 'charisma', resistName: 'Charisma',
      centeringDrain: ctx.centeringDrain }).replace(/'/g, '&#39;');
    await card('Invoking', `✦ ${esc(ctx.label)} — great form`,
      `<div class="sr-staging-result">${result.successes > 0
        ? 'The great form answers. Its bonuses (MitS pp.106-107) are the GM\'s — mark the spirit.'
        : 'No success: the spirit stays an ordinary one and is uncontrolled.'}</div>
       <div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${drain}'>⚡ ${esc(actor.name)}: second Drain (Force ${ctx.great})</button></div>`);
  },

  /* ── Masking · pp.76-77 ────────────────────────────────────────────── */

  async openPierce() {
    const rows = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)));
    const opts = list => list.map(a => `<option value="${actorRef(a)}">${esc(a.name)} (grade ${grade(a)})</option>`).join('');
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'See through masking' },
      content: `
        <label>Observer <select id="sr-m-viewer" style="width:100%">${opts(rows)}</select></label>
        <label>Masked target <select id="sr-m-target" style="width:100%">${opts(rows)}</select></label>
        <label style="display:flex;gap:6px;margin:4px 0"><input type="checkbox" id="sr-m-deliberate" style="width:13px;height:13px;appearance:auto;-webkit-appearance:checkbox"/>
          The target masks deliberately (2 × grade dice, Exclusive Simple Action)</label>
        <label style="display:flex;gap:6px;margin:4px 0"><input type="checkbox" id="sr-m-retry" style="width:13px;height:13px;appearance:auto;-webkit-appearance:checkbox"/>
          Second try (+2 TN, then never again)</label>
        <p style="font-size:11px;color:var(--sr-muted)">The observer rolls Magic vs the target's Magic (or a Force, or Essence — edit on the roll).
          Wards are not passed by personal masking (p.76).</p>`,
      buttons: [
        { label: 'Roll', action: 'go', default: true, callback: (_e, _b, d) => {
          out = { viewer: d.element.querySelector('#sr-m-viewer')?.value, target: d.element.querySelector('#sr-m-target')?.value,
            deliberate: !!d.element.querySelector('#sr-m-deliberate')?.checked, retry: !!d.element.querySelector('#sr-m-retry')?.checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    const viewer = actorFrom(out.viewer), target = actorFrom(out.target);
    if (!viewer || !target) return;
    const A = game.sr3e.SR3EActor;
    const tgtMagic = Math.max(2, A.magicAttribute(target.system.attributes) || target.system.attributes?.essence?.value || 0);
    const vMagic = Math.max(1, A.magicAttribute(viewer.system.attributes));
    const ctx = { viewer: out.viewer, target: out.target, deliberate: out.deliberate };
    const atk = { actor: viewer, pool: vMagic, tn: tgtMagic + (out.retry ? 2 : 0), label: `👁 ${viewer.name} reads the aura` };
    if (!out.deliberate || Masking.deliberateDice(grade(target)) < 1) {
      return A.rollThen(viewer, atk.pool, atk.tn, { label: atk.label, followUp: { kind: 'maskingAlone', ctx } });
    }
    return A.rollOpposedPair('masking', ctx, atk,
      { actor: target, pool: Masking.deliberateDice(grade(target)), tn: tgtMagic, label: `🎭 ${target.name} masks` });
  },

  _maskingAlone(ctx, result) { return SR3EMetamagic._postMasking(ctx, result.dice, []); },

  async _postMasking(ctx, viewerDice, maskDice) {
    const A = game.sr3e.SR3EActor;
    const viewer = actorFrom(ctx.viewer), target = actorFrom(ctx.target);
    if (!viewer || !target) return;
    const res = Masking.pierced({ viewer: A.diceResult(viewerDice).successes, deliberate: A.diceResult(maskDice).successes,
      targetGrade: grade(target), viewerGrade: grade(viewer) });
    await card('Masking', `👁 ${esc(viewer.name)} vs ${esc(target.name)}`,
      `<div class="sr-roll-meta">${A.diceResult(viewerDice).successes} observer success(es)${ctx.deliberate ? `, ${A.diceResult(maskDice).successes} masking` : ''}
         → ${res.left} left, ${res.need} needed (grade difference).</div>
       <div class="sr-staging-result">${res.pierced ? `The mask is seen through.` : 'The mask holds.'}</div>`);
  },

  /* ── Reflecting · pp.78-79 ─────────────────────────────────────────── */

  /** The reflected spell: the net successes are its casting dice, at the same Force, on the original caster. */
  async rebound({ reflectorActorId, net, sc }) {
    const reflector = actorFrom(reflectorActorId);
    const target = actorFrom(sc.attackerActorId);
    if (!reflector || !target || net < 1) return;
    // A reflected ritual spell strikes the whole ritual team (MitS p.36), rolled against the leader's TN.
    const team = (sc.ritualTeam ?? []).map(r => actorFrom(r)).filter(Boolean);
    const parsed = game.sr3e.SR3EItem._parseSpellTarget(sc.spellTarget, target, sc.force, sc.spellType, { spellName: sc.spellName });
    const shield = game.sr3e.SR3EActor.shieldingOn(actorRef(target));
    const tn = Math.max(2, parsed.tn + shield.tn);
    // An area spell reflected strikes the caster only, save an area elemental manipulation (p.79).
    if (sc.isAoE && sc.isElemental) ui.notifications.warn(`${sc.spellName}: a reflected area elemental spell detonates around the caster — add those nearby by hand (MitS p.79).`);
    const context = { ...sc, attackerActorId: actorRef(reflector), targetActorIds: team.length ? team.map(a => actorRef(a)) : [actorRef(target)], willingTargetIds: [],
      targetTNs: {}, castTN: tn, reflected: true, isAoE: false, aoeRegionId: null, aoeMarkerId: null, sustainTN: 0,
      multiDrain: 0, centeringDrain: 0, defenseReductions: undefined, hitsByTarget: undefined, castSuccesses: undefined,
      targetNames: team.length ? team.map(a => a.name).join(', ') : target.name, tnSource: `reflected, ${target.name}${team.length ? ' and the ritual team' : ''}` };
    await reflector.rollPool(net, tn, `🪞 ${reflector.name} reflects ${sc.spellName} [F${sc.force}] → ${target.name}`, {
      isSpellRoll: true, spellContext: context, rawDamage: sc.rawDamage, damageBase: sc.damageBase,
      attackerActorId: actorRef(reflector), targetActorId: actorRef(target),
    });
  },

  /* ── Cleansing · p.74 ──────────────────────────────────────────────── */

  async openCleanse(actor) {
    const sorcery = rating(skillNamed(actor, /sorcery/i));
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Cleansing` },
      content: `
        <p style="font-size:12px;margin:0 0 6px">A temporary background count only, after its physical cause is removed (MitS p.74). Needs astral perception or projection.</p>
        ${input('sr-c-count', `Background count (your grade ${grade(actor)})`, 1, 'min="1"')}
        ${input('sr-c-dice', 'Sorcery dice', Math.max(1, sorcery), 'min="1"')}`,
      buttons: [
        { label: 'Cleanse', action: 'go', default: true, callback: (_e, _b, d) => {
          out = { count: Math.max(1, num(d.element, '#sr-c-count', 1)), dice: Math.max(1, num(d.element, '#sr-c-dice', 1)) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    if (Cleansing.overGrade(out.count, grade(actor))) ui.notifications.warn(`Count ${out.count} is above grade ${grade(actor)} (p.74) — GM's call.`);
    await game.sr3e.SR3EActor.rollThen(actor, out.dice, Cleansing.tn(out.count), {
      label: `🧹 ${actor.name} — Cleansing count ${out.count}`,
      followUp: { kind: 'cleanse', ctx: { actorRef: actorRef(actor), count: out.count } },
    });
  },

  async _cleansed({ actorRef: ref, count }, result) {
    const actor = actorFrom(ref);
    if (!actor) return;
    const off = Cleansing.reduced(result.successes, count);
    const d = Cleansing.drain(count);
    const drain = JSON.stringify({ actorId: ref, drainStr: '', force: count, sorceryRating: 0, spellName: 'Cleansing',
      drainIsPhysical: false, drainTNOverride: d.tn, drainLevel: d.level }).replace(/'/g, '&#39;');
    await card('Cleansing', `🧹 ${esc(actor.name)} cleanses`,
      `<div class="sr-staging-result">Background count ${count} → <strong>${count - off}</strong>; astral traces and signatures there are wiped. ${Cleansing.actions(count)} Complex Actions.</div>
       <div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${drain}'>⚡ ${esc(actor.name)}: Resist Drain (${count}D)</button></div>`);
  },

  /* ── Divining · pp.74-75 ───────────────────────────────────────────── */

  async openDivine(actor) {
    const skill = rating(skillNamed(actor, /divining/i));
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Divining` },
      content: `
        <p style="font-size:12px;margin:0 0 6px">You need the subject assensed or a ritual-grade link. Uses a week: ${Divining.perWeek(grade(actor))} (your grade). Divining is never above the fortune-telling skill (MitS p.74).</p>
        <label style="display:flex;justify-content:space-between;gap:8px;margin:3px 0"><span>The question</span>
          <select id="sr-d-q">${Divining.QUESTIONS.map(q => `<option value="${q.key}" ${q.key === 'general' ? 'selected' : ''}>${q.label} (TN ${q.tn})</option>`).join('')}</select></label>
        ${input('sr-d-repeat', 'Times already asked about this', 0, 'min="0"')}
        ${input('sr-d-dice', 'Divining dice', Math.max(1, skill), 'min="1"')}
        <p style="font-size:11px;color:var(--sr-muted)">The GM rolls: the result is whispered to the GM.</p>`,
      buttons: [
        { label: 'Divine', action: 'go', default: true, callback: (_e, _b, d) => {
          out = { q: d.element.querySelector('#sr-d-q')?.value, repeats: num(d.element, '#sr-d-repeat'), dice: Math.max(1, num(d.element, '#sr-d-dice', 1)) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    const tn = Divining.tn(out.q, out.repeats);
    // Rule of Six, resolved at once: this roll is the GM's and whispered, so there is no 💥 card to click.
    const totals = Array.from({ length: out.dice }, () => {
      let face = 0, total = 0;
      do { face = Math.floor(Math.random() * 6) + 1; total += face; } while (face === 6);
      return total;
    });
    const successes = totals.filter(t => t >= tn).length;
    const allOnes = totals.every(t => t === 1);
    await ChatMessage.create({
      whisper: game.users.filter(u => u.isGM).map(u => u.id), speaker: { alias: 'Divining' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔮 ${esc(actor.name)} divines (TN ${tn})</div>
        <div class="sr-roll-meta">${out.dice} dice: ${totals.join(', ')} — ${successes} success(es)</div>
        <div class="sr-staging-result">${Divining.result(successes, allOnes)}</div></div>`,
    });
    ui.notifications.info(`${actor.name}: the GM has the divination.`);
  },

  /** The stated note for one technique, for the Magic tab. */
  noteFor(key) { return NOTES[key] ?? null; },
  entries(actor) { return knownEntries(known(actor)); },
};

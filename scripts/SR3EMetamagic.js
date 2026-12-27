/**
 * Metamagic techniques in play · MitS pp.70-79 (TODO 379). The arithmetic is `scripts/data/metamagic.mjs`; this is
 * the dialogs and the rolls. ⚠ Offer, never apply: every technique is a choice the player ticks.
 */
import { Foci } from './data/foci.mjs';
import { Centering, Cleansing, Divining, GreatForm, Invoking, Masking, MaskingWard, NOTES, Quickening, Sacrificing, TattooQuickening, knows, knownEntries } from './data/metamagic.mjs';
import { drainLetter } from './data/sustaining.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';
import { SPIRIT_TYPES } from './documents/SR3ESpiritSummoning.js';
import { OpenTest } from './data/open-test.mjs';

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
    if (game.sr3e.SR3EActor.physicalMode(next.options?.physicalDice)) {   // the setting, swapped by that Shift (TODO 439)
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
    const tattooKnown = SR3EMetamagic.knows(actor, 'tattoo');
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Quicken ${e.name}` },
      content: `
        <p style="margin:0 0 6px;font-size:12px">Exclusive, using astral perception (MitS p.77). Cast it sustained and resist its Drain first.</p>
        <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:3px 0"><span>Drain Level</span>
          <select id="sr-q-level">${['L', 'M', 'S', 'D'].map(l => `<option value="${l}" ${l === (drainLetter(spell?.system?.drain) ?? 'M') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        ${input('sr-q-cast', 'Dice used to cast it (the TN)', sorcery, 'min="2"')}
        ${input('sr-q-dice', `Dice: Sorcery ${sorcery} + grade ${grade(actor)}`, dice, 'min="1"')}
        ${input('sr-q-karma', `Karma to pay (${range.min}-${range.max}; you have ${actor.system.karma ?? 0})`, range.min, `min="${range.min}" max="${range.max}"`)}
        ${tattooKnown ? `<label style="display:flex;gap:6px;margin:4px 0"><input type="checkbox" id="sr-q-tattoo" style="appearance:auto;-webkit-appearance:checkbox"/> A tattoo — dispel Force is twice the Karma (MitS p.78; the inks and the tattoo come first: 🖋 Tattoo quickening…)</label>` : ''}
        ${e.castCentering ? `<p style="font-size:11px;color:var(--sr-muted);margin:2px 0">The ${e.castCentering} Centering success${e.castCentering === 1 ? '' : 'es'} from the cast go to the second Drain test (p.78).</p>` : ''}`,
      buttons: [
        { label: 'Roll the hold', action: 'go', default: true, callback: (_e, _b, d) => {
          const h = d.element;
          out = { level: h.querySelector('#sr-q-level')?.value, cast: Quickening.tn(num(h, '#sr-q-cast', sorcery)),
            dice: Math.max(1, num(h, '#sr-q-dice', dice)), karma: Quickening.clampKarma(e.force, num(h, '#sr-q-karma', range.min)),
            tattoo: !!h.querySelector('#sr-q-tattoo')?.checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return false;   // cancelled: a card's button works again
    await game.sr3e.SR3EActor.rollThen(actor, out.dice, out.cast, {
      label: `✦ ${actor.name} — Quickening ${e.name}: hold test`,
      followUp: { kind: 'quickenHold', ctx: { actorRef: actorRef(actor), sustainId, level: out.level, karma: out.karma, tattoo: out.tattoo } },
    });
  },

  /** The hold test's result: how long to sustain, and the button that pays the Karma when it is over. */
  async _holdRolled(ctx, result) {
    const actor = actorFrom(ctx.actorRef);
    const e = (actor?.system?.sustainedSpells ?? []).find(x => x.id === ctx.sustainId);
    if (!e) return;
    const allOnes = result.dice.length > 0 && result.dice.every(d => d.isOne);
    const turns = Quickening.holdTurns(ctx.level, result.successes, allOnes);
    const payload = JSON.stringify({ actorId: actorRef(actor), sustainId: ctx.sustainId, karma: ctx.karma, tattoo: !!ctx.tattoo }).replace(/'/g, '&#39;');
    await card('Quickening', `✦ ${esc(e.name)} — quickening`, turns === null
      ? '<div class="sr-staging-result">All 1s — the spell ends. Drop it from the sheet (MitS p.77).</div>'
      : `<div class="sr-staging-result">Sustain it for <strong>${turns}</strong> Combat Turn${turns === 1 ? '' : 's'} (${result.successes} success${result.successes === 1 ? '' : 'es'}).</div>
         <div class="sr-soak-action"><button class="sr-quicken-pay-btn" data-payload='${payload}'>✦ Held it: pay ${ctx.karma} Karma</button></div>
         <div class="sr-roll-meta" style="font-size:11px">Aborting still owes the second Drain test (p.78).</div>`);
  },

  /** Pay the Karma, mark the spell quickened (no more TN), and offer the second Drain test. */
  async pay({ actorId, sustainId, karma, tattoo = false }) {
    const actor = actorFrom(actorId);
    const list = actor?.system?.sustainedSpells ?? [];
    const e = list.find(x => x.id === sustainId);
    if (!e) return;
    const have = actor.system.karma ?? 0;
    if (have < karma) ui.notifications.warn(`${actor.name} has ${have} Good Karma, ${karma} to pay — GM's call.`);
    await actor.update({ 'system.karma': have - karma,
      'system.sustainedSpells': list.map(x => (x.id === sustainId ? { ...x, quickened: karma, quickenedTattoo: !!tattoo } : x)) });
    const spell = actor.items.get(e.spellItemId) ?? actor.items.find(i => i.type === 'spell' && i.name === e.name);
    const drain = JSON.stringify({ actorId: actorRef(actor), drainStr: spell?.system?.drain ?? '', force: e.force,
      sorceryRating: rating(skillNamed(actor, /sorcery/i)), spellName: e.name,
      drainIsPhysical: game.sr3e.SR3EActor.drainIsPhysical(e.force, actor.system.attributes, { astral: actor.system.astralMode === 'astral', focusMagic: game.sr3e.SR3EFoci.powerMagic(actor) }),   // the spell's own Drain Code again (p.77)
      centeringDrain: Quickening.secondDrainCentering(e.castCentering) }).replace(/'/g, '&#39;');
    await card('Quickening', `✦ ${esc(e.name)} is quickened`,
      `<div class="sr-roll-meta">${karma} Karma paid — dispel Force ${Quickening.dispelForce(karma, tattoo)}${tattoo ? ' (a tattoo: twice the Karma, p.78)' : ''}. Resist its Drain once more (MitS p.77)${e.castCentering ? `; the ${e.castCentering} Centering success${e.castCentering === 1 ? '' : 'es'} rolled at the cast go to this test, and no new Centering is made (p.78)` : ''}.</div>
       <div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${drain}'>⚡ ${esc(actor.name)}: Resist Drain</button></div>`);
  },

  /* ── Invoking · pp.75-76 ───────────────────────────────────────────── */

  /** The button a summoning result offers an invoker. */
  invokeButton(actor, conjuring) {
    if (!SR3EMetamagic.knows(actor, 'invoking')) return '';
    // Watchers, allies and ancestor spirits have no great form (MitS p.75).
    const none = GreatForm.excluded(conjuring.spiritTypeKey, conjuring.spiritLabel);
    if (none) return `<div class="sr-roll-meta" style="font-size:11px">No great form for a ${none} spirit (MitS p.75).</div>`;
    const payload = JSON.stringify({ actorId: actorRef(actor), force: conjuring.force, label: conjuring.spiritLabel, typeKey: conjuring.spiritTypeKey ?? '',
      drainIsPhysical: !!conjuring.drainIsPhysical, centeringDrain: conjuring.centeringDrain ?? 0 }).replace(/'/g, '&#39;');
    return `<div class="sr-soak-action"><button class="sr-invoke-btn" data-payload='${payload}'>✦ Invoke the great form (MitS p.75)</button></div>`;
  },

  async invoke({ actorId, force, label, typeKey = '', drainIsPhysical, centeringDrain }) {
    const actor = actorFrom(actorId);
    if (!actor) return;
    const none = GreatForm.excluded(typeKey, label);
    if (none) { ui.notifications.warn(`A ${none} spirit has no great form (MitS p.75).`); return; }
    // The physical bonus is stated before the test (p.75): grade ÷ 2 points — Armor +1 or Body +1 for 1, Reach +1 for 2 (p.107).
    const have = GreatForm.points(grade(actor));
    let bonus = {};
    if (have > 0) {
      let ok = false;
      await foundry.applications.api.DialogV2.wait({
        window: { title: `${actor.name} — great form bonus` },
        content: `<p style="font-size:12px;margin:0 0 6px">${have} point${have === 1 ? '' : 's'} (grade ${grade(actor)} ÷ 2) for the spirit's physical form — state them before the test (MitS pp.75, 107). Armor +1 and Body +1 cost 1 each, Reach +1 costs 2.</p>
          ${input('sr-gf-armor', 'Armor +', 0, 'min="0"')}${input('sr-gf-body', 'Body +', 0, 'min="0"')}${input('sr-gf-reach', 'Reach +', 0, 'min="0"')}`,
        buttons: [
          { label: 'Invoke', action: 'go', default: true, callback: (_e, _b, d) => {
            bonus = { armor: num(d.element, '#sr-gf-armor'), body: num(d.element, '#sr-gf-body'), reach: num(d.element, '#sr-gf-reach') }; ok = true;
          } },
          { label: 'Cancel', action: 'cancel' },
        ],
      });
      if (!ok) return;
      const a = GreatForm.allocate(grade(actor), bonus);
      if (!a.ok) ui.notifications.warn(`${a.spent} points spent of ${a.have} — the GM's call (MitS p.107).`);
    }
    const conjuring = skillNamed(actor, /conjuring/i);
    const great = Invoking.force(force, grade(actor));
    await game.sr3e.SR3EActor.rollThen(actor, Math.max(1, rating(conjuring)), great, {
      label: `✦ ${actor.name} — Invoking ${label} (TN ${great})`,
      followUp: { kind: 'invoke', ctx: { actorRef: actorRef(actor), force, great, label, typeKey, bonus, drainIsPhysical, centeringDrain } },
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
        ? `The great form answers. Physical bonus: <strong>${GreatForm.describeBonus(ctx.bonus)}</strong>. It ${GreatForm.perks({ category: SPIRIT_TYPES[ctx.typeKey]?.category, force: ctx.force, cls: SPIRIT_TYPES[ctx.typeKey]?.spiritClass }).map(esc).join('; ') || 'has no further powers listed'}. Mark them on the spirit (MitS pp.106-107).`
        : 'No success: the spirit stays an ordinary one and is uncontrolled.'}</div>
       <div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${drain}'>⚡ ${esc(actor.name)}: second Drain (Force ${ctx.great})</button></div>`);
  },

  /* ── Masking · pp.76-77 ────────────────────────────────────────────── */

  /** `observer` — whose sheet or Assensing card opened it — is the one picked first; without it the list's first name would roll. */
  async openPierce(observer = null) {
    const rows = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)));
    const me = observer ? actorRef(observer) : null;
    if (me && !rows.some(a => actorRef(a) === me)) rows.unshift(observer);
    const opts = (list, first = null) => list.map(a => `<option value="${actorRef(a)}" ${actorRef(a) === first ? 'selected' : ''}>${esc(a.name)} (grade ${grade(a)})</option>`).join('');
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'See through masking' },
      content: `
        <label>Observer <select id="sr-m-viewer" style="width:100%">${opts(rows, me)}</select></label>
        <label>Masked target <select id="sr-m-target" style="width:100%">${opts(rows)}</select></label>
        <label style="display:flex;gap:6px;margin:4px 0"><input type="checkbox" id="sr-m-deliberate" style="width:13px;height:13px;appearance:auto;-webkit-appearance:checkbox"/>
          The target masks deliberately (2 × grade dice, Exclusive Simple Action)</label>
        <label style="display:flex;gap:6px;margin:4px 0"><input type="checkbox" id="sr-m-retry" style="width:13px;height:13px;appearance:auto;-webkit-appearance:checkbox"/>
          Second try (+2 TN, then never again)</label>
        <fieldset style="border:1px solid var(--sr-border);padding:4px 6px;margin:4px 0"><legend style="font-size:11px">A masking ward instead (MitS p.89)</legend>
          ${input('sr-m-ward', 'Ward Force (0 = not a ward)', 0, 'min="0"')}
          ${input('sr-m-wgrade', 'Grade of the initiate who made it (lowest, if several)', 1, 'min="0"')}</fieldset>
        <p style="font-size:11px;color:var(--sr-muted)">The observer rolls Magic vs the target's Magic (or a Force, or Essence — edit on the roll).
          Wards are not passed by personal masking (p.76).</p>`,
      buttons: [
        { label: 'Roll', action: 'go', default: true, callback: (_e, _b, d) => {
          out = { viewer: d.element.querySelector('#sr-m-viewer')?.value, target: d.element.querySelector('#sr-m-target')?.value,
            deliberate: !!d.element.querySelector('#sr-m-deliberate')?.checked, retry: !!d.element.querySelector('#sr-m-retry')?.checked,
            ward: num(d.element, '#sr-m-ward'), wardGrade: num(d.element, '#sr-m-wgrade', 1) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    const viewer = actorFrom(out.viewer), target = actorFrom(out.target);
    if (out.ward > 0 && viewer) {
      // A masking ward (p.89): a Magic Test against the ward's Force; the successes must equal or beat the grade difference.
      if (grade(viewer) < 1) ui.notifications.warn(`${viewer.name} is not an initiate — only an initiate (or a spirit with aura masking) can see a masking ward (p.89). Rolled anyway.`);
      const tn = MaskingWard.tn(out.ward) + (out.retry ? 2 : 0);
      return game.sr3e.SR3EActor.rollThen(viewer, Math.max(1, game.sr3e.SR3EActor.magicAttribute(viewer.system.attributes)), tn, {
        label: `👁 ${viewer.name} looks for a masking ward (Force ${out.ward}, TN ${tn})`,
        followUp: { kind: 'maskingWard', ctx: { viewer: out.viewer, force: out.ward, creatorGrade: out.wardGrade } } });
    }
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
    // What the mask covers: foci and sustained or quickened spells up to the grade in Force; the rest shows unless a
    // deliberate masking test (TN = their total Force) succeeded (MitS p.76).
    const fociForce = (game.sr3e.SR3EFoci?.list(target) ?? []).filter(f => Foci.working(f)).reduce((n, f) => n + Foci.currentForce(f), 0);
    const spellForce = (target.system.sustainedSpells ?? []).filter(x => !x.focus || x.quickened).reduce((n, x) => n + (Number(x.force) || 0), 0);
    const cover = Masking.coverage({ grade: grade(target), fociForce, spellForce, deliberateSuccesses: ctx.deliberate ? A.diceResult(maskDice).successes : null });
    const coverLine = cover.total === 0 ? '' : cover.needsDeliberate && !cover.hidden
      ? `<div class="sr-roll-meta" style="color:var(--sr-amber)">${esc(target.name)} carries Force ${cover.total} of foci and spells; a grade ${grade(target)} mask hides ${cover.free}. <strong>They show on the astral</strong> unless a deliberate masking test (TN ${cover.tn}) succeeds (MitS p.76).</div>`
      : `<div class="sr-roll-meta">Foci and spells (Force ${cover.total}) are ${cover.needsDeliberate ? 'hidden by the deliberate masking' : `within the grade ${grade(target)} mask`} (p.76).</div>`;
    await card('Masking', `👁 ${esc(viewer.name)} vs ${esc(target.name)}`,
      `<div class="sr-roll-meta">${A.diceResult(viewerDice).successes} observer success(es)${ctx.deliberate ? `, ${A.diceResult(maskDice).successes} masking` : ''}
         → ${res.left} left, ${res.need} needed (grade difference).</div>
       <div class="sr-staging-result">${res.pierced ? `The mask is seen through.` : 'The mask holds.'}</div>${coverLine}`);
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
      isSpellRoll: true, edgeSkill: '', spellContext: context, rawDamage: sc.rawDamage, damageBase: sc.damageBase,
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
    await game.sr3e.SR3EQuery.whisperGM({
      speaker: { alias: 'Divining' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔮 ${esc(actor.name)} divines (TN ${tn})</div>
        <div class="sr-roll-meta">${out.dice} dice: ${totals.join(', ')} — ${successes} success(es)</div>
        <div class="sr-staging-result">${Divining.result(successes, allOnes)}</div></div>`,
    });
    ui.notifications.info(`${actor.name}: the GM has the divination.`);
  },

  /* ── A masking ward · p.89 (TODO 394) ───────────────────────────────── */

  async _maskingWard({ viewer: v, force, creatorGrade }, result) {
    const viewer = actorFrom(v);
    if (!viewer) return;
    const need = MaskingWard.needed([creatorGrade], grade(viewer));
    const seen = MaskingWard.seen(result.successes, need);
    await card('Masking ward', `👁 ${esc(viewer.name)} and the masking ward (Force ${force})`,
      `<div class="sr-roll-meta">${result.successes} success${result.successes === 1 ? '' : 'es'}; ${need} needed (the creator's grade ${creatorGrade} − yours ${grade(viewer)}, at least 1).</div>
       <div class="sr-staging-result">${seen ? 'The ward is <strong>seen</strong> — and so is any masked magical activity beyond it.' : 'The ward stays hidden. It is still an astral barrier that blocks movement; it cannot be targeted by spells or fooled by a synchronized aura unless seen.'}</div>
       <div class="sr-roll-meta" style="font-size:11px">It masks only magical effects of Force ${force} or less, and only from outside viewers (MitS p.89).</div>`);
  },

  /* ── An adept's Centering against power Drain · p.74 (TODO 394) ─────── */

  /** Can this actor center against the Drain of a power? An adept who knows Centering, any use of any power (p.74). */
  canCenterPowerDrain(actor) {
    return /adept/i.test(actor?.system?.magicType ?? '') && Centering.adeptCentersDrain(known(actor));
  },

  /** The lapsed-power card's buttons for such an adept: center first, or just resist. `drain` is a `_postDrainCard` payload. */
  powerDrainButtons(actor, drain) {
    const payload = JSON.stringify({ actorId: actorRef(actor), drain }).replace(/'/g, '&#39;');
    return `<div class="sr-soak-action"><button class="sr-center-power-btn" data-payload='${payload}'>🧘 Center against the Drain (Centering ${SR3EMetamagic.centeringRating(actor)}, TN ${drain.drainTNOverride})</button>
      <button class="sr-power-drain-btn" data-payload='${payload}'>⚡ Resist it without centering</button></div>`;
  },

  async powerDrainNow({ actorId, drain }) {
    const actor = actorFrom(actorId);
    if (actor) await actor._postDrainCard(drain);
  },

  async centerPowerDrain({ actorId, drain }) {
    const actor = actorFrom(actorId);
    if (!actor) return;
    const choice = await SR3EMetamagic.promptCentering(actor, { uses: ['drain'], testTN: drain.drainTNOverride, baseTN: drain.drainTNOverride,
      drainTN: drain.drainTNOverride, label: `${actor.name} — Drain of ${drain.spellName}` });
    if (!choice) return actor._postDrainCard(drain);
    game.sr3e.SR3EActionLedger?.charge(actor, 'freeAction', 'Centering');
    return game.sr3e.SR3EActor.rollThen(actor, choice.dice, choice.tn, {
      label: `🧘 ${actor.name} — Centering against the Drain of ${drain.spellName}`,
      followUp: { kind: 'centeredPower', ctx: { actorRef: actorRef(actor), drain } },
    });
  },

  async _centeredPower({ actorRef: ref, drain }, result) {
    const actor = actorFrom(ref);
    if (!actor) return;
    await actor._postDrainCard({ ...drain, centeringDrain: result.successes });
  },

  /* ── An adept's Open Test with Centering · p.74 (TODO 394) ──────────── */

  /** An Open Test: highest die wins, 6s roll again; an adept adds half his Centering dice, rounded up, with no roll of their own. */
  async openOpenTest(actor) {
    const skills = actor.items.filter(i => i.type === 'skill' && Centering.adeptCovers(known(actor), { name: i.name, category: i.system.category }));
    const adept = /adept/i.test(actor.system.magicType ?? '');
    const cen = SR3EMetamagic.centeringRating(actor);
    const bonus = adept ? Centering.openTestBonus(cen) : 0;
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Open Test` },
      content: `<p style="font-size:12px;margin:0 0 6px">An Open Test has no target number: the highest die counts, and 6s are rolled again. An adept who centers for success simply adds <strong>half his Centering dice, rounded up</strong> (${cen} → +${bonus}) — nothing is rolled for them, and no astral perception is needed (MitS p.74). ${adept ? '' : '<span style="color:var(--sr-amber)">Only an adept gets that bonus; a magician centers in the ordinary way.</span>'}</p>
        <label>Skill <select id="sr-ot-skill" style="width:100%"><option value="">— a typed pool —</option>${skills.map(i => `<option value="${i.id}" data-r="${rating(i)}">${esc(i.name)} (${rating(i)})</option>`).join('')}</select></label>
        ${input('sr-ot-pool', 'Skill dice', Math.max(1, rating(skills[0])), 'min="1"')}
        <label style="display:flex;gap:6px;margin:4px 0"><input type="checkbox" id="sr-ot-center" ${bonus ? 'checked' : ''} style="appearance:auto;-webkit-appearance:checkbox"/> Center for success (+${bonus} dice)</label>`,
      render: (_e, d) => {
        const el = d.element;
        el.querySelector('#sr-ot-skill').addEventListener('change', ev => { const o = ev.target.selectedOptions[0]; if (o?.dataset?.r) el.querySelector('#sr-ot-pool').value = o.dataset.r; });
      },
      buttons: [
        { label: 'Roll', action: 'go', default: true, callback: (_e, _b, d) => {
          out = { skill: d.element.querySelector('#sr-ot-skill').selectedOptions[0]?.textContent ?? 'Open Test', pool: Math.max(1, num(d.element, '#sr-ot-pool', 1)), center: !!d.element.querySelector('#sr-ot-center')?.checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    const total = Centering.adeptOpenTestPool(out.pool, 0) + (out.center ? bonus : 0);
    const rolls = OpenTest.rollAll(total);
    await SR3EMetamagic.postCenteringRoll(actor, { label: out.skill, pool: out.pool, center: out.center, bonus, cen, totals: rolls, rerolls: 0 });
  },

  /** The Centering Open Test's card — also the card a 🍀 Karma Pool re-roll posts (SR3 p.246, TODO 232). */
  async postCenteringRoll(actor, p) {
    const best = p.totals.length ? Math.max(...p.totals) : 0;
    const btn = game.sr3e.SR3EOpenTest.karmaHtml(actor, { kind: 'centering', label: p.label, pool: p.pool, center: p.center, bonus: p.bonus, cen: p.cen, totals: p.totals, rerolls: p.rerolls }, p.totals.length);
    await card(actor.name, `🎲 ${esc(actor.name)} — Open Test (${esc(p.label)})${p.rerolls ? ` (re-roll ${p.rerolls})` : ''}`,
      `<div class="sr-roll-meta">${p.pool} skill dice${p.center ? ` + ${p.bonus} from Centering (half of ${p.cen}, rounded up)` : ''} = ${p.totals.length}: ${p.totals.join(', ')} (6s already rolled again).</div>
       <div class="sr-staging-result">Result: <strong>${best}</strong> (the highest). The GM sets the threshold.</div>${btn}`);
  },

  /* ── Sacrificing · pp.133-134 (TODO 394) ─────────────────────────────── */

  async openSacrifice(actor) {
    const spells = actor.items.filter(i => i.type === 'spell');
    if (!spells.length) { ui.notifications.warn(`${actor.name} knows no spells.`); return; }
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Sacrificing` },
      content: `<div style="font-size:12px"><p style="margin:0 0 6px">The donor must be within reach, restrained, and sentient (or a spirit in a living body). You wound them with a melee weapon as part of casting — a Melee Combat Test at TN ${Sacrificing.MELEE_TN}; the donor resists without Combat Pool. Each box of <strong>Physical</strong> damage lowers the Force the Drain is worked out at; a killed donor, half their Essence more (MitS pp.133-134). The Sorcery and Spell Resistance Tests keep the real Force.</p>
        <label>Spell <select id="sr-sc-spell" style="width:100%">${spells.map(i => `<option value="${i.id}">${esc(i.name)}</option>`).join('')}</select></label>
        ${input('sr-sc-force', 'Force it is cast at', 1, 'min="1"')}
        <label id="sr-sc-level-row" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:3px 0"><span>Damage Level chosen (its Drain depends on it)</span>
          <select id="sr-sc-level">${['L', 'M', 'S', 'D'].map(l => `<option value="${l}" ${l === 'M' ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        ${input('sr-sc-boxes', 'Boxes of Physical damage the donor took', 0, 'min="0"')}
        <label style="display:flex;gap:6px;margin:4px 0"><input type="checkbox" id="sr-sc-kill" style="appearance:auto;-webkit-appearance:checkbox"/> The donor died</label>
        ${input('sr-sc-ess', 'The donor\'s Essence (if killed)', 6, 'min="0" step="0.5"')}
        <label style="display:flex;gap:6px;margin:4px 0"><input type="checkbox" id="sr-sc-self" style="appearance:auto;-webkit-appearance:checkbox"/> I am my own donor (any level of Physical damage I choose)</label></div>`,
      render: (_e, d) => { const el = d.element, sel = el.querySelector('#sr-sc-spell'), f = () => { const sp = actor.items.get(sel.value)?.system; el.querySelector('#sr-sc-force').value = sp?.force || 1;
        el.querySelector('#sr-sc-level-row').style.display = Sacrificing.asksLevel(sp?.drain) ? 'flex' : 'none'; }; sel.addEventListener('change', f); f(); },
      buttons: [
        { label: 'Work it out', action: 'go', default: true, callback: (_e, _b, d) => {
          const q = id => d.element.querySelector(id);
          out = { spell: actor.items.get(q('#sr-sc-spell').value), force: Math.max(1, num(d.element, '#sr-sc-force', 1)), boxes: num(d.element, '#sr-sc-boxes'),
            level: q('#sr-sc-level').value,
            killed: q('#sr-sc-kill').checked, essence: parseFloat(q('#sr-sc-ess').value) || 0 };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out?.spell) return;
    if (!SR3EMetamagic.knows(actor, 'sacrificing')) ui.notifications.warn(`${actor.name} does not know Sacrificing (MitS p.133) — said, not refused.`);
    const eff = Sacrificing.effectiveForce(out.force, out);
    const magic = game.sr3e.SR3EActor.skillMagic(actor.system.attributes ?? {});
    const payload = JSON.stringify({ actorId: actorRef(actor), drainStr: out.spell.system.drain ?? '', force: eff,
      ...(Sacrificing.asksLevel(out.spell.system.drain) ? { drainLevel: out.level } : {}), sorceryRating: rating(skillNamed(actor, /sorcery/i)),
      spellName: `${out.spell.name} (sacrificing)`, spellCategory: out.spell.system.category ?? '', drainIsPhysical: eff > magic }).replace(/'/g, '&#39;');
    await card(actor.name, `🩸 ${esc(actor.name)} sacrifices for ${esc(out.spell.name)}`,
      `<div class="sr-staging-result">${out.boxes} box${out.boxes === 1 ? '' : 'es'}${out.killed ? ` and a death (−${Math.floor(out.essence / 2)}, half the donor's Essence ${out.essence})` : ''}: the Drain is worked out as if the spell were <strong>Force ${eff}</strong>, not ${out.force}${eff > magic ? ' — still above Magic, so Physical' : ''} (MitS p.133).</div>
       <div class="sr-roll-meta">Roll the spell itself at Force ${out.force}. The wound itself is the donor's to resist and to be applied by hand. Instead of the spell's own Drain card, use this:</div>
       <div class="sr-soak-action"><button class="sr-sacrifice-btn" data-payload='${payload}'>⚡ ${esc(actor.name)}: Resist Drain as Force ${eff}</button></div>`);
  },

  async sacrificeDrain(p) {
    const actor = actorFrom(p.actorId);
    if (actor) await actor._postDrainCard(p);
  },

  /* ── Tattoo quickening · pp.78-79 (TODO 394) ─────────────────────────── */

  async openTattoo(actor) {
    let out = null;
    const ench = rating(skillNamed(actor, /^enchanting/i)), tat = rating(skillNamed(actor, /^tattoo/i));
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Tattoo quickening` },
      content: `<div style="font-size:12px"><p style="margin:0 0 6px">A separate technique; it needs Enchanting and Tattooing. The inks first, then the tattoo; then cast and quicken the spell in the ordinary way (✦ Quicken), ticking <em>a tattoo</em> (MitS p.78).</p>
        ${input('sr-tt-force', 'Force of the spell to quicken', 1, 'min="1"')}
        <div id="sr-tt-note" style="color:var(--sr-muted);margin:4px 0"></div>
        <label>Step <select id="sr-tt-step" style="width:100%"><option value="alchemy">Mix the inks — Enchanting (Alchemy) Test (you have ${ench})</option><option value="draw">Draw it — Tattooing (4) Test (you have ${tat})</option></select></label>
        ${input('sr-tt-dice', 'Dice', Math.max(1, ench), 'min="1"')}</div>`,
      render: (_e, d) => {
        const el = d.element, f = () => {
          const F = num(el, '#sr-tt-force', 1);
          el.querySelector('#sr-tt-note').textContent = `${TattooQuickening.radicals(F)} unit${TattooQuickening.radicals(F) === 1 ? '' : 's'} of herbal or mineral radicals (1 per 2 Force); inks: TN ${TattooQuickening.alchemyTN(F)}, base ${TattooQuickening.ALCHEMY_DAYS} days. Tattoo: at least ${TattooQuickening.minArea(F).toLocaleString('en-US')} cm², base ${TattooQuickening.baseDays(F)} days. Dispel Force: twice the Karma.`;
        };
        el.querySelector('#sr-tt-force').addEventListener('input', f);
        el.querySelector('#sr-tt-step').addEventListener('change', ev => { el.querySelector('#sr-tt-dice').value = Math.max(1, ev.target.value === 'alchemy' ? ench : tat); });
        f();
      },
      buttons: [
        { label: 'Roll', action: 'go', default: true, callback: (_e, _b, d) => { out = { force: Math.max(1, num(d.element, '#sr-tt-force', 1)), step: d.element.querySelector('#sr-tt-step').value, dice: Math.max(1, num(d.element, '#sr-tt-dice', 1)) }; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!out) return;
    if (!SR3EMetamagic.knows(actor, 'tattoo')) ui.notifications.warn(`${actor.name} does not know tattoo quickening (MitS p.78) — said, not refused.`);
    const alchemy = out.step === 'alchemy';
    const tn = alchemy ? TattooQuickening.alchemyTN(out.force) : TattooQuickening.TATTOOING_TN;
    await game.sr3e.SR3EActor.rollThen(actor, out.dice, tn, {
      label: `🖋 ${actor.name} — ${alchemy ? `mixing the inks (TN ${tn})` : 'drawing the tattoo (TN 4)'}`,
      followUp: { kind: alchemy ? 'tattooAlchemy' : 'tattooDraw', ctx: { actorRef: actorRef(actor), force: out.force } },
    });
  },

  async _tattooAlchemy({ actorRef: ref, force }, result) {
    const actor = actorFrom(ref);
    if (!actor) return;
    const allOnes = result.dice.length > 0 && result.dice.every(d => d.isOne);
    const days = TattooQuickening.days(force, result.successes, allOnes, TattooQuickening.ALCHEMY_DAYS);
    await card(actor.name, `🖋 ${esc(actor.name)} — inks for a Force ${force} spell`,
      `<div class="sr-staging-result">${allOnes ? 'All 1s: the batch is spoiled.' : result.successes > 0 ? `Inks ready in <strong>${days}</strong> day${days === 1 ? '' : 's'} (${TattooQuickening.ALCHEMY_DAYS} ÷ ${result.successes}).` : `No success: ${days} days, twice the base time, if they work at all — the GM's call.`}</div>
       <div class="sr-roll-meta">${TattooQuickening.radicals(force)} unit(s) of radicals are used up (MitS p.78).</div>`);
  },

  async _tattooDrawn({ actorRef: ref, force }, result) {
    const actor = actorFrom(ref);
    if (!actor) return;
    const allOnes = result.dice.length > 0 && result.dice.every(d => d.isOne);
    const days = TattooQuickening.days(force, result.successes, allOnes);
    await card(actor.name, `🖋 ${esc(actor.name)} — the tattoo for a Force ${force} spell`,
      `<div class="sr-staging-result">${allOnes ? 'All 1s: the tattoo is ruined and may scar the wearer (MitS p.78).' : `<strong>${days}</strong> day${days === 1 ? '' : 's'} of work${result.successes > 0 ? ` (${TattooQuickening.baseDays(force)} ÷ ${result.successes})` : ' — no success, twice the base time'}; at least ${TattooQuickening.minArea(force).toLocaleString('en-US')} cm².`}</div>`);
  },

  /* ── A quickened spell at an astral barrier · p.83 (TODO 394) ───────── */

  async openQuickBarrier(actor, sustainId) {
    const e = (actor.system.sustainedSpells ?? []).find(x => x.id === sustainId);
    if (!e || !(e.quickened > 0)) return;
    let force = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${e.name} at an astral barrier` },
      content: `<p style="font-size:12px;margin:0 0 6px">A quickened spell on a non-projecting character or an item that passes an astral barrier on the physical plane: an Opposed Test of the total Karma spent (${e.quickened}) against the barrier's Force. The spell wins only with more successes; a tie, or a loss, destroys it. The barrier's creator knows a spell passed (MitS p.83).</p>${input('sr-qb-force', 'Barrier Force', 4, 'min="1"')}`,
      buttons: [
        { label: 'Roll the Opposed Test', action: 'go', default: true, callback: (_e, _b, d) => { force = Math.max(1, num(d.element, '#sr-qb-force', 4)); } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!force) return;
    await game.sr3e.SR3EActor.rollOpposedPair('quickbarrier', { actorRef: actorRef(actor), sustainId, name: e.name, karma: e.quickened, force },
      { actor, pool: e.quickened, tn: Quickening.barrierTN(force), label: `✦ ${e.name} (${e.quickened} Karma)`, name: `${e.name} (quickened)` },
      { actor, pool: force, tn: Quickening.barrierTN(e.quickened), label: `🚧 Barrier Force ${force}`, name: 'The astral barrier' });
  },

  async _postQuickBarrier(ctx, atkDice, defDice) {
    const A = game.sr3e.SR3EActor;
    const actor = actorFrom(ctx.actorRef);
    const s = A.diceResult(atkDice).successes, b = A.diceResult(defDice).successes;
    const r = Quickening.barrier(s, b);
    await card('Quickened spell', `🚧 ${esc(ctx.name)} at a Force ${ctx.force} barrier`,
      `<div class="sr-roll-meta">${s} success${s === 1 ? '' : 'es'} for the spell (${ctx.karma} Karma), ${b} for the barrier.</div>
       <div class="sr-staging-result">${r.passes ? 'The spell <strong>passes</strong> through; the barrier\'s creator knows one did.' : `The spell is <strong>destroyed</strong> (a tie goes to the barrier)${actor ? ` — drop it from ${esc(actor.name)}'s sustained list` : ''}.`}</div>`);
  },

  /** The stated note for one technique, for the Magic tab. */
  noteFor(key) { return NOTES[key] ?? null; },
  entries(actor) { return knownEntries(known(actor)); },
};

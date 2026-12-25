/**
 * Learning a spell (SR3 p.180) and the creation Spell Points panel (pp.54-60) — TODO 229, TODO 382.
 * The rules live in `data/spell-learning.mjs`; this is the Foundry side. Nuyen is shown, never deducted,
 * and Karma is only charged by a button the player presses.
 */
import { SpellLearning, SpellPoints } from './data/spell-learning.mjs';
import { MagicalPower } from './data/magical-power.mjs';
import { SpellLimits } from './data/spell-limits.mjs';
import { TotemSpellDice } from './data/totem-spell-dice.mjs';
import { GoodKarma as GK, KarmaPool } from './data/karma-uses.mjs';
import { ItemRating } from './data/item-rating.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

const attr = v => String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;');
const payload = o => JSON.stringify(o).replace(/'/g, '&#39;');
const skillNamed = (actor, re) => actor.items.find(i => i.type === 'skill' && re.test((i.system?.skillName || i.name || '').trim()));

export class SR3ESpellLearning {
  /** The Learn dialog for one spell item. */
  static async open(actor, spell) {
    const karma = actor.system.karma ?? 0;
    const was = spell.system.force;
    const tradition = actor.system.magicTradition ?? '';
    const bg = Number(skillNamed(actor, /^magic background$/i)?.system?.rating) || 0;
    const totemEntry = game.sr3e.SR3E.magicTotemData?.[actor.system.magicTotem] ?? null;
    const totemSug = /sham/i.test(tradition) ? TotemSpellDice.forCategory(totemEntry, spell.system.category) : { dice: 0, parts: [], choice: false };
    const aidFlag = spell.getFlag('The2ndChumming3e', 'aidStudy');
    const hasPool = game.sr3e.SR3EActor.hasKarmaPool(actor);
    let choice = null, rollIt = false;
    let fetish = spell.system.limitFetish ?? '', exclusive = spell.system.limitExclusive ?? '';
    const limitSel = (id, key, mod, cur) => `
      <label>${SpellLimits.LIMITS[key].label} limit (−${mod})
        <select id="${id}" style="width:230px">
          <option value="">None</option>
          <option value="learning" ${cur === 'learning' ? 'selected' : ''}>Taken off the Karma cost to learn</option>
          <option value="drain" ${cur === 'drain' ? 'selected' : ''}>Taken off the Force for Drain</option>
        </select></label>`;
    const read = d => {
      const q = id => d.element.querySelector(id)?.value ?? '';
      const force = Math.max(1, parseInt(q('#sp-force')) || 1);
      const how = q('#sp-how'), level = q('#sp-level') || 'L', pv = q('#sp-price'), sv = q('#sp-succ');
      return {
        force, how, fetish: q('#sp-fetish'), exclusive: q('#sp-exclusive'),
        price: pv === '' ? SpellLearning.price(how, level, force) : (parseInt(pv) || 0),
        instr: Math.max(0, parseInt(q('#sp-instr')) || 0),
        aid: Math.max(0, parseInt(q('#sp-aid')) || 0),
        totem: parseInt(q('#sp-totem')) || 0,
        karma: Math.max(0, parseInt(q('#sp-karma')) || 0),
        successes: sv === '' ? null : Math.max(0, parseInt(sv) || 0),
        background: !!d.element.querySelector('#sp-bg')?.checked,
      };
    };
    const wireDialog = (app, html) => {
      const update = () => {
        const force = Math.max(1, parseInt(html.querySelector('#sp-force')?.value) || 1);
        const how = html.querySelector('#sp-how')?.value ?? '';
        const level = html.querySelector('#sp-level')?.value ?? 'L';
        const price = SpellLearning.price(how, level, force);
        const priceInput = html.querySelector('#sp-price');
        if (priceInput) priceInput.placeholder = price ? `${price}` : 'suggested';
        const note = html.querySelector('#sp-place');
        if (note) {
          const owned = actor.items.filter(i => i.type !== 'spell').map(i => ({ name: i.name, rating: ItemRating.itemRating(i) }));
          const check = SpellLearning.placeCheck(owned, tradition, force);
          note.textContent = check.text;
          note.style.color = check.ok ? 'var(--sr-muted)' : 'var(--sr-amber)';
        }
        const avail = html.querySelector('#sp-avail');
        if (avail) avail.textContent = how === 'formula' ? `Availability ${SpellLearning.formulaAvailability(level, force)}` : '';
      };
      const warn = () => {
        const w = html.querySelector('#sp-bonus-warn');
        if (!w) return;
        w.innerHTML = SpellLearning.bonusWarnings({ tradition, aid: parseInt(html.querySelector('#sp-aid')?.value) || 0, element: aidFlag?.element ?? '',
          category: spell.system.category, totem: parseInt(html.querySelector('#sp-totem')?.value) || 0 }).map(x => `⚠ ${x}`).join('<br>');
      };
      html.querySelectorAll('#sp-aid, #sp-totem').forEach(el => el.addEventListener('input', warn));
      warn();
      html.querySelectorAll('#sp-force, #sp-how, #sp-level').forEach(el => el.addEventListener('input', update));
      update();
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Learn a spell — ${spell.name}` },
      content: `
        <div style="padding:8px;display:flex;flex-direction:column;gap:6px;font-size:12px">
          <label>Learn at Force <input type="number" id="sp-force" value="${Number.isInteger(was) ? was + 1 : 1}" min="1" style="width:50px"/></label>
          ${limitSel('sp-fetish', 'fetish', SpellLimits.LIMITS.fetish.modifier, fetish)}
          ${limitSel('sp-exclusive', 'exclusive', SpellLimits.LIMITS.exclusive.modifier, exclusive)}
          <label>Learned from
            <select id="sp-how" style="width:200px"><option value="">— (just record it)</option>
              <option value="teacher">A teacher (≈1,000¥ × Force)</option><option value="formula">A formula (p.305)</option></select></label>
          <label>Formula Drain Level <select id="sp-level"><option>L</option><option>M</option><option>S</option><option>D</option></select>
            &nbsp;Price ¥ <input type="number" id="sp-price" min="0" style="width:80px" placeholder="suggested"/>
            <span id="sp-avail" style="color:var(--sr-muted)"></span></label>
          <div id="sp-place"></div>
          <label>Aid Study dice (an elemental, p.187) <input type="number" id="sp-aid" value="${spell.getFlag('The2ndChumming3e', 'aidStudy')?.dice ?? 0}" min="0" style="width:44px"/>
            <span style="color:var(--sr-muted)">its Force; one spirit, one time, per spell</span></label>
          <label>Totem modifier dice <input type="number" id="sp-totem" value="${totemSug.dice}" style="width:44px"/>
            <span style="color:var(--sr-muted)">${/sham/i.test(tradition)
              ? (totemSug.parts.length ? `${totemSug.parts.map(p => attr(p.text)).join('; ')}${totemSug.choice ? " — shaman's choice, check it" : ''}` : `${attr(actor.system.magicTotem || 'no totem set')}: none for ${attr(spell.system.category || 'this spell')}`)
              : 'a shaman’s totem (SR3 p.180) — a mage has none'}</span></label>
          ${hasPool ? `<label>🍀 Karma Pool dice <input type="number" id="sp-karma" value="0" min="0" style="width:44px"/>
            <span style="color:var(--sr-muted)">${KarmaPool.available(actor.system)} left (SR3 p.246)</span></label>` : ''}
          <div id="sp-bonus-warn" style="color:var(--sr-amber)"></div>
          <label>Instruction bonus dice <input type="number" id="sp-instr" value="0" min="0" style="width:44px"/>
            <span style="color:var(--sr-muted)">(teacher's Instruction Test TN 4: 1 die per 2 successes)</span></label>
          <label><input type="checkbox" id="sp-bg" ${bg ? 'checked' : 'disabled'}/> Magic Background ${bg ? `(${bg}) as a complementary skill` : '— not on this sheet'}
            <span style="color:var(--sr-muted)">(p.97: every 2 successes add 1)</span></label>
          <label>Or type the Sorcery Test successes <input type="number" id="sp-succ" min="0" style="width:50px" placeholder="blank"/>
            <span style="color:var(--sr-muted)">TN 2 × Force (p.180). 0 wastes Force days and no Karma.</span></label>
          <div style="color:var(--sr-muted)">A limit lowers EITHER the Karma cost and difficulty to learn OR the Force for Drain (including whether Drain is Stun or Physical) — you choose now (SR3 p.180-181). Costs Good Karma equal to the Force, less the limits taken off the cost. You have ${karma}. Nuyen is shown, never deducted.</div>
        </div>`,
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      buttons: [
        { label: '🎲 Roll Sorcery Test', action: 'roll', default: true, callback: (_e, _b, d) => { choice = read(d); rollIt = true; } },
        { label: 'Learn', action: 'learn', callback: (_e, _b, d) => { choice = read(d); } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return;
    const ctx = { actorId: actorRef(actor), spellId: spell.id, spellName: spell.name, ...choice };
    if (rollIt) return SR3ESpellLearning.roll(actor, ctx);
    if (ctx.successes !== null) {
      await SR3ESpellLearning.postResult(actor, ctx, ctx.successes, { button: false });
      if (!SpellLearning.outcome(ctx.force, ctx.successes).learned) return;
    }
    await SR3ESpellLearning.apply(actor, ctx);
  }

  /** The Sorcery Test (p.180). Injury and sustaining modifiers are priced into the one TN both rolls use. */
  static async roll(actor, ctx) {
    const sorcery = SpellLearning.studyDice({ sorcery: game.sr3e.SR3EActor.sorceryRating(actor), instr: ctx.instr, aid: ctx.aid, totem: ctx.totem });
    if (ctx.aid > 0) await game.sr3e.SR3EConjuring.consumeAidStudy(actor, ctx.spellId);   // one spirit, one time, per spell (p.187)
    const tn = Math.max(2, SpellLearning.tn(ctx.force) + game.sr3e.SR3EActor.spellTNShift(actor));
    await actor.rollPool(sorcery, tn, `Learn ${ctx.spellName} (Force ${ctx.force}) — Sorcery Test, TN ${tn} with modifiers`,
      { edgeSkill: 'Sorcery', skipWoundMod: true, skipSustainMod: true, skipSignalMod: true, karmaDice: ctx.karma ?? 0, followUp: { kind: 'learnSorcery', ctx: { ...ctx, tn } } });
  }

  /** Follow-up of the Sorcery Test: Magic Background rolls only when it can count (p.97). */
  static async sorceryRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const hits = res?.successes ?? 0;
    const rating = ctx.background ? Number(skillNamed(actor, /^magic background$/i)?.system?.rating) || 0 : 0;
    if (rating > 0 && hits > 0) {
      await actor.rollPool(rating, ctx.tn, `Magic Background — complementary to learning ${ctx.spellName}, TN ${ctx.tn}`,
        { skipWoundMod: true, skipSustainMod: true, skipSignalMod: true, followUp: { kind: 'learnBackground', ctx: { ...ctx, sorceryHits: hits } } });
      return;
    }
    await SR3ESpellLearning.postResult(actor, ctx, hits, { button: true });
  }

  static async backgroundRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const total = SpellLearning.complementary(ctx.sorceryHits, res?.successes ?? 0);
    await SR3ESpellLearning.postResult(actor, ctx, total, { button: true, extra: total - ctx.sorceryHits });
  }

  /** The result card: days, nuyen, and — after a roll — the button that charges the Karma. */
  static async postResult(actor, ctx, successes, { button, extra = 0 }) {
    const out = SpellLearning.outcome(ctx.force, successes);
    const cost = GK.spellCost(ctx.force, SpellLimits.learningReduction({ system: { limitFetish: ctx.fetish, limitExclusive: ctx.exclusive } }));
    const cash = ctx.price ? ` · ${ctx.price.toLocaleString()}¥ ${ctx.how === 'formula' ? 'for the formula' : 'to the teacher'} (not deducted)` : '';
    const bgNote = extra > 0 ? ` (${extra} from Magic Background)` : '';
    const body = out.learned
      ? `${successes} success${successes === 1 ? '' : 'es'}${bgNote} — <strong>${out.days} day${out.days === 1 ? '' : 's'}</strong> of study${cash}.`
      : `no successes — the attempt fails and wastes <strong>${out.days} days</strong>${cash}${ctx.how === 'teacher' ? ', and the teacher still expects payment (p.180)' : ''}. No Karma is spent.`;
    const btn = button && out.learned
      ? `<div class="sr-soak-action"><button class="sr-learnspell-btn" data-payload='${payload({ ...ctx, successes })}'>📖 Learn ${attr(ctx.spellName)} at Force ${ctx.force} — charge ${cost} Karma</button></div>`
      : '';
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card"><div class="sr-roll-meta"><strong>${actor.name}</strong> studies <strong>${attr(ctx.spellName)}</strong> at Force ${ctx.force}: ${body}</div>${btn}</div>`,
    });
  }

  /** Charge the Karma and record the Force and limits, with the ledger's undo. False when refused for Karma. */
  static async apply(actor, ctx) {
    const spell = actor.items.get(ctx.spellId);
    if (!spell) { ui.notifications.warn(`${ctx.spellName} is no longer on ${actor.name}'s sheet.`); return false; }
    const karma = actor.system.karma ?? 0;
    const chosen = { system: { limitFetish: ctx.fetish, limitExclusive: ctx.exclusive } };
    const cost = GK.spellCost(ctx.force, SpellLimits.learningReduction(chosen));
    if (cost > karma) { ui.notifications.warn(`Not enough karma — Force ${ctx.force} costs ${cost}.`); return false; }
    const was = spell.system.force;
    const wasLimits = { 'system.limitFetish': spell.system.limitFetish ?? '', 'system.limitExclusive': spell.system.limitExclusive ?? '' };
    await spell.update({ 'system.force': ctx.force, 'system.limitFetish': ctx.fetish, 'system.limitExclusive': ctx.exclusive });
    const limitNote = SpellLimits.describe(chosen);
    await actor.update({ 'system.karma': karma - cost },
      { ledgerReason: `Learned ${spell.name} at Force ${ctx.force}${limitNote ? ` (limit: ${limitNote})` : ''}`,
        ledgerRevert: { items: [{ id: spell.id, name: spell.name, update: { 'system.force': was ?? null, ...wasLimits } }] } });
    ui.notifications.info(`${spell.name} learned at Force ${ctx.force} (${cost} karma spent).`);
    return true;
  }

  /* ── The Spell Points panel (creation, pp.54-60) ────────────────────────── */

  /** Bonded foci on the sheet, priced by the Focus Bonding Table (p.190). `out` = not bought with Spell Points. */
  static bondedFoci(actor) {
    const list = [];
    for (const it of actor.items) {
      const type = GK.focusType(it);
      if (!type || type.key === 'expendable') continue;
      const bonded = it.type === 'melee' ? !!it.system.focusActive : !!it.getFlag('The2ndChumming3e', 'bonded');
      if (!bonded) continue;
      const force = GK.focusForce(it, it.type === 'melee' ? null : ItemRating.itemRating(it));
      list.push({ id: it.id, name: it.name, force, cost: GK.bondingCost(type.key, force, it.system?.reach ?? 0),
        out: !!it.getFlag('The2ndChumming3e', 'notSpellPoints') });
    }
    return list;
  }

  static panelHtml(actor, magicType) {
    const sys = actor.system;
    const bought = sys.spellPointsBought ?? 0;
    const isCharacter = actor.type === 'character';
    const spells = actor.items.filter(i => i.type === 'spell' && Number.isInteger(i.system.force))
      .map(i => ({ force: i.system.force, limitOff: SpellLimits.learningReduction(i) }));
    const foci = SR3ESpellLearning.bondedFoci(actor);
    const spirits = isCharacter ? (sys.startingSpirits ?? []) : [];
    const t = SpellPoints.tally({ magicType, magicalPower: MagicalPower.level(MagicalPower.find(actor.items)), bought, spells, foci: foci.filter(f => !f.out), spirits });
    const fociRows = foci.map(f => `<label style="display:flex;gap:6px;align-items:center">
        <input type="checkbox" class="sr-sp-focus" data-item-id="${f.id}" ${f.out ? '' : 'checked'} title="Untick a focus bonded later with Karma"/>
        <span>${attr(f.name)} — ${f.cost === null ? 'Force ? (not counted)' : `${f.cost} point${f.cost === 1 ? '' : 's'}`}</span></label>`).join('');
    const spiritRows = spirits.map((s, i) => `<div style="display:flex;gap:6px;align-items:center">
        <span>Starting spirit: Force</span><input type="number" class="sr-sp-spirit" data-index="${i}" data-key="force" value="${s.force}" min="1" style="width:44px"/>
        <span>services</span><input type="number" class="sr-sp-spirit" data-index="${i}" data-key="services" value="${s.services}" min="0" style="width:44px"/>
        <span style="color:var(--sr-muted)">${SpellPoints.spiritCost(s.force, s.services)} points</span>
        <button type="button" class="btn-xs sr-sp-spirit-del" data-index="${i}" title="Remove">✕</button></div>`).join('');
    return `
      <div style="margin-bottom:8px;font-size:12px;color:${t.warnings.length ? 'var(--sr-amber)' : 'var(--sr-muted)'}"
           title="Creation only (SR3 pp.54-60): 25 full / 35 aspected / 6 per level of Magical Power (MitS p.22); spells 1 per Force, foci 1 per bonding Karma, spirits Force + 2 per service; extra points 25,000¥ each, 50 in all; Force 6 at most.">
        Spell Points: <strong>${t.spent} / ${t.total}</strong>
        <span style="color:var(--sr-muted)">(spells ${t.spells} · foci ${t.foci} · spirits ${t.spirits})</span>
        <label style="margin-left:6px">bought <input type="number" name="system.spellPointsBought" value="${bought}" min="0" style="width:44px"/></label>
        ${bought ? `<span style="color:var(--sr-muted)">= ${SpellPoints.nuyenFor(bought).toLocaleString()}¥, not deducted</span>` : ''}
      </div>
      ${fociRows || spiritRows || isCharacter ? `<div style="font-size:12px;margin-bottom:6px;display:flex;flex-direction:column;gap:2px">
        ${fociRows}${spiritRows}
        ${isCharacter ? '<button type="button" class="btn-add sr-sp-spirit-add" style="width:auto;align-self:flex-start">+ Starting spirit</button>' : ''}
      </div>` : ''}
      ${t.warnings.length ? `<div class="sr-alert sr-alert--warn" style="margin-bottom:6px">${t.warnings.map(w => `⚠ ${w}`).join('<br>')}</div>` : ''}`;
  }

  static wire(sheet, root) {
    if (!root) return;
    const actor = sheet.actor;
    const rows = () => (actor.system.startingSpirits ?? []).map(s => ({ force: s.force, services: s.services }));
    // The controls carry no `name`, so the sheet's own submit ignores them; stop the change reaching it.
    root.querySelectorAll('.sr-sp-focus').forEach(el => el.addEventListener('change', async ev => {
      ev.stopPropagation();
      await actor.items.get(el.dataset.itemId)?.setFlag('The2ndChumming3e', 'notSpellPoints', !el.checked);
    }));
    root.querySelectorAll('.sr-sp-spirit').forEach(el => el.addEventListener('change', async ev => {
      ev.stopPropagation();
      const list = rows(), i = Number(el.dataset.index);
      if (!list[i]) return;
      list[i][el.dataset.key] = Math.max(el.dataset.key === 'force' ? 1 : 0, parseInt(el.value) || 0);
      await actor.update({ 'system.startingSpirits': list });
    }));
    root.querySelectorAll('.sr-sp-spirit-add').forEach(el => el.addEventListener('click', async ev => {
      ev.preventDefault();
      await actor.update({ 'system.startingSpirits': [...rows(), { force: 1, services: 1 }] });
    }));
    root.querySelectorAll('.sr-sp-spirit-del').forEach(el => el.addEventListener('click', async ev => {
      ev.preventDefault();
      await actor.update({ 'system.startingSpirits': rows().filter((_, i) => i !== Number(el.dataset.index)) });
    }));
  }
}

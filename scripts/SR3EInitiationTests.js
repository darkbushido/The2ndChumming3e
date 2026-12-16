/**
 * 🎲 Initiation tests · MitS pp.58-61, pp.69-70 (TODO 381): the meditation ordeal, preparing for an astral quest,
 * the astral signature, learning a technique (from an initiate, a free spirit or by astral quest, TODO 400) and the
 * thesis ordeal's design test (TODO 399, MitS p.61, p.47). Rules are `data/initiation-tests.mjs` and `data/initiation.mjs`;
 * this is the window, the rolls and the result cards.
 *
 * Every roll goes through `rollThen`, so explosions are 💥 clicks and the result card waits for them.
 * ⚠ Offer, never apply: a result only posts a card. Recording and paying are the card's buttons.
 */
import { Initiation } from './data/initiation.mjs';
import { SpellDesign } from './data/spell-design.mjs';
import { InitiationTests } from './data/initiation-tests.mjs';
import { Centering, Sacrificing, knows } from './data/metamagic.mjs';
import { KarmaPool } from './data/karma-uses.mjs';
import { ItemRating } from './data/item-rating.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const attr = (actor, key) => actor.system.attributes?.[key]?.value ?? actor.system.attributes?.[key]?.base ?? 0;
const int = v => parseInt(v, 10) || 0;

export const SR3EInitiationTests = {
  TESTS: [
    { key: 'meditation', label: 'Meditation ordeal — three tests (MitS p.61)' },
    { key: 'prep',       label: 'Astral quest failed — preparing to retry (MitS p.60)' },
    { key: 'signature',  label: 'Alter your astral signature (MitS p.58)' },
    { key: 'learn',      label: 'Learn a metamagic technique (MitS pp.69-70)' },
    { key: 'thesis',     label: 'Thesis ordeal — design the formula (MitS p.61, p.47)' },
  ],

  /** The character's skills as `{ name, rating }`, for the thesis. */
  skillList: actor => actor.items.filter(i => i.type === 'skill')
    .map(i => ({ name: (i.system?.skillName || i.name || '').trim(), rating: Number(i.system?.rating) || 0 })),

  /** The best lodge (shaman) or Sorcery library (mage) rating on the sheet, or null — the thesis place (MitS p.48). */
  placeRating(actor) {
    const tradition = String(actor.system.magicTradition ?? '');
    const shaman = /sham/i.test(tradition), mage = /hermet/i.test(tradition);
    const lodge = x => /lodge/i.test(x.name);
    const library = x => /librar/i.test(x.name) && !/conjur|enchant|transponder/i.test(x.name);
    const fits = x => (shaman ? lodge(x) : mage ? library(x) : lodge(x) || library(x));
    const owned = actor.items.filter(i => i.type !== 'spell')
      .map(i => ({ name: i.name, rating: ItemRating.itemRating(i) })).filter(fits);
    return owned.length ? Math.max(...owned.map(x => Number(x.rating) || 0)) : null;
  },

  /** The techniques this character could be taught now, an adept's further centering areas included. */
  techniques(actor) {
    const kind = game.sr3e.SR3EInitiation.kind(actor);
    const known = actor.system.metamagic ?? [];
    const centering = kind === 'adept' && knows(known, 'centering');
    return [...Initiation.available(known, kind),
      ...(centering ? Centering.openAreas(known).map(a => ({ key: `centering:${a.key}`, label: `Centering: ${a.label}`, page: 74 })) : [])];
  },

  /** The window: pick a test, see its dice and TN, roll. */
  async open(actor) {
    const sys = actor.system;
    const grade = sys.initiateGrade ?? 0;
    const failures = sys.signatureFailures ?? 0;
    const techniques = SR3EInitiationTests.techniques(actor);
    const lastLog = (sys.initiationLog ?? []).at(-1);
    // A signature altered AT an initiation is tested against that grade; otherwise the next one.
    const sigGrade = lastLog?.option === 'signature' ? grade : grade + 1;
    const poor = InitiationTests.poorLifestyle(sys.upkeep);
    const standing = game.sr3e.SR3EActor.woundTN(actor) + game.sr3e.SR3EActor.standingTN(actor);
    const karma = game.sr3e.SR3EActor.hasKarmaPool(actor) ? KarmaPool.available(sys) : 0;
    const tradition = String(sys.magicTradition ?? '');
    const shaman = /sham/i.test(tradition), mage = /hermet/i.test(tradition);
    const thesisSkills = SpellDesign.magicalSkills(SR3EInitiationTests.skillList(actor));
    const place = SR3EInitiationTests.placeRating(actor);
    const opt = (v, l) => `<option value="${v}">${esc(l)}</option>`;
    const row = (cls, label, control) => `<label class="it-row ${cls}">${label}</label><span class="it-row ${cls}">${control}</span>`;
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Initiation tests` },
      position: { width: 440 },
      content: `<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;font-size:12px">
        <label>Test</label><select id="it-test">${SR3EInitiationTests.TESTS.map(x => opt(x.key, x.label)).join('')}</select>
        ${row('for-meditation for-prep', 'Grade sought', `<input type="number" id="it-grade" value="${grade + 1}" min="1" style="width:60px"/>`)}
        ${row('for-signature', 'Grade sought', `<input type="number" id="it-siggrade" value="${sigGrade}" min="1" style="width:60px"/>`)}
        ${row('for-meditation', 'Lifestyle', `<label title="+2 TN on a Squatter or Street lifestyle (MitS p.61)"><input type="checkbox" id="it-poor" ${poor ? 'checked' : ''}/> Squatter or Street (+2 TN)</label>
          <label title="No penalty in the wilderness with Wilderness Survival 4+ (MitS p.61)"><input type="checkbox" id="it-wild"/> in the wilderness, Wilderness Survival 4+</label>`)}
        ${row('for-learn', 'Technique', `<select id="it-tech">${techniques.map(t => opt(t.key, `${t.label} (MitS p.${t.page})`)).join('') || opt('', 'Nothing left to learn')}</select>`)}
        ${row('for-learn', 'Teacher', `<select id="it-teacher">${opt('initiate', 'An initiate')}${opt('spirit', 'A free spirit')}${opt('quest', 'An astral quest (MitS p.70)')}</select>`)}
        ${row('for-learn-teacher', '<span id="it-rating-label">Teacher’s grade</span>', `<input type="number" id="it-rating" value="${grade + 1}" min="1" style="width:60px"/>
          <label id="it-group-wrap" title="Magical groups generally teach their members free (MitS p.69)"><input type="checkbox" id="it-group"/> my magical group (free)</label>`)}
        ${row('for-learn-spirit', 'Spirit’s Karma price', `<input type="number" id="it-price" value="0" min="0" style="width:60px"/>`)}
        ${row('for-thesis', 'Skill', `<select id="it-tskill">${thesisSkills.map(k => opt(k.name, `${k.name} ${k.rating}`)).join('') || opt('', 'No Active Magical Skill on the sheet')}</select>`)}
        ${row('for-thesis', 'Lodge / library rating', `<input type="number" id="it-place" value="${place ?? ''}" min="0" style="width:60px" placeholder="none"/>`)}
        ${row('for-thesis', mage ? 'Aid Study dice' : 'Totem dice', `<input type="number" id="it-tbonus" value="0" style="width:60px"/>
          <span style="color:var(--sr-muted)">${mage ? 'an elemental’s Force (SR3 p.187)' : shaman ? 'your totem’s modifier, + or −' : 'Aid Study or totem, if any'}</span>`)}
        <label title="Wounds and other standing modifiers, prefilled; change it for anything else">TN modifier</label><input type="number" id="it-mod" value="${standing}" style="width:60px"/>
        ${karma ? `<label title="1 die costs 1, 2 dice 3, 3 dice 6 (SR3 p.246). Extra dice on each test rolled.">🍀 Karma Pool dice</label><span><input type="number" id="it-karma" value="0" min="0" style="width:60px"/> <span style="color:var(--sr-muted)">${karma} left</span></span>` : ''}
      </div>
      <div id="it-info" style="font-size:12px;margin-top:8px"></div>`,
      buttons: [
        { label: '🎲 Roll', action: 'ok', default: true, callback: (_e, _b, d) => {
          const q = id => d.element.querySelector(id);
          r = { test: q('#it-test').value, grade: int(q('#it-grade').value), sigGrade: int(q('#it-siggrade').value),
                poor: q('#it-poor').checked, wild: q('#it-wild').checked, tech: q('#it-tech').value,
                teacher: q('#it-teacher').value, rating: int(q('#it-rating').value), group: q('#it-group').checked,
                price: int(q('#it-price').value), tskill: q('#it-tskill').value, place: q('#it-place').value,
                tbonus: int(q('#it-tbonus').value), mod: int(q('#it-mod').value), karma: int(q('#it-karma')?.value) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_e, d) => {
        const el = d.element; const q = id => el.querySelector(id);
        const show = (cls, on) => el.querySelectorAll(`.it-row.${cls}`).forEach(x => { x.style.display = on ? '' : 'none'; });
        const refresh = ev => {
          const test = q('#it-test').value, spirit = q('#it-teacher').value === 'spirit', quest = q('#it-teacher').value === 'quest';
          el.querySelectorAll('.it-row').forEach(x => { x.style.display = x.classList.contains(`for-${test}`) ? '' : 'none'; });
          show('for-learn-spirit', test === 'learn' && spirit);
          show('for-learn-teacher', test === 'learn' && !quest);
          q('#it-rating-label').textContent = spirit ? 'Spirit Energy' : 'Teacher’s grade';
          q('#it-group-wrap').style.display = spirit || quest ? 'none' : '';
          if (['it-rating', 'it-tech', 'it-teacher'].includes(ev?.target?.id))
            q('#it-price').value = InitiationTests.spiritKarma(q('#it-rating').value, q('#it-tech').value);
          const mod = int(q('#it-mod').value), g = int(q('#it-grade').value);
          let info = '';
          if (test === 'meditation') {
            const penalty = q('#it-poor').checked && !q('#it-wild').checked;
            info = InitiationTests.MEDITATION.map(m => `${m.label}: ${attr(actor, m.key)} dice vs TN ${InitiationTests.meditationTN(attr(actor, m.vs), { poor: penalty, mod })}`).join('<br>')
              + `<br>Each takes ${InitiationTests.meditationBase(g)} days ÷ successes; all three must succeed.`;
          } else if (test === 'prep') {
            info = `Willpower ${attr(actor, 'willpower')} dice vs TN ${InitiationTests.prepTN(g, mod)}; 10 days ÷ successes before trying the quest again.`;
          } else if (test === 'signature') {
            info = `Magic ${attr(actor, 'magic')} dice vs TN ${Initiation.signatureTN(int(q('#it-siggrade').value), failures) + mod}; 2 or more successes. Only Karma adds dice.`;
          } else if (test === 'thesis') {
            const sk = thesisSkills.find(k => k.name === q('#it-tskill').value) ?? SpellDesign.highestSkill(thesisSkills);
            const pl = q('#it-place').value === '' ? null : int(q('#it-place').value);
            const th = SpellDesign.thesis({ skill: sk?.rating ?? 0, place: pl, magic: attr(actor, 'magic'), totem: int(q('#it-tbonus').value), mod });
            info = `${sk ? `${esc(sk.name)} ${sk.rating}` : 'No skill'}: <strong>${th.dice}</strong> dice vs TN ${th.tn} (2 × Force 6 − Magic ${attr(actor, 'magic')}); base ${th.base} days ÷ successes; no successes and it is abandoned after ${SpellDesign.abandonDays(th.base)} days (MitS p.48, 61).`
              + th.warnings.map(w => `<div style="color:var(--sr-amber)">⚠ ${esc(w)}</div>`).join('');
          } else if (quest) {
            const n = (sys.metamagic ?? []).length;
            const warn = InitiationTests.attemptWarning(sys.metamagicAttempts, q('#it-tech').value, grade);
            info = `Quest Rating <strong>${Initiation.questRating(n)}</strong> (techniques known), target number ${Initiation.questTN(n)}; the quest takes ${Initiation.questDays(n)} day${Initiation.questDays(n) === 1 ? '' : 's'} and is played at the table (MitS pp.70, 92). No dice are rolled here: the card offers the result.`
              + (warn ? `<div style="color:var(--sr-red)">⚠ ${warn} Allowed, you are warned.</div>` : '');
          } else {
            const tech = q('#it-tech').value;
            const warn = InitiationTests.attemptWarning(sys.metamagicAttempts, tech, grade);
            info = `Magic ${attr(actor, 'magic')} dice vs TN ${Math.max(2, Initiation.teachTN(q('#it-rating').value) + mod)}; 14 days ÷ successes.`
              + (spirit ? ' The spirit needs the matching power (MitS p.70).' : ' The teacher must know it and be your grade or higher (MitS p.70).')
              + (warn ? `<div style="color:var(--sr-red)">⚠ ${warn} Allowed, you are warned.</div>` : '');
          }
          q('#it-info').innerHTML = info;
        };
        el.querySelectorAll('select, input').forEach(s => s.addEventListener('change', refresh));
        refresh({ target: q('#it-teacher') });
      },
    });
    if (r) await SR3EInitiationTests.roll(actor, r);
  },

  /** Turn the window's answers into the queue of rolls and start the first. */
  async roll(actor, r) {
    const sys = actor.system;
    const grade = sys.initiateGrade ?? 0;
    let queue = [];
    const ctx = { actorId: actorRef(actor), test: r.test, karma: Math.max(0, r.karma), results: [] };
    if (r.test === 'meditation') {
      const poor = r.poor && !r.wild;
      ctx.grade = r.grade;
      queue = InitiationTests.MEDITATION.map(m => ({
        pool: attr(actor, m.key), tn: InitiationTests.meditationTN(attr(actor, m.vs), { poor, mod: r.mod }), label: `🧘 Meditation — ${m.label}` }));
    } else if (r.test === 'prep') {
      ctx.grade = r.grade;
      queue = [{ pool: attr(actor, 'willpower'), tn: InitiationTests.prepTN(r.grade, r.mod), label: '🌌 Preparing for the astral quest — Willpower' }];
    } else if (r.test === 'signature') {
      ctx.grade = r.sigGrade;
      queue = [{ pool: attr(actor, 'magic'), tn: Initiation.signatureTN(r.sigGrade, sys.signatureFailures ?? 0) + r.mod, label: '✒ Altering the astral signature — Magic Test' }];
    } else if (r.test === 'thesis') {
      const skills = SpellDesign.magicalSkills(SR3EInitiationTests.skillList(actor));
      const sk = skills.find(k => k.name === r.tskill) ?? skills[0];
      if (!sk) { ui.notifications.warn(`${actor.name} has no Active Magical Skill to write a thesis with.`); return; }
      const th = SpellDesign.thesis({ skill: sk.rating, place: r.place === '' || r.place == null ? null : int(r.place), magic: attr(actor, 'magic'), totem: r.tbonus, mod: r.mod });
      th.warnings.forEach(w => ui.notifications.warn(`${actor.name}: ${w}`));
      Object.assign(ctx, { skill: sk.name, skillRating: sk.rating });
      queue = [{ pool: th.dice, tn: th.tn, label: `📜 Thesis — ${sk.name} Design Test` }];
    } else if (r.teacher === 'quest') {
      if (!r.tech) { ui.notifications.warn(`${actor.name} has no technique left to learn.`); return; }
      const warn = InitiationTests.attemptWarning(sys.metamagicAttempts, r.tech, grade);
      if (warn) ui.notifications.warn(`${actor.name}: ${warn}`);
      if (r.tech === 'sacrificing') for (const w of Sacrificing.learnWarnings({ selfInitiate: true })) ui.notifications.warn(`${actor.name}: ${w}`);
      // The quest is played at the table (MitS p.92): nothing is rolled — the card offers the rating, days and the result.
      const n = (sys.metamagic ?? []).length;
      const card = SR3EInitiationTests.card(actor, { actorId: ctx.actorId, test: 'learn', quest: true, tech: r.tech, known: n, results: [] });
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: card });
      return;
    } else {
      if (!r.tech) { ui.notifications.warn(`${actor.name} has no technique left to learn.`); return; }
      const warn = InitiationTests.attemptWarning(sys.metamagicAttempts, r.tech, grade);
      if (warn) ui.notifications.warn(`${actor.name}: ${warn}`);
      // Sacrificing is taught only by a group that knows it, never to a self-initiate (MitS p.133) — said, never refused.
      if (r.tech === 'sacrificing') for (const w of Sacrificing.learnWarnings({ selfInitiate: r.teacher === 'spirit', group: r.group })) ui.notifications.warn(`${actor.name}: ${w}`);
      Object.assign(ctx, { tech: r.tech, spirit: r.teacher === 'spirit', rating: r.rating, group: r.teacher !== 'spirit' && r.group, price: Math.max(0, r.price) });
      queue = [{ pool: attr(actor, 'magic'), tn: Math.max(2, Initiation.teachTN(r.rating) + r.mod), label: `📖 Learning ${SR3EInitiationTests.techLabel(r.tech)} — Magic Test` }];
    }
    ctx.queue = queue;
    await SR3EInitiationTests.next(actor, ctx);
  },

  /** Charge this roll's Karma dice and roll the head of the queue. */
  async next(actor, ctx) {
    const [head, ...rest] = ctx.queue;
    let pool = head.pool;
    let label = `${head.label} (${actor.name}, TN ${head.tn})`;
    if (ctx.karma > 0) {
      if (ctx.karma > KarmaPool.extraDiceCap(head.pool)) ui.notifications.warn(`${actor.name}: more Karma dice than the ${head.pool} base dice allow (SR3 p.246) — rolled anyway.`);
      await actor.spendKarmaPool(KarmaPool.extraDiceCost(ctx.karma), `${ctx.karma} extra dice — ${head.label}`);
      pool += ctx.karma;
      label += ` +${ctx.karma} 🍀`;
    }
    await game.sr3e.SR3EActor.rollThen(actor, pool, head.tn, {
      label, followUp: { kind: 'initiationTest', ctx: { ...ctx, queue: rest, tn: head.tn } },
    });
  },

  /** `rollThen` follow-up: keep the result, roll the next, and post the card after the last. */
  async rolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const successes = res?.successes ?? 0;
    const allOnes = game.sr3e.SR3EActor.isRuleOfOne(res?.ones ?? 0, res?.dice?.length ?? 0);
    const results = [...ctx.results, successes];
    if (ctx.queue.length) return SR3EInitiationTests.next(actor, { ...ctx, results });
    const card = SR3EInitiationTests.card(actor, { ...ctx, results, allOnes });
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: card });
  },

  techLabel(tech) {
    const [key, area = ''] = String(tech ?? '').split(':');
    return game.sr3e.SR3EInitiation.techniqueLabel({ key, area });
  },

  /** The result card for one finished test, with the buttons it offers. */
  card(actor, ctx) {
    const btn = (cls, text, data) =>
      `<button type="button" class="${cls}" data-payload='${JSON.stringify({ actorId: ctx.actorId, ...data }).replace(/'/g, '&#39;')}'>${text}</button>`;
    const days = n => `${n} day${n === 1 ? '' : 's'}`;
    const s = ctx.results[0] ?? 0;
    let title = '', body = '', buttons = '';
    if (ctx.test === 'meditation') {
      const out = InitiationTests.meditation(ctx.grade, ctx.results);
      title = `Meditation ordeal, grade ${ctx.grade}`;
      body = InitiationTests.MEDITATION.map((m, i) => `${m.label}: <strong>${ctx.results[i]}</strong> success${ctx.results[i] === 1 ? '' : 'es'}${out.days[i] ? ` — ${days(out.days[i])}` : ' — failed'}`).join('<br>')
        + `<br>${out.passed ? `<strong>Passed</strong> — ${days(out.total)} of meditation.` : 'Not all three succeeded: <strong>the meditative cycle starts over</strong> (MitS p.61).'}`;
    } else if (ctx.test === 'prep') {
      const d = InitiationTests.prepDays(s);
      title = `Preparing for the astral quest, grade ${ctx.grade}`;
      body = d ? `${s} success${s === 1 ? '' : 'es'}: <strong>${days(d)}</strong> of preparation before trying the quest again (MitS p.60). No penalty for interrupting it.`
               : 'No successes — the book gives no preparation time; the GM decides (MitS p.60).';
    } else if (ctx.test === 'signature') {
      title = `Astral signature, grade ${ctx.grade}`;
      if (Initiation.signatureChanged(s)) body = `${s} successes: <strong>the astral signature is altered</strong> (MitS p.58).`;
      else {
        body = `${s} success${s === 1 ? '' : 'es'}, 2 needed: the old signature stays; +1 TN on later attempts (MitS p.58).<br><span style="color:var(--sr-muted)">Skip the button if the ✦ Initiate window already recorded this failure.</span>`;
        buttons = btn('sr-init-record-btn', 'Record the failed attempt (+1 TN)', { what: 'signature' });
      }
    } else if (ctx.test === 'thesis') {
      const out = SpellDesign.thesisOutcome(s);
      title = `Thesis — ${esc(ctx.skill)} ${ctx.skillRating}`;
      body = out.written
        ? `${s} success${s === 1 ? '' : 'es'}: the thesis (a Rating 6 formula) takes <strong>${days(out.days)}</strong> of work (30 days ÷ successes, MitS p.61). Keep the copy guarded: it is a material link to its author, and if every copy is destroyed the author loses a Magic point.`
        : `No successes: the design does not work and is abandoned after <strong>${days(out.abandonDays)}</strong> (half the 30-day base, MitS p.48). It can be started again.`;
      if (out.written) buttons = btn('sr-init-record-btn', 'Record the thesis', { what: 'thesis', days: out.days, successes: s, skill: ctx.skill });
    } else if (ctx.quest) {
      const label = esc(SR3EInitiationTests.techLabel(ctx.tech));
      const q = Initiation.questDays(ctx.known);
      title = `Learning ${label} by astral quest`;
      body = `Quest Rating <strong>${Initiation.questRating(ctx.known)}</strong> (techniques known), target number <strong>${Initiation.questTN(ctx.known)}</strong>; the quest takes <strong>${days(q)}</strong>. `
        + `A shaman travels to the home metaplane of their totem, a mage to a random hermetic one. `
        + `Play the quest (MitS p.92), then record how it went: the character must succeed in it (MitS p.70).`;
      buttons = btn('sr-init-record-btn', 'Quest succeeded — record the technique', { what: 'learned', tech: ctx.tech, via: 'quest' })
        + btn('sr-init-record-btn', 'Quest failed — record the failure', { what: 'failed', tech: ctx.tech, allOnes: false })
        + btn('sr-init-record-btn', 'Failed with all 1s — can never be learned', { what: 'failed', tech: ctx.tech, allOnes: true });
    } else {
      const label = esc(SR3EInitiationTests.techLabel(ctx.tech));
      const teacher = ctx.spirit ? `a free spirit (Spirit Energy ${ctx.rating})` : `a grade ${ctx.rating} initiate`;
      const d = Initiation.teachDays(s);
      title = `Learning ${label} from ${teacher}`;
      if (d) {
        body = `${s} success${s === 1 ? '' : 'es'}: <strong>learned in ${days(d)}</strong> (MitS p.70).`;
        buttons = btn('sr-init-record-btn', 'Record the technique', { what: 'learned', tech: ctx.tech, via: ctx.spirit ? 'spirit' : 'teacher' });
        if (ctx.spirit) {
          body += `<br>The spirit’s price: <strong>${ctx.price} Karma</strong>.`;
          if (ctx.price) buttons += btn('sr-init-pay-btn', `Pay ${ctx.price} Karma`, { pool: 'karma', amount: ctx.price });
        } else {
          const fee = Initiation.teachFee(ctx.rating, d, { group: ctx.group });
          body += `<br>${fee ? `Teacher’s fee: <strong>${fee.toLocaleString('en-US')}¥</strong> (${ctx.rating} × 1,000¥ × ${days(d)}, MitS p.69).` : 'The group teaches free.'}`;
          if (fee) buttons += btn('sr-init-pay-btn', `Pay ${fee.toLocaleString('en-US')}¥`, { pool: 'nuyen', amount: fee });
        }
      } else {
        body = `No successes: not learned. No retry until a new grade; a third failure${ctx.allOnes ? ' — or this all-1s roll —' : ''} is final (MitS p.69).`;
        buttons = btn('sr-init-record-btn', ctx.allOnes ? 'Record: can never be learned' : 'Record the failure', { what: 'failed', tech: ctx.tech, allOnes: !!ctx.allOnes });
      }
    }
    return `<div class="sr-roll-card">
      <div class="sr-roll-header">✦ ${esc(actor.name)} — ${title}</div>
      <div style="font-size:12px;padding:4px 6px">${body}</div>
      ${buttons ? `<div style="display:flex;gap:4px;flex-wrap:wrap">${buttons}</div>` : ''}
    </div>`;
  },

  /** The card's record button. Returns false when nothing was written. */
  async record(pl) {
    const actor = actorFrom(pl.actorId);
    if (!actor) return false;
    const sys = actor.system;
    const attempts = sys.metamagicAttempts ?? [];
    const known = sys.metamagic ?? [];
    const grade = sys.initiateGrade ?? 0;
    let update = null, note = '';
    if (pl.what === 'signature') {
      update = { 'system.signatureFailures': (sys.signatureFailures ?? 0) + 1 };
      note = 'failed to alter the astral signature';
    } else if (pl.what === 'thesis') {
      update = { 'system.thesis': { written: true, days: Math.max(0, int(pl.days)), successes: Math.max(0, int(pl.successes)), skill: String(pl.skill ?? '') } };
      note = `wrote a thesis in ${Math.max(0, int(pl.days))} days`;
    } else if (pl.what === 'failed') {
      update = { 'system.metamagicAttempts': InitiationTests.recordFailure(attempts, pl.tech, grade, pl.allOnes) };
      note = `failed to learn ${SR3EInitiationTests.techLabel(pl.tech)}`;
    } else if (pl.what === 'learned') {
      const [key, area = ''] = pl.tech.split(':');
      if (known.some(t => t.key === key && (t.area ?? '') === area)) {
        ui.notifications.warn(`${actor.name} already has ${SR3EInitiationTests.techLabel(pl.tech)}.`);
        return false;
      }
      update = { 'system.metamagic': [...known, { key, grade, via: pl.via, area }],
                 'system.metamagicAttempts': InitiationTests.clear(attempts, pl.tech) };
      note = `learned ${SR3EInitiationTests.techLabel(pl.tech)}`;
    }
    if (!update) return false;
    await actor.update(update);
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p>${esc(actor.name)}: ${esc(note)} — recorded.</p>` });
    return true;
  },

  /** The card's pay button: the teacher's nuyen or the spirit's Karma, warned and never refused when short. */
  async pay(pl) {
    const actor = actorFrom(pl.actorId);
    const amount = Math.max(0, int(pl.amount));
    if (!actor || !amount) return false;
    const field = pl.pool === 'karma' ? 'karma' : 'nuyen';
    const unit = field === 'karma' ? ' Karma' : '¥';
    if (actor.system[field] === undefined) { ui.notifications.warn(`${actor.name} carries no ${field === 'karma' ? 'Good Karma' : 'nuyen'} — adjust by hand.`); return false; }
    const have = actor.system[field] ?? 0;
    if (have < amount) ui.notifications.warn(`${actor.name} can't cover ${amount}${unit} — paid anyway, GM's call.`);
    await actor.update({ [`system.${field}`]: have - amount },
      { ledgerReason: 'Metamagic instruction (MitS pp.69-70)', ledgerRevert: { actor: { [`system.${field}`]: have } } });
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<p>${esc(actor.name)} pays ${amount}${unit} for the instruction.</p>` });
    return true;
  },
};

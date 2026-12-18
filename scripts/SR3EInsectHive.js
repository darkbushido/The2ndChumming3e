/**
 * Insect shamans in play · MitS pp.127-135 (TODO 312). The rules are `scripts/data/insect-hive.mjs` and `insect-spirits.mjs`.
 * ⚠ Offer, never apply: the hive tool states the limits and what each Queen/Mother is worth; her fall rolls the free-spirit tests and
 * offers a button per spirit; the host's death, a spirit going free, the Mosquito's blood and the Mantid's meal are each a card the GM
 * reads and a button the GM clicks. Nothing is refused.
 */
import { InsectHive } from './data/insect-hive.mjs';
import { InsectSpirits } from './data/insect-spirits.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const json = o => JSON.stringify(o).replace(/'/g, '&#39;');
const NS = 'The2ndChumming3e';
const card = (actor, header, body) => ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }),
  content: `<div class="sr-roll-card"><div class="sr-roll-header">${header}</div>${body}</div>`, style: CONST.CHAT_MESSAGE_STYLES.ROLL });
const attr = (actor, k) => actor?.system?.attributes?.[k]?.value ?? actor?.system?.attributes?.[k]?.base ?? 0;
const flag = (a, k) => a?.getFlag?.(NS, k) ?? a?.flags?.[NS]?.[k];
const rng = () => (CONFIG.Dice?.randomUniform ?? Math.random)();

export const SR3EInsectHive = {
  /** The insect spirits a shaman summoned (flag `conjurerRef`, or the old `conjurerId`). */
  spiritsOf(shaman) {
    const ref = actorRef(shaman);
    return game.actors.filter(a => flag(a, 'spiritCategory') === 'insect' && [flag(a, 'conjurerRef'), flag(a, 'conjurerId')].some(c => c && (c === ref || c === shaman.id)));
  },

  /** A spirit as the pure rules read it. */
  asRow(a) {
    return { id: a.id, name: a.name, type: flag(a, 'insectType') ?? '', caste: flag(a, 'insectCaste') ?? '', form: flag(a, 'insectForm') ?? 'true',
      force: flag(a, 'force') ?? 0, spiritEnergy: flag(a, 'spiritEnergy') ?? 0, free: !!flag(a, 'free'), totem: flag(a, 'insectTotem') ?? '' };
  },

  /** What the summon dialog needs: the shaman's spirits so far and the Queen/Mother, if she is here. */
  context(shaman) {
    const existing = SR3EInsectHive.spiritsOf(shaman).map(SR3EInsectHive.asRow);
    const q = existing.find(s => s.caste === 'queen' || s.caste === 'mother');
    return { existing, queen: q ? { force: q.force, spiritEnergy: q.spiritEnergy } : null,
      potency: Math.max(0, shaman.system?.insectPotency ?? 0), magic: attr(shaman, 'magic'), willpower: attr(shaman, 'willpower'), charisma: attr(shaman, 'charisma') };
  },

  /** The Magic-tab block: Potency, and the hive tool. Shown to an insect shaman, or to anyone who has an insect spirit. */
  blockHtml(actor) {
    const isInsect = InsectSpirits.isInsectTotem(actor.system?.magicTotem);
    if (!isInsect && !game.user?.isGM) return '';
    if (!isInsect && !SR3EInsectHive.spiritsOf(actor).length) return '';
    const p = actor.system?.insectPotency ?? 0;
    return `<div style="font-size:12px;margin-top:6px;border-top:1px solid var(--sr-border);padding-top:4px">🐛 Insect Potency
      <input type="number" min="0" data-sr-init="insectPotency" value="${p}" style="width:50px" title="Starts at 1D6 ÷ 2, round down; grows by carrying out the totem's tasks (MitS p.127-128)"/>
      <button type="button" data-sr-init="insectPotencyRoll" title="Roll the starting Potency: 1D6 ÷ 2, round down (MitS p.128)">🎲 Starting Potency</button>
      <button type="button" data-sr-init="insectHive" title="The hive or nest: limits, Queens and Mothers, Spirit Energy, a Queen's fall (MitS pp.129-132)">🐛 Hive / nest…</button>
      <button type="button" data-sr-init="insectMosquito" title="A Mosquito drinking blood (MitS p.131)">🦟 Mosquito feeding…</button>
      <button type="button" data-sr-init="insectMantid" title="A female Mantid's merging and investing (MitS p.131)">🦗 Mantid cycle…</button></div>`;
  },

  async rollPotency(actor) {
    const roll = await new Roll('1d6').evaluate();
    const n = InsectHive.startingPotency(roll.total);
    await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `Starting insect Potency: 1D6 ÷ 2 (round down) = ${n} (MitS p.128)` });
    await actor.update({ 'system.insectPotency': n });
  },

  /** The hive tool: counts, limits and each Queen/Mother's Spirit Energy; Save and post states them on a card. */
  async openHive(shaman) {
    const ctx = SR3EInsectHive.context(shaman);
    const colony = InsectSpirits.colony(shaman.system?.magicTotem) ?? 'hive';
    const queens = SR3EInsectHive.spiritsOf(shaman).filter(a => InsectSpirits.isQueenKind(flag(a, 'insectCaste')));
    const before = InsectHive.hiveBeforeQueen(ctx), u = InsectHive.usage(ctx.existing);
    const lines = [];
    if (colony === 'hive') {
      lines.push(`Before a Queen: Potency x 10 = <b>${before.maxSpirits}</b> true-form workers and soldiers (${u.count} now), total Force at most Magic x Potency x 5 = <b>${before.maxForce}</b> (${u.force} now). Flesh-forms do not count (p.129).`);
      for (const q of queens) {
        const r = SR3EInsectHive.asRow(q);
        const caps = InsectHive.hiveCaps({ queenForce: r.force, charisma: ctx.charisma, willpower: ctx.willpower });
        lines.push(`${esc(q.name)}: <b>${InsectHive.queenDailyPoints({ queenForce: r.force, spiritEnergy: r.spiritEnergy, magic: ctx.magic, potency: ctx.potency })}</b> Force points of spirits a day (a soldier costs double); at most <b>${caps.soldiers}</b> true-form soldiers and <b>${caps.workers}</b> workers (p.130). She asks 2 Potency for each point of her Force or Spirit Energy.`);
      }
    } else {
      lines.push(`Without a Mother: (Magic + Willpower) x Potency = <b>${InsectHive.nestWithoutMother(ctx)}</b> spirits (${ctx.existing.filter(s => s.caste === 'male' || s.caste === 'female').length} now) (p.132).`);
      for (const q of queens) {
        const r = SR3EInsectHive.asRow(q), m = InsectHive.motherDaily({ force: r.force, spiritEnergy: r.spiritEnergy }), b = InsectHive.motherBirth({ force: r.force });
        lines.push(`${esc(q.name)}: invests up to <b>${m.totalForce}</b> total Force a day, at most ${m.perSpirit} in one spirit; another Mother takes <b>${b.days}</b> days (nothing else meanwhile) (p.132).`);
      }
    }
    if (InsectSpirits.colony(shaman.system?.magicTotem) === 'solitary' && /mantid/i.test(shaman.system?.magicTotem ?? '')) lines.push(`A Mantid shaman controls one female and <b>${InsectHive.mantidShaman({ magic: ctx.magic }).males}</b> males (p.131).`);
    const rows = queens.map(q => `<div style="display:grid;grid-template-columns:1fr 90px 130px;gap:6px;align-items:center;margin:3px 0">
      <span>${esc(q.name)}</span><label>Spirit Energy <input type="number" min="0" data-se="${q.id}" value="${flag(q, 'spiritEnergy') ?? 0}" style="width:48px"/></label>
      <button type="button" data-fall="${q.id}">☠ She falls…</button></div>`).join('');
    let energies = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${shaman.name} — hive / nest` },
      content: `<div style="font-size:12px;display:grid;gap:6px"><div>Potency <b>${ctx.potency}</b>, Magic ${ctx.magic}. Spirits: ${ctx.existing.length} (${ctx.existing.filter(s => s.form === 'flesh').length} flesh-form).</div>
        ${lines.map(l => `<div>${l}</div>`).join('')}${rows || '<div style="color:var(--sr-dim)">No Queen or Mother yet.</div>'}
        <div style="color:var(--sr-muted)">Limits are stated, never enforced: the GM's call.</div></div>`,
      render: (_e, dialog) => dialog.element.querySelectorAll('[data-fall]').forEach(b => b.addEventListener('click', ev => {
        ev.preventDefault();
        const q = actorFrom(b.dataset.fall);
        if (q) SR3EInsectHive.queenFalls(q, shaman);
      })),
      buttons: [
        { label: 'Save Spirit Energy', action: 'save', default: true, callback: (_e, _b, d) => {
          energies = [...d.element.querySelectorAll('input[data-se]')].map(el => [el.dataset.se, Math.max(0, parseInt(el.value) || 0)]);
        } },
        { label: 'Close', action: 'close' },
      ],
    });
    if (!energies) return;
    for (const [id, n] of energies) await actorFrom(id)?.setFlag(NS, 'spiritEnergy', n);
    await card(shaman, '🐛 Hive / nest', lines.map(l => `<div class="sr-roll-meta">${l}</div>`).join('') || '<div class="sr-roll-meta">No limits to state.</div>');
  },

  /**
   * A Queen or Mother is destroyed: the shaman is mundane for good with Mental Flaws worth her Spirit Energy (p.130); every
   * spirit of the hive is destroyed unless a Force Test (p.132) frees it. The tests are rolled; the outcome is a button per spirit.
   */
  async queenFalls(queen, shaman = null) {
    const r = SR3EInsectHive.asRow(queen);
    shaman ??= actorFrom(flag(queen, 'conjurerRef') ?? flag(queen, 'conjurerId'));
    const lost = InsectHive.queenLost({ spiritEnergy: r.spiritEnergy });
    const hive = (shaman ? SR3EInsectHive.spiritsOf(shaman) : []).filter(a => a.id !== queen.id && flag(a, 'insectTotem') === r.totem);
    const rows = hive.map(a => {
      const s = SR3EInsectHive.asRow(a);
      const merge = flag(a, 'transformation') === 'good-merge';
      const t = InsectHive.freeTest({ spiritForce: s.force, queenForce: r.force, queenEnergy: r.spiritEnergy, goodMerge: merge });
      const hits = InsectSpirits.rollSuccesses(t.dice, t.tn, rng);
      return `<div style="margin:2px 0">${esc(a.name)}${merge ? ' (good merge)' : ''}: ${t.dice} dice vs TN ${t.tn} — <b>${hits}</b> ${hits
        ? `→ goes free <button type="button" class="sr-insect-btn" data-payload='${json({ kind: 'free', spiritRef: actorRef(a) })}'>Make it a free spirit</button>`
        : '→ destroyed with her'}</div>`;
    }).join('');
    await card(queen, `☠ ${esc(queen.name)} falls`, `<div class="sr-roll-meta">${shaman ? `<b>${esc(shaman.name)}</b> is mundane for good` : 'Her shaman is mundane for good'} and takes Mental Flaws worth <b>${lost.mentalFlawPoints}</b> point${lost.mentalFlawPoints === 1 ? '' : 's'} — her Spirit Energy (MitS p.130). The GM applies both.</div>
      ${shaman && lost.mentalFlawPoints ? game.sr3e.SR3EEdgesFlaws.gainButton({ actorId: actorRef(shaman), reason: 'queenLost', points: lost.mentalFlawPoints }, '⚖ Pick the Mental Flaws (GM)') : ''}
      <div class="sr-roll-meta">Every spirit of her hive is destroyed unless it goes free: a Force Test at ${r.spiritEnergy || r.force ? `twice her Force + Spirit Energy (${2 * r.force + r.spiritEnergy}); a good merge at ${r.force + r.spiritEnergy}` : 'her rating'} (p.132). Nothing was deleted — the GM clears them.</div>${rows || '<div class="sr-roll-meta">No other spirits of this hive found.</div>'}`);
  },

  /** A chat button: the GM acts on a card. */
  async press(p) {
    if (!game.user?.isGM) { ui.notifications.warn('The GM decides this.'); return; }
    if (p.kind === 'hostDies') {
      const host = actorFrom(p.hostRef);
      if (!host) { ui.notifications.warn('The host is gone.'); return; }
      await host.toggleStatusEffect?.('dead', { active: true, overlay: true });
      ui.notifications.info(`${host.name} is marked dead.`);
    } else if (p.kind === 'free') {
      const spirit = actorFrom(p.spiritRef);
      if (!spirit) return;
      const roll = await new Roll('1d3').evaluate();
      const g = InsectHive.freeGains(roll.total);
      await spirit.setFlag(NS, 'free', true);
      await spirit.setFlag(NS, 'spiritEnergy', g.spiritEnergy);
      await spirit.setFlag(NS, 'freePowers', g.powers);
      await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: spirit }), flavor: `${spirit.name} goes free: ${g.powers} free spirit power${g.powers === 1 ? '' : 's'} (1D3) and ${g.spiritEnergy} Spirit Energy. It keeps its other abilities, owes no one, and cannot summon insect spirits (MitS p.132). It may feed on spirits: 1 Karma per 4 Force drained.` });
    }
  },

  /** The Mosquito drinks: Force against the target's unaugmented Body, a box a net success (p.131). Posted, never applied. */
  async openMosquito() {
    const spirits = game.actors.filter(a => flag(a, 'insectType') === 'mosquito' && game.sr3e.isLiveActor(a));
    const targets = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a) && flag(a, 'insectType') !== 'mosquito'));
    if (!spirits.length || !targets.length) { ui.notifications.warn('A Mosquito spirit and a target are needed.'); return; }
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Mosquito feeding' },
      content: `<div style="display:grid;gap:6px;font-size:12px"><label>Mosquito <select id="mq-s">${spirits.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label>
        <label>Victim <select id="mq-t">${targets.map(a => `<option value="${actorRef(a)}">${esc(a.name)}</option>`).join('')}</select></label>
        <div style="color:var(--sr-muted)">After a successful attack that pierced the victim, on its next action (MitS p.131).</div></div>`,
      buttons: [{ label: 'Drink', action: 'ok', default: true, callback: (_e, _b, d) => { r = { s: d.element.querySelector('#mq-s').value, t: d.element.querySelector('#mq-t').value }; } }, { label: 'Cancel', action: 'cancel' }],
    });
    if (!r) return;
    const m = actorFrom(r.s), v = actorFrom(r.t);
    const test = InsectHive.mosquitoSuck({ force: flag(m, 'force') ?? attr(m, 'magic'), body: v.system?.attributes?.body?.base ?? attr(v, 'body') });
    const hits = InsectSpirits.rollSuccesses(test.dice, test.tn, rng), res = InsectSpirits.rollSuccesses(test.targetDice, test.targetTN, rng);
    const boxes = InsectHive.mosquitoBoxes(hits, res);
    await card(m, `🦟 ${esc(m.name)} drinks from ${esc(v.name)}`, `<div class="sr-roll-meta">Force ${test.dice} vs TN ${test.tn}: <b>${hits}</b> · unaugmented Body ${test.targetDice} vs TN ${test.targetTN}: <b>${res}</b> → <b>${boxes}</b> box${boxes === 1 ? '' : 'es'} of damage.</div>
      <div class="sr-roll-meta">It keeps sucking until the victim dies and can do nothing else; the victim breaks free by winning an Opposed Strength Test against it (MitS p.131). The GM marks the boxes.</div>`);
  },

  /** A female Mantid merges with and eats males, then invests new spirits (p.131). Stated; the GM rules the rest. */
  async openMantid() {
    let r = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Mantid cycle' },
      content: `<div style="display:grid;gap:6px;font-size:12px">
        <label>Female Force <input id="mt-f" type="number" min="1" value="5" style="width:60px"/></label>
        <label>Her Spirit Energy <input id="mt-e" type="number" min="0" value="0" style="width:60px"/></label>
        <label>Male Forces, in the order she eats them <input id="mt-m" value="3, 3" style="width:140px"/></label>
        <div style="color:var(--sr-muted)">She can make new Mantids every 2D6 weeks, and must consume at least one male to do it (MitS p.131).</div></div>`,
      buttons: [{ label: 'Work it out', action: 'ok', default: true, callback: (_e, _b, d) => { const q = s => d.element.querySelector(s).value;
        r = { force: parseInt(q('#mt-f')) || 1, e: parseInt(q('#mt-e')) || 0, males: q('#mt-m').split(/[,\s]+/).map(x => parseInt(x)).filter(x => x > 0) }; } }, { label: 'Cancel', action: 'cancel' }],
    });
    if (!r) return;
    const roll = await new Roll('2d6').evaluate();
    const c = InsectHive.mantidConsume({ force: r.force, spiritEnergy: r.e, males: r.males });
    await roll.toMessage({ flavor: `Mantid interval: 2D6 = ${InsectHive.mantidIntervalWeeks(...roll.dice[0].results.map(x => x.result))} weeks until she can make more (MitS p.131)` });
    await card(null, '🦗 Mantid cycle', `<div class="sr-roll-meta">She can take <b>${c.capacity}</b> Force (Force + Spirit Energy); she consumes <b>${c.consumed}</b> over <b>${c.hours}</b> hours (each merging takes the male's Force in hours). Males left: ${r.males.map((m, i) => `${m} → ${c.left[i]}`).join(', ') || 'none'} — a half-eaten male is her first meal next time.</div>
      <div class="sr-roll-meta">She may now invest new spirits of <b>${c.invest}</b> total Force (twice what she ate): a male costs her 1 point per Force and is always a true-form; a female costs 2 and is always a flesh-form in a host of her own sex; each takes 1 hour per point of Force. While a shaman controls her she makes no females unless he allows it (p.131). She may eat other insect spirits in place of males.</div>`);
  },
};

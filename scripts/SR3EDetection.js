/**
 * Detection spells, the Foundry side · SR3 pp.182, 191-192 — TODO 230. The rules are `data/detection-spells.mjs`.
 *
 * "The gamemaster, not the player, rolls the dice. The gamemaster rolls secretly" (p.182): `gmCast` runs on the
 * active GM's client (query `sr3e.spell.detect`). The GM picks what is in range there — a list on the player's
 * screen would name hidden tokens — the dice and every unwilling target's Willpower are rolled to the end, and
 * only the GM is told. 📣 Reveal posts the words, never a die or a count. Nothing here is applied to anyone.
 */
import { DetectionSpells } from './data/detection-spells.mjs';
import { SpellTarget, DETECTION_ROWS } from './data/spell-target.mjs';
import { WillingTarget } from './data/willing-target.mjs';
import { actorRef, actorFrom, tokenRows, ActorRef } from './data/actor-ref.mjs';

const CHECK = 'width:13px;height:13px;margin:0;appearance:auto;-webkit-appearance:checkbox';
const esc = s => foundry.utils.escapeHTML(String(s ?? ''));

export class SR3EDetection {

  /** The token the sense starts from — the subject's, on the viewed scene. */
  static subjectToken(subject) {
    return subject?.token?.object ?? subject?.getActiveTokens?.()[0] ?? null;
  }

  /**
   * Every live token that could be detected from `subject`, with its distance. `all` = the GM's list; otherwise
   * only what this client can see.
   */
  static candidates(subject, { all = false } = {}) {
    const scene = game.scenes?.viewed ?? game.scenes?.active ?? null;
    const from = SR3EDetection.subjectToken(subject);
    const rows = tokenRows(scene?.tokens?.contents ?? [], a => game.sr3e.isLiveActor(a));
    const out = rows.map(r => {
      const tk = r.actor.token?.object ?? r.actor.getActiveTokens?.()[0] ?? null;
      return { ref: r.ref, actor: r.actor, name: r.name, token: tk,
        distance: from && tk ? game.sr3e.SR3EItem._measureDistance(from, tk) : null };
    }).filter(r => !ActorRef.same(r.actor, subject)
      && (all || (!r.token?.document?.hidden && r.token?.visible !== false)));
    if (rows.length) return out;
    // Theatre of the mind: no tokens, so nothing can be measured.
    return game.sr3e.sceneFirst(game.actors.contents.filter(a => game.sr3e.isLiveActor(a) && !ActorRef.same(a, subject)))
      .map(a => ({ ref: a.id, actor: a, name: a.name, token: null, distance: null }));
  }

  static _distanceNote(r, metres) {
    if (r.distance === null) return '';
    const d = `${Math.round(r.distance)} m`;
    return r.inRange === false
      ? `<span style="font-size:10px;color:var(--sr-amber)">${d} — ⚠ beyond ${metres} m</span>`
      : `<span style="font-size:10px;color:var(--sr-muted)">${d}</span>`;
  }

  /** The caster's own picker (the roll is not secret). Resolves to actors (possibly none), or null on cancel. */
  static async promptTargets(caster, subject, { spellName, metres, area }) {
    const rows = DetectionSpells.targetRows(SR3EDetection.candidates(subject), metres, area);
    const list = rows.map(r => `<label class="sr-target-row" style="display:flex;gap:6px;align-items:center">
      <input type="checkbox" name="detected" value="${esc(r.ref)}" ${r.ticked ? 'checked' : ''} style="${CHECK}"/>
      <span>${esc(r.name)} ${SR3EDetection._distanceNote(r, metres)}</span></label>`).join('');
    let picked = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${caster.name} — ${spellName}: what is detected?` },
      content: `<p style="font-size:12px;margin:0 0 6px">The sense of <strong>${esc(subject.name)}</strong> reaches
        <strong>${metres} m</strong> (Force × Magic, p.191). Tick each target to compare the test against; none is fine.</p>
        <div class="sr-target-list">${list}</div>`,
      buttons: [
        { label: 'Next', action: 'confirm', default: true, callback: (_e, _b, dialog) => {
          picked = [...dialog.element.querySelectorAll('input[name="detected"]:checked')].map(i => i.value);
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return picked === null ? null : picked.map(ref => actorFrom(ref)).filter(Boolean);
  }

  /** The GM's window for a secret cast. Resolves to `{ picks, adjust }` or null on cancel. */
  static async _promptGM(caster, subject, spell, { force, metres }) {
    const area = DetectionSpells.isArea(spell.range);
    const rows = DetectionSpells.targetRows(SR3EDetection.candidates(subject, { all: true }), metres, area);
    const friendly = globalThis.CONST?.TOKEN_DISPOSITIONS?.FRIENDLY ?? 1;
    const Q = game.sr3e.SR3EQuery;
    const list = rows.map((r, i) => {
      const willing = WillingTarget.defaultWilling({
        isSelf: false, sameOwner: false,
        bothPlayerOwned: !!(Q.isPlayerCharacter(caster) && Q.isPlayerCharacter(r.actor)),
        friendlyToken: r.token?.document?.disposition === friendly,
      }, 'Detection');
      const hidden = !!r.token?.document?.hidden;
      const rowOpts = DETECTION_ROWS.map(o =>
        `<option value="${o.key}" ${o.key === (hidden ? 'out' : 'sight') ? 'selected' : ''}>${o.say} — ${o.tn}</option>`).join('');
      return `<div style="display:flex;gap:6px;align-items:center;margin:3px 0">
        <input type="checkbox" name="detected" data-i="${i}" ${r.ticked ? 'checked' : ''} style="${CHECK}"/>
        <span style="flex:1">${esc(r.name)}${hidden ? ' <span style="font-size:10px">(hidden)</span>' : ''} ${SR3EDetection._distanceNote(r, metres)}</span>
        <select name="row" data-i="${i}" style="width:150px">${rowOpts}</select>
        <label style="font-size:11px"><input type="checkbox" name="barrier" data-i="${i}" style="${CHECK}"/> barrier</label>
        <label style="font-size:11px"><input type="checkbox" name="willing" data-i="${i}" ${willing ? 'checked' : ''} style="${CHECK}"/> willing</label>
      </div>`;
    }).join('');
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Secret: ${caster.name} casts ${spell.name}` },
      position: { width: 620 },
      content: `<p style="font-size:12px;margin:0 0 6px"><strong>${esc(subject.name)}</strong> gets the sense, to
        <strong>${metres} m</strong> (p.191${spell.extended ? ', Extended Sense MitS p.140' : ''}). Target <strong>${esc(spell.target)}</strong>, Force ${force}. Tick what is
        compared against the test; "barrier" adds + Force, "willing" makes no Spell Resistance Test.</p>
        <div style="max-height:340px;overflow-y:auto">${list}</div>
        <div style="margin-top:6px">GM adjustment to the TN: <input type="number" name="adjust" value="0" style="width:60px"/></div>`,
      buttons: [
        { label: 'Roll secretly', action: 'confirm', default: true, callback: (_e, _b, dialog) => {
          const el = dialog.element, at = (n, i) => el.querySelector(`[name="${n}"][data-i="${i}"]`);
          out = {
            adjust: Math.trunc(Number(el.querySelector('[name="adjust"]')?.value) || 0),
            picks: rows.map((r, i) => at('detected', i)?.checked
              ? { actor: r.actor, name: r.name, row: at('row', i).value, barrier: at('barrier', i).checked, willing: at('willing', i).checked }
              : null).filter(Boolean),
          };
        } },
        { label: 'Cancel the cast', action: 'cancel' },
      ],
    });
    return out;
  }

  /** Roll `pool` dice vs `tn` to the end — nobody else is there to click 💥. */
  static _rollOut(actor, pool, tn) {
    const A = game.sr3e.SR3EActor;
    let dice = actor._rollWave(pool, tn, true);
    for (;;) {
      const idx = dice.filter(d => d.needsExplosion).map(d => d.index);
      if (!idx.length) return dice;
      dice = A._nextWave(actor, dice, tn, idx);
    }
  }

  /**
   * The secret cast, on the active GM's client. Spends the Spell Pool here, only once the GM has confirmed.
   * Returns `{ glitch, spent }` to the caster (the Drain needs the glitch), or `{ cancelled: true }`.
   */
  static async gmCast({ casterUuid, subjectRef, spell, force, sorceryDice, magicDice = 0 }) {
    const A = game.sr3e.SR3EActor;
    const caster = game.sr3e.SR3EQuery.resolve(casterUuid);
    const subject = actorFrom(subjectRef);
    if (!caster || !subject) return { cancelled: true };
    const metres = DetectionSpells.range(force, A.magicAttribute(caster.system.attributes), !!spell.extended);
    const res = await SR3EDetection._promptGM(caster, subject, spell, { force, metres });
    if (!res) return { cancelled: true };

    const spent = magicDice > 0 ? await caster.spendSpellPool(magicDice) : 0;
    const pool = Math.max(1, sorceryDice + spent);
    const shift = A.spellTNShift(caster);
    const tnFor = (target, inputs) => SpellTarget.resolve({
      token: spell.target, spellName: spell.name, spellType: spell.type, force, target, inputs }).tn;
    const picks = res.picks.map(p => ({ ...p, tn: Math.max(2, shift + tnFor(
      { type: p.actor.type, attributes: p.actor.system?.attributes },
      { row: p.row, barrier: p.barrier, adjust: res.adjust })) }));
    const ownTN = Math.max(2, shift + tnFor({}, { row: 'out', adjust: res.adjust }));
    const rollTN = DetectionSpells.rollTN(picks.map(p => p.tn), ownTN);
    const dice = SR3EDetection._rollOut(caster, pool, rollTN);
    const ones = dice.filter(d => d.isOne).length;
    const glitch = A.isRuleOfOne(ones, pool);

    const reveal = (targetName, successes) => JSON.stringify({
      subjectName: subject.name, spellName: spell.name, targetName,
      text: DetectionSpells.revealText({ successes, glitch }),
    }).replace(/'/g, '&#39;');
    const line = (head, detail, targetName, successes) => `
      <div class="sr-staging-result"><strong>${esc(head)}</strong> — ${detail}<br>
        <span style="font-size:11px">${glitch ? '⚠ <strong>All ones: you lie</strong> (p.182).' : DetectionSpells.resultText(successes)}</span></div>
      <div class="sr-soak-action"><button class="sr-detect-reveal-btn" data-payload='${reveal(targetName, successes)}'>📣 Reveal…</button></div>`;

    const lines = picks.map(p => {
      const hits = A.hitsAgainst(dice, p.tn);
      if (p.willing || WillingTarget.isNonLiving(p.actor.type)) {
        return line(p.name, `${hits} success${hits === 1 ? '' : 'es'} vs TN ${p.tn}, not resisted`, p.name, hits);
      }
      const rTN = Math.max(2, force + A.standingTN(p.actor));   // sustaining applies to resisting (p.178)
      const wil = Math.max(1, p.actor.system.attributes?.willpower?.value ?? p.actor.system.attributes?.willpower?.base ?? 1);
      const resisted = SR3EDetection._rollOut(p.actor, wil, rTN).filter(d => d.success).length;
      const net = DetectionSpells.net(hits, resisted);
      return line(p.name, `${hits} vs TN ${p.tn}, resists ${resisted} (Willpower ${wil} vs ${rTN}) → <strong>net ${net}</strong>`, p.name, net);
    });
    if (!picks.length) {
      const hits = A.hitsAgainst(dice, rollTN);
      lines.push(line(subject.name, `${hits} success${hits === 1 ? '' : 'es'} vs TN ${rollTN}`, '', hits));
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: caster }),
      whisper: game.users.filter(u => u.isGM).map(u => u.id),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🤫 ${esc(caster.name)} — ${esc(spell.name)} [F${force}] → ${esc(subject.name)}</div>
        <div class="sr-roll-meta">${pool} dice vs TN ${rollTN} · range ${metres} m · secret (p.182)</div>
        <div class="sr-roll-meta" style="font-size:11px">${dice.map(d => d.total).join(' · ')}</div>
        ${lines.join('')}
        <div class="sr-roll-meta" style="font-size:11px">While it is sustained, newcomers in range are compared against these same dice (p.191).</div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
    return { glitch, spent };
  }

  /** The caster's public card for a secret cast: no dice, no targets — only what the caster still has to do. */
  static async postCasterCard(caster, sc, { glitch }) {
    const drain = JSON.stringify({
      actorId: actorRef(caster), drainStr: sc.drainStr, force: sc.drainForce ?? sc.force,
      sorceryRating: sc.sorceryRating, drainIsPhysical: sc.drainIsPhysical, spellName: sc.spellName,
      spellPoolForDrain: sc.spellPoolForDrain ?? 0, sustainTN: sc.sustainTN ?? 0, castGlitch: !!glitch,
    }).replace(/'/g, '&#39;');
    const sustain = game.sr3e.SR3EActor.sustainOffer(sc);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: caster }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🔮 ${esc(sc.spellName)} [F${sc.force}] → ${esc(sc.subjectName)}</div>
        <div class="sr-roll-meta">The GM rolls the Sorcery Test in secret and says what is learned (p.182).
          The sense reaches <strong>${sc.senseRange} m</strong>.</div>
        ${sc.senseNote ? `<div class="sr-roll-meta" style="font-size:11px;color:var(--sr-amber)">${esc(sc.senseNote)}</div>` : ''}
        <div class="sr-soak-action"><button class="sr-drain-btn" data-payload='${drain}'>⚡ ${esc(caster.name)}: Resist Drain</button></div>
        ${sustain}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /** 📣 — the GM edits the line (or writes the lie) and posts it. Resolves true when something was posted. */
  static async promptReveal({ subjectName, spellName, targetName, text }) {
    let words = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `Reveal — ${spellName}` },
      content: `<p style="font-size:12px;margin:0 0 6px">What <strong>${esc(subjectName)}</strong> learns${targetName ? ` about <strong>${esc(targetName)}</strong>` : ''}.
        The table sees only these words.</p>
        <textarea name="words" rows="4" style="width:100%" placeholder="Say what is learned">${esc(text)}</textarea>`,
      buttons: [
        { label: 'Post', action: 'confirm', default: true,
          callback: (_e, _b, dialog) => { words = dialog.element.querySelector('[name="words"]')?.value.trim() ?? ''; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!words) return false;
    await ChatMessage.create({
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔮 ${esc(spellName)} — ${esc(subjectName)}</div>
        <div class="sr-staging-result">${esc(words)}</div></div>`,
    });
    return true;
  }
}

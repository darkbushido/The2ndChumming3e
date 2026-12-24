import { VisibleThreat } from './data/visible-threat.mjs';
import { Concealment } from './data/concealment.mjs';
import { actorRef, actorFrom } from './data/actor-ref.mjs';
import { Perception } from './data/perception.mjs';
import { SR3EPerception } from './SR3EPerception.js';

/**
 * 👁 How visibly armed — the header badge and the "scan for threats" Perception Test · TODO 321 (provisional).
 *
 * The badge shows a character's most visible carried weapon (lowest Concealability; a drawn weapon is plain
 * sight). The scan is ONE Perception roll by the observer, read against each scene token's own number
 * (`VisibleThreat.scan`); a red ring goes on the tokens that read as armed. Rules: `scripts/data/visible-threat.mjs`.
 *
 * ⚠ Information, never an outcome. The rings are local to the observer's owners and the GM (the card is whispered
 * to them; each client that may read it draws its own), cleared by the card's button, the next scan or a scene change. A token
 * with no ring is NOT confirmed unarmed — nothing was noticed.
 */

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const FLAG = 'visibleThreatScan';

export class SR3EVisibleThreat {
  static _gfx = null;

  /** The most visible carried weapon of an actor, or null. */
  static topFor(actor) {
    if (!actor) return null;
    const worn = game.sr3e.SR3EActor.wornArmorItems(actor).map(i => i.id);
    return VisibleThreat.mostVisible(Concealment.rows([...actor.items], { wornIds: worn }));
  }

  /** The sheet header's badge (empty for someone who may not see it: owner or GM only). */
  static badgeHtml(actor) {
    if (!actor?.isOwner && !game.user.isGM) return '';
    const b = VisibleThreat.badge(SR3EVisibleThreat.topFor(actor));
    return `<span class="sr3e-threat-badge sr3e-threat-${b.tone}"
        title="The most visible weapon carried — the lowest Concealability is the easiest to notice (SR3 p.45, p.231); a drawn weapon is plain sight. Armour and implants are not counted.">
        ${b.icon} ${esc(b.text)}</span>
      <button type="button" class="sr3e-threat-scan" data-action="scanThreats"
        title="Roll a Perception Test and mark the tokens on this scene that read as armed (SR3 p.231-232). Information only.">👁 Scan</button>`;
  }

  /** Candidate tokens: the scene's character/NPC tokens other than the observer's, hidden ones only for the GM. */
  static candidates(observer) {
    return (canvas.tokens?.placeables ?? []).filter(t => {
      const a = t.actor;
      if (!a || a === observer || !(a.type === 'character' || a.type === 'npc')) return false;
      if (!game.sr3e.isLiveActor(a)) return false;
      return game.user.isGM || !t.document.hidden;
    });
  }

  static async scan(observer) {
    if (!observer) return;
    if (!canvas.scene) { ui.notifications.warn('There is no active scene to scan.'); return; }
    const targets = SR3EVisibleThreat.candidates(observer).map(t => ({ id: t.id, name: t.name, top: SR3EVisibleThreat.topFor(t.actor) }));
    if (!targets.length) { ui.notifications.warn('No other character or NPC tokens on this scene.'); return; }
    const st = SR3EPerception.start(observer);
    const dice0 = Perception.dicePool({ intelligence: st.intelligence, situational: st.situational, extra: 0 });
    const FIELD = 'display:flex;flex-direction:column;gap:3px;color:var(--sr-muted);font-size:12px;';
    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `👁 Scan for threats — ${observer.name}` },
      position: { width: 440 },
      content: `
        <p style="font-size:12px;margin:0 0 6px">One Perception Test (Intelligence dice), read against each token's own number —
          its most visible weapon's Concealability (SR3 p.45, p.231). A drawn weapon is noticed without a roll.
          Ringed tokens read as armed; no ring does <em>not</em> mean unarmed.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px">
          <label style="${FIELD}">Dice <input id="vt-dice" type="number" min="1" max="30" value="${dice0}"/></label>
          <label style="${FIELD}" title="Perception Test Modifiers Table, SR3 p.232 — added to every target's number">Modifiers to every TN
            <input id="vt-mod" type="number" step="1" value="0"/></label>
        </div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">${targets.length} token${targets.length === 1 ? '' : 's'} on the scene.</div>`,
      buttons: [
        { label: '🎲 Roll', action: 'roll', default: true, callback: (_e, _b, d) => {
          choice = { dice: parseInt(d.element.querySelector('#vt-dice').value) || 1, extra: parseInt(d.element.querySelector('#vt-mod').value) || 0 };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return;
    const tn = VisibleThreat.rollTn(targets, choice.extra);
    await observer.rollPool(choice.dice, tn, `👁 ${observer.name} scans for threats`, {
      followUp: { kind: 'visibleThreat', ctx: {
        observerId: actorRef(observer), observerName: observer.name, sceneId: canvas.scene.id, extra: choice.extra,
        targets: targets.map(t => ({ id: t.id, name: t.name, top: t.top })),
      } },
    });
  }

  /** FOLLOW_UPS.visibleThreat — the roll is final: read it against every target and post the whispered card. */
  static async rolled(ctx, res) {
    const totals = (res?.dice ?? []).map(d => d.total ?? (d.success ? 99 : 0));
    const out = VisibleThreat.scan(ctx.targets, totals, ctx.extra ?? 0);
    const seen = out.filter(o => o.noticed);
    const nameOf = id => ctx.targets.find(t => t.id === id)?.name ?? '?';
    const observer = actorFrom(ctx.observerId);
    const owners = game.users.filter(u => u.isGM || observer?.testUserPermission?.(u, 'OWNER')).map(u => u.id);
    await ChatMessage.create({
      whisper: owners, speaker: { alias: ctx.observerName },
      flags: { The2ndChumming3e: { [FLAG]: { sceneId: ctx.sceneId, tokenIds: seen.map(o => o.id) } } },
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">👁 ${esc(ctx.observerName)} scans for threats</div>
        ${seen.length ? seen.map(o => `<div class="sr-staging-result"><strong>${esc(nameOf(o.id))}</strong> — ${o.tn == null
          ? `${esc(o.name)} is in plain sight` : `${o.successes} success${o.successes === 1 ? '' : 'es'} against TN ${o.tn}: ${esc(o.name)}`}</div>`).join('')
          : `<div class="sr-staging-result">Nothing stood out.</div>`}
        <div class="sr-roll-meta" style="font-size:10px;margin-top:4px">Ringed tokens read as armed. No ring does not mean unarmed.
          (SR3 p.45, p.231-232.) Seen only by ${esc(ctx.observerName)}'s players and the GM.</div>
        <button type="button" class="sr-threat-clear-btn">Clear rings</button>
      </div>`,
    });
  }

  /** Draw (replacing any earlier) the rings for a scan card on THIS client. */
  static draw(scan) {
    SR3EVisibleThreat.clear();
    if (!scan || scan.sceneId !== canvas.scene?.id || !canvas.interface) return;
    const g = SR3EVisibleThreat._gfx = new PIXI.Graphics();
    canvas.interface.addChild(g);
    for (const id of scan.tokenIds ?? []) {
      const t = canvas.tokens.get(id);
      if (!t) continue;
      const r = Math.max(t.w, t.h) / 2 + 6;
      g.lineStyle(4, 0xd23c3c, 0.9).drawCircle(t.center.x, t.center.y, r);
    }
  }

  static clear() {
    const g = SR3EVisibleThreat._gfx;
    if (g && !g.destroyed) g.destroy();
    SR3EVisibleThreat._gfx = null;
  }
}

export const THREAT_FLAG = FLAG;

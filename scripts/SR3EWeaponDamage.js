import { WeaponDamage } from './data/weapon-damage.mjs';
import { ModRemoval } from './data/mod-removal.mjs';
import { actorFrom, actorRef } from './data/actor-ref.mjs';

/**
 * 🔫 Weapon Damage — a called shot at a weapon, a blast, a drop (TODO 367). Rules, and what the books do not say, are in
 * `scripts/data/weapon-damage.mjs`.
 *
 * ⚠ **Offered, never applied.** An attack card, a blast card and the GM's tool open this dialog; the GM reads the Barrier
 * Effect Table's answer and clicks Record. Recording writes two flags on the weapon (`weaponDamage`, and `needsRepair` once it
 * is out of action) and posts a card. Nothing is deducted and no wound is touched — a called shot at a weapon is the
 * GM's call to begin with (SR3 p.114).
 */

const esc = s => foundry.utils.escapeHTML(String(s ?? ''));
const TYPES = ['firearm', 'melee', 'projectile', 'thrown'];
const NS = 'The2ndChumming3e';

export class SR3EWeaponDamage {

  /** Weapons an actor carries, by name. */
  static weaponsOf(actor) {
    return (actor?.items?.contents ?? []).filter(i => TYPES.includes(i.type) && !i.getFlag?.(NS, 'stored'))
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }

  /**
   * Open the dialog. `targets` is `[{ actorId (ref), name, power }]` when a card names who was hit (a blast's caught
   * characters, a called shot's target); without it every live actor is listed.
   * @returns {Promise<boolean>} true when something was recorded
   */
  static async open({ cause = 'calledShot', power = 0, targets = null, weaponItemId = null } = {}) {
    if (!game.user.isGM) { ui.notifications.warn('Only the GM records damage to a weapon.'); return false; }
    const list = targets?.length
      ? targets.map(t => ({ ref: t.actorId, name: t.name, power: t.power }))
      : game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)))
        .map(a => ({ ref: actorRef(a), name: a.name, power }));
    if (!list.length) { ui.notifications.warn('No one to hurt a weapon of.'); return false; }

    const actorOpts = list.map((t, i) => `<option value="${i}">${esc(t.name)}${t.power ? ` (Power ${t.power})` : ''}</option>`).join('');
    const causeOpts = Object.entries(WeaponDamage.CAUSES)
      .map(([k, c]) => `<option value="${k}" ${k === cause ? 'selected' : ''}>${esc(c.label)} · ${esc(c.page)}</option>`).join('');
    let chosen = null;

    const wire = (_app, html) => {
      const el = html?.querySelector ? html : (html?.[0] ?? null);
      if (!el) return;
      const q = s => el.querySelector(s);
      const state = () => {
        const t = list[Number(q('#wd-actor')?.value) || 0];
        const actor = actorFrom(t?.ref);
        const weapon = actor?.items.get(q('#wd-weapon')?.value ?? '') ?? null;
        return { t, actor, weapon };
      };
      const fillWeapons = () => {
        const { actor } = state();
        const sel = q('#wd-weapon');
        if (!sel) return;
        const items = SR3EWeaponDamage.weaponsOf(actor);
        sel.innerHTML = items.map(i => `<option value="${i.id}" ${i.id === weaponItemId ? 'selected' : ''}>${esc(i.name)}</option>`).join('')
          || '<option value="">(carries no weapon)</option>';
      };
      const refresh = () => {
        const { weapon } = state();
        const rec = WeaponDamage.record(weapon);
        const baseIn = q('#wd-base');
        if (baseIn && !baseIn.dataset.touched) baseIn.value = rec ? WeaponDamage.rating(rec).base : WeaponDamage.defaultFor(weapon);
        const a = WeaponDamage.assess({ power: q('#wd-power')?.value, cause: q('#wd-cause')?.value, record: rec, base: baseIn?.value });
        const note = q('#wd-preview');
        if (note) note.innerHTML = weapon
          ? esc(WeaponDamage.describe(a, { weapon: weapon.name, cause: q('#wd-cause')?.value, power: q('#wd-power')?.value }))
            + (rec ? `<br><small>Already: ${esc(WeaponDamage.chipText(rec) ?? 'unhurt')}</small>` : '')
          : 'Pick a weapon.';
      };
      q('#wd-actor')?.addEventListener('change', () => { const t = list[Number(q('#wd-actor').value) || 0]; if (t?.power) q('#wd-power').value = t.power; fillWeapons(); refresh(); });
      q('#wd-weapon')?.addEventListener('change', () => { delete q('#wd-base')?.dataset.touched; refresh(); });
      q('#wd-base')?.addEventListener('input', e => { e.target.dataset.touched = '1'; refresh(); });
      q('#wd-power')?.addEventListener('input', refresh);
      q('#wd-cause')?.addEventListener('change', refresh);
      const first = list[0];
      if (first?.power && q('#wd-power')) q('#wd-power').value = first.power;
      fillWeapons(); refresh();
    };

    await foundry.applications.api.DialogV2.wait({
      window: { title: '🔫 Weapon Damage' },
      render: (_event, dialog) => wire(dialog, dialog.element),
      content: `<div style="padding:8px 0">
        <div style="margin-bottom:8px"><label>Whose weapon <select id="wd-actor" style="margin-left:6px">${actorOpts}</select></label></div>
        <div style="margin-bottom:8px"><label>Which <select id="wd-weapon" style="margin-left:6px"></select></label></div>
        <div style="margin-bottom:8px"><label>What happened <select id="wd-cause" style="margin-left:6px">${causeOpts}</select></label></div>
        <div style="margin-bottom:8px"><label>Power of the attack <input type="number" id="wd-power" value="${Number(power) || 0}" min="0" style="width:60px;margin:0 8px 0 6px"/></label>
          <label>Barrier Rating of the weapon <input type="number" id="wd-base" value="${WeaponDamage.DEFAULT_RATING}" min="1" style="width:60px;margin-left:6px"/></label></div>
        <div id="wd-preview" style="font-size:12px;padding:6px 8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)"></div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">The book prints no rule for damaging a weapon: it is treated as a small barrier — Power against twice its Barrier Rating for a shot, a blow or a blast (SR3 p.119, p.125), the Barrier Effect Table (p.124). A called shot at a weapon is the GM's call (p.114). Recording marks the weapon; nothing else is applied.</div>
      </div>`,
      buttons: [
        { label: 'Record', action: 'ok', default: true, callback: (_e, _b, dialog) => {
          const el = dialog.element;
          chosen = { idx: Number(el.querySelector('#wd-actor')?.value) || 0, weaponId: el.querySelector('#wd-weapon')?.value,
            cause: el.querySelector('#wd-cause')?.value, power: el.querySelector('#wd-power')?.value, base: el.querySelector('#wd-base')?.value };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!chosen) return false;
    const actor = actorFrom(list[chosen.idx]?.ref);
    const weapon = actor?.items.get(chosen.weaponId ?? '');
    if (!weapon) { ui.notifications.warn('No weapon picked.'); return false; }
    await SR3EWeaponDamage.record(weapon, { power: chosen.power, cause: chosen.cause, base: chosen.base });
    return true;
  }

  /** Record one hit on a weapon: the flags, and a card. Returns the assessment. */
  static async record(weapon, { power, cause, base }) {
    const rec = WeaponDamage.record(weapon);
    const a = WeaponDamage.assess({ power, cause, record: rec, base });
    if (!a.nothing) {
      await weapon.setFlag(NS, 'weaponDamage', WeaponDamage.next(rec, a, { cause, power }));
      if (a.outOfAction && !ModRemoval.needsRepair(weapon)) {
        await weapon.setFlag(NS, 'needsRepair', { part: 'frame', reason: `Damaged — Barrier Rating ${a.after}/${a.base}`, when: Date.now() });
      }
    }
    const owner = weapon.parent?.name ?? '';
    await ChatMessage.create({
      speaker: { alias: owner || weapon.name },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🔫 ${esc(weapon.name)}${owner ? ` — ${esc(owner)}` : ''}</div>
        <div class="sr-staging-result">${esc(WeaponDamage.describe(a, { weapon: weapon.name, cause, power }))}
        <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">Recorded on the weapon by the GM; nothing else is applied. The book has no rule for damage to a weapon — the barrier rules are used by analogy.</div></div></div>`,
    });
    return a;
  }

  /** The offer on a card: payload `{ cause, power, targets }` → the dialog. */
  static async fromCard(btn) {
    let p; try { p = JSON.parse(btn.dataset.payload ?? '{}'); } catch { p = {}; }
    return SR3EWeaponDamage.open(p);
  }
}

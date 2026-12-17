/**
 * 🎖 The Karma award table, as tick-boxes in the Award dialogs · TODO 232 · SR3 p.242, p.244
 *
 * Rules are in `data/karma-award.mjs`. This file is only markup and wiring. The total it shows is a SUGGESTION:
 * the GM can overwrite the Karma number it feeds, and nothing is applied here.
 */
import { KarmaAward } from './data/karma-award.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class SR3EKarmaAward {
  /** The three team amounts. The book prints none, so they start empty — the GM's numbers. */
  static teamHtml() {
    return `<fieldset class="karma-award-table ka-team-box" style="margin:6px 0;padding:4px 8px">
      <legend style="font-size:11px">Team Karma — each surviving member (SR3 p.242)</legend>
      <div style="display:flex;gap:10px;flex-wrap:wrap">${KarmaAward.TEAM.map(c => `
        <label title="${esc(c.hint)}" style="font-size:12px">${esc(c.label)}
          <input type="number" class="ka-team" data-id="${c.id}" min="0" value="0" style="width:46px"/></label>`).join('')}</div>
      <div style="font-size:10px;color:var(--sr-muted)">The book names these three but prints no amounts — they are yours.</div>
    </fieldset>`;
  }

  /** The individual rows for one character: a dropdown each, the book's value in the label. */
  static individualHtml(idPrefix = '') {
    return `<div class="karma-award-table ka-ind-box" data-prefix="${esc(idPrefix)}" style="font-size:12px">
      ${KarmaAward.INDIVIDUAL.map(r => `<label style="display:flex;justify-content:space-between;gap:6px;margin:2px 0">${esc(r.label)}${r.open ? ' (at least)' : ''}
        <select class="ka-pick" data-id="${r.id}" style="width:62%"><option value="0">—</option>${r.values.map((v, i) =>
          `<option value="${i + 1}">+${v} ${esc(r.names[i] ?? '')}</option>`).join('')}</select></label>`).join('')}
      <label style="display:flex;justify-content:space-between;gap:6px;margin:2px 0">Anything more (yours)
        <input type="number" class="ka-extra" min="0" value="0" style="width:46px"/></label>
    </div>`;
  }

  static readTeam(root) {
    return Object.fromEntries([...root.querySelectorAll('.ka-team')].map(i => [i.dataset.id, parseInt(i.value) || 0]));
  }

  static readPicks(box) {
    return {
      picks: Object.fromEntries([...box.querySelectorAll('.ka-pick')].map(s => [s.dataset.id, parseInt(s.value) || 0])),
      extra: parseInt(box.querySelector('.ka-extra')?.value) || 0,
    };
  }

  /** The individual Karma one box adds. */
  static individualOf(box) {
    const { picks, extra } = SR3EKarmaAward.readPicks(box);
    return KarmaAward.individual(picks, extra);
  }

  /** Call `onChange` whenever any table control changes. */
  static wire(root, onChange) {
    for (const el of root.querySelectorAll('.ka-team, .ka-pick, .ka-extra')) {
      el.addEventListener('change', onChange);
      el.addEventListener('input', onChange);
    }
  }

  static warnHtml(total) {
    return KarmaAward.warnings(total).map(w => `<div style="font-size:11px;color:var(--sr-amber)">⚠ ${esc(w)}</div>`).join('');
  }
}

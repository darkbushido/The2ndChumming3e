/**
 * The Condition Monitor laid out like the record sheet · TODO 324 (SR3 p.125-126; the Character Record Sheet
 * at the back of the core book). The box marks are pure (`scripts/data/condition-monitor.mjs`); the sheet
 * markup is checked at source level, and LIVE-CHECKS.md walks it in a live client.
 */
import { readFileSync } from 'node:fs';
const { ConditionMonitor, BOXES } = await import('../scripts/data/condition-monitor.mjs');

export const name = 'condition-monitor';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const M = ConditionMonitor;
  t.is('ten boxes a strip', BOXES, 10);

  /* ── The marks inside the boxes · SR3 p.125: Light +1/−1, Moderate +2/−2, Serious +3/−3 ── */
  for (const kind of ['stun', 'physical']) {
    t.eq(`${kind} box 1: +1 TN / −1 Init`, M.mark(kind, 1), { tn: 1, init: -1 });
    t.eq(`${kind} box 3: +2 TN / −2 Init`, M.mark(kind, 3), { tn: 2, init: -2 });
    t.eq(`${kind} box 6: +3 TN / −3 Init`, M.mark(kind, 6), { tn: 3, init: -3 });
    for (const n of [2, 4, 5, 7, 8, 9]) t.is(`${kind} box ${n} is blank`, M.mark(kind, n), null);
  }
  t.eq('Stun box 10: Unc.', M.mark('stun', 10), { end: ['Unc.'] });
  t.eq('Physical box 10: Unc. / Maybe Dead', M.mark('physical', 10), { end: ['Unc.', 'Maybe', 'Dead'] });
  t.is('the vehicle monitor prints no modifiers', M.mark('vehicle', 1), null);
  t.is('…and nothing in box 10 (its label says Destroyed)', M.mark('vehicle', 10), null);

  /* ── The level names, at boxes 1, 3, 6, 10 ── */
  t.eq('Stun: Light/Moderate/Serious/Deadly, no suffix (maintainer, 2026-12-01)', M.levels('stun').map(l => `${l.box}:${l.label}`),
    ['1:Light', '3:Moderate', '6:Serious', '10:Deadly']);
  t.eq('Physical: the same', M.levels('physical').map(l => l.label),
    ['Light', 'Moderate', 'Serious', 'Deadly']);
  t.eq('vehicle: Destroyed at 10', M.levels('vehicle').map(l => l.label),
    ['Light', 'Moderate', 'Serious', 'Destroyed']);
  t.eq('the boxes the level names sit at are the L/M/S/D buttons\' amounts', M.levels('stun').map(l => l.box), [1, 3, 6, 10]);

  /* ── Source level: the sheet ── */
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('Stun strip above Physical strip, inside the panel',
    /<div class="sr-cm">[\s\S]{0,300}_cmLevels\('stun'\)\}\s*\$\{this\._cmButtons\('stun'\)\}[\s\S]{0,200}_woundTrack\('stun'[\s\S]{0,200}_woundTrack\('physical'[\s\S]{0,120}_cmButtons\('physical'\)\}\s*\$\{this\._cmLevels\('physical'\)/.test(sheet));
  t.ok('a box still writes the same fields (data-action woundBox, data-track, data-box)',
    /data-action="woundBox" data-track="\$\{track\}" data-box="\$\{n\}"/.test(sheet));
  t.ok('the overflow input keeps its field name', /<div class="sr-cm-overflow[\s\S]{0,200}name="system\.wounds\.overflow\.value"/.test(sheet));
  t.ok('…and shows Body beside it', /sr-cm-body">\/ Body \$\{body\}/.test(sheet));
  t.ok('a concealed box is still not clickable', /wound-box wound-box-hidden"[^`]*`/.test(sheet)
    && !/wound-box-hidden"[^`]*data-action/.test(sheet));
  t.ok('the marks come from ConditionMonitor.mark', /_cmMark\(kind, n\) \{\s*const m = ConditionMonitor\.mark\(kind, n\)/.test(sheet));
  t.ok('L/M/S/D sit over the box each reaches, per track', /style="grid-column:\$\{l\.box\}" data-action="applyDamage" data-track="\$\{track\}"\s+data-amount="\$\{l\.box\}"/.test(sheet));
  t.ok('…none while concealed', /_cmButtons\(track\) \{\s*if \(this\._woundsConcealed\(\)\) return '';/.test(sheet));
  t.ok('− (heal) stays beside each strip', /damage-btn-heal" data-action="healDamage" data-track="\$\{track\}"/.test(sheet));
  const veh = read('scripts/sheets/SR3EVehicleSheet.js');
  t.ok('the vehicle sheet has the panel too', /class="sr-cm sr-cm-vehicle"/.test(veh) && /ConditionMonitor\.levels\('vehicle'\)/.test(veh));
  t.ok('…and its boxes still write system.damage', /data-action="damageBox" data-box="\$\{n\}"/.test(veh));
  t.ok('the vehicle L/M/S/D buttons sit over boxes 1/3/6/10, each adding that many',
    /sr-cm-level-btns[\s\S]{0,200}class="damage-btn" style="grid-column:\$\{l\.box\}" data-action="applyDamage"\s+data-amount="\$\{l\.box\}"/.test(veh));
  t.ok('…and − (repair) stays beside the strip', /<div class="wound-boxes">\$\{boxes\}<\/div>\s*<button[^>]*damage-btn-heal" data-action="healDamage"/.test(veh));
  const css = read('styles/sr3e.css');
  t.ok('the wrap leaves Stun box 10 …', /\.sr-cm-strips::after\s*\{/.test(css));
  t.ok('… and runs back into Physical box 1 (Stun past Deadly is Physical from Light, p.126)', /\.sr-cm-strips::before\s*\{/.test(css) && /\.sr-cm-physical \.wound-box\[data-box="1"\]::before/.test(css));
  t.ok('a mark never eats the click', /\.sr-cm-mark\s*\{[^}]*pointer-events:\s*none/.test(css));
}

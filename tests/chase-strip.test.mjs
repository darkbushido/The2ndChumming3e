/**
 * The chase tracker's range-band strip (TODO 358) — scripts/data/chase-strip.mjs and its wiring in SR3EVehicleChase.js.
 * SR3 tracks a chase's range in METRES, not bands: the GM sets starting distances (p.140 step 1) and updates them from the new speeds
 * (p.140 step 7; a 300 m gap closed 31 m, p.142). The one line the book draws is the ramming reach (p.142): the distance must be LESS than
 * the vehicle's Acceleration Rating. Distances are quarry-relative as in the tracker: positive behind, negative ahead.
 * ⚠ Calls go through `ChaseStrip.x(…)`, never a destructured copy, so the mutants can bite.
 */
import { readSource } from './helpers/source.mjs';
import { ChaseStrip } from '../scripts/data/chase-strip.mjs';

export const name = 'chase-strip';

const read = rel => readSource(rel);

const row = (id, o = {}) => ({ id, name: id, img: `${id}.webp`, isQuarry: false, distance: 0, speed: 0, accel: 10, damage: 0, body: 4, condition: 'none', label: 'None', ...o });

export async function run(t) {
  t.eq('place: positive is behind, negative ahead, 0 alongside — metres rounded', [ChaseStrip.place(300).text, ChaseStrip.place(-40).text, ChaseStrip.place(0).text, ChaseStrip.place(268.6).text, ChaseStrip.place('x').side],
    ['300 m behind', '40 m ahead', 'alongside', '269 m behind', 'alongside']);

  t.eq('band: alongside at 0, ram reach strictly LESS than Acceleration (p.142), open beyond; either side of the quarry', [
    ChaseStrip.band(0, 10), ChaseStrip.band(9, 10), ChaseStrip.band(10, 10), ChaseStrip.band(-9, 10), ChaseStrip.band(-10, 10), ChaseStrip.band(5, 0)],
    ['alongside', 'ram', 'open', 'ram', 'open', 'open']);

  t.eq('trend: the faster pursuer closes by the speed difference, the slower opens; equal speeds hold (p.140 step 7)', [
    ChaseStrip.trend(275, 250), ChaseStrip.trend(240, 250), ChaseStrip.trend(250, 250)],
    [{ kind: 'closing', rate: 25 }, { kind: 'opening', rate: 10 }, { kind: 'holding', rate: 0 }]);

  t.eq('trend AHEAD of the quarry is the other way round, and from alongside any difference opens (found live 2026-12-22)', [
    ChaseStrip.trend(275, 250, -50), ChaseStrip.trend(240, 250, -50), ChaseStrip.trend(275, 250, 0), ChaseStrip.trend(240, 250, 0), ChaseStrip.trend(250, 250, -50).kind],
    [{ kind: 'opening', rate: 25 }, { kind: 'closing', rate: 10 }, { kind: 'opening', rate: 25 }, { kind: 'opening', rate: 10 }, 'holding']);
  t.eq('…and the layout passes the distance through', ChaseStrip.layout([row('Q', { isQuarry: true, speed: 100 }), row('A', { distance: -50, speed: 130 })]).lanes[0].trend, { kind: 'opening', rate: 30 });

  t.eq('damage fill: damage over twice Body, clamped 0..1', [ChaseStrip.damageFill(0, 4), ChaseStrip.damageFill(4, 4), ChaseStrip.damageFill(99, 4), ChaseStrip.damageFill(-2, 4)], [0, 0.5, 1, 0]);

  // The book's chase (p.142): Rigger X's Mach 6 is the quarry at 250, two cruisers pursue at 275, 300 m and 301 m behind… then 269 m after turn one.
  const chase = [row('Cruiser2', { distance: 300, speed: 275 }), row('Mach6', { isQuarry: true, speed: 250 }), row('Cruiser1', { distance: 120, speed: 275 })];
  const L = ChaseStrip.layout(chase);
  t.eq('layout: front of the chase first — the quarry, then the nearer pursuer, then the farther', L.lanes.map(l => l.id), ['Mach6', 'Cruiser1', 'Cruiser2']);
  t.eq('…positions run from 1 (front) to 0 (rear) by metres', L.lanes.map(l => +l.pos.toFixed(3)), [1, 0.6, 0]);
  t.eq('…the quarry holds the lead, and only it', [L.leadId, L.lanes.map(l => l.lead)], ['Mach6', [true, false, false]]);
  t.eq('…each pursuer shows its gap, band and trend against the quarry; the quarry shows none', [L.lanes[1].place.text, L.lanes[1].trend.kind, L.lanes[1].band, L.lanes[0].trend, L.lanes[0].band], ['120 m behind', 'closing', 'open', null, null]);
  t.eq('the quarry\'s own typed distance is ignored (it is the reference, 0)', ChaseStrip.layout([row('Q', { isQuarry: true, distance: 55 }), row('P', { distance: 20 })]).lanes.map(l => l.distance), [0, 20]);

  const ahead = ChaseStrip.layout([row('Q', { isQuarry: true }), row('Scout', { distance: -80 }), row('P', { distance: 50 })]);
  t.eq('a vehicle AHEAD of the quarry holds the lead and the strip puts it at the front', [ahead.leadId, ahead.lanes[0].id, ahead.lanes[0].pos, ahead.lanes[0].place.side], ['Scout', 'Scout', 1, 'ahead']);

  const tie = ChaseStrip.layout([row('Q', { isQuarry: true }), row('A', { distance: 0 }), row('P', { distance: 30 })]);
  t.eq('two side by side at the front: nobody holds the lead, and it says so', [tie.leadId, tie.tiedLead, tie.lanes.some(l => l.lead)], [null, true, false]);
  t.eq('…a quarry alone in front of its pursuers is no tie', ChaseStrip.layout([row('Q', { isQuarry: true }), row('P', { distance: 30 })]).tiedLead, false);

  const lone = ChaseStrip.layout([row('Q', { isQuarry: true })]);
  t.eq('one vehicle: centred, holds the lead', [lone.lanes[0].pos, lone.leadId], [0.5, 'Q']);

  const none = ChaseStrip.layout([row('B', { distance: 40 }), row('A', { distance: 10 })]);
  t.eq('no quarry: nothing is relative — input order, centred, no gaps and no lead', [none.hasQuarry, none.lanes.map(l => l.id), none.lanes.map(l => l.pos), none.leadId, none.lanes.map(l => l.place)], [false, ['B', 'A'], [0.5, 0.5], null, [null, null]]);
  t.eq('no quarry: every lane still has a caption (the window crashed on the first vehicle picked, found live 2026-12-22)', none.lanes.map(l => ChaseStrip.where(l)), ['no quarry set', 'no quarry set']);
  t.eq('…with a quarry the caption is Quarry, or the metres', L.lanes.map(l => ChaseStrip.where(l)), ['Quarry', '120 m behind', '300 m behind']);
  t.eq('rows with no id are skipped, and an empty chase lays out nothing', [ChaseStrip.layout([{ name: 'x' }]).lanes.length, ChaseStrip.layout(undefined).lanes.length], [0, 0]);

  const dmg = ChaseStrip.layout([row('Q', { isQuarry: true, damage: 6, body: 4, condition: 'serious', label: 'Serious' })]).lanes[0];
  t.eq('damage rides on the lane: condition, label, fill', [dmg.condition, dmg.label, dmg.damageFill], ['serious', 'Serious', 0.75]);

  /* ── the window: wired into the tracker, display only ─────────────────────── */
  const src = read('scripts/SR3EVehicleChase.js');
  t.ok('the tracker builds the strip into its markup, above the participants', /<div class="chase-strip" id="chase-strip">\$\{this\._buildStrip\(\)\}<\/div>\s*<div class="chase-participants">/.test(src));
  t.ok('a typed distance or speed redraws only the strip (no focus-stealing re-render)', /p\.distance = parseInt\(ev\.target\.value\) \|\| 0;\s*this\._refreshStrip\(\);/.test(src) && /store as km\/ct\s*this\._refreshScores\(p\);\s*this\._refreshStrip\(\);/.test(src));
  t.ok('the strip reads the tracker\'s own state — token picture, Acceleration, damage and the damage info — and writes nothing', /prototypeToken\?\.texture\?\.src/.test(src) && /vehicleStat\(v, 'accel'\)/.test(src) && /this\._vehicleDamageInfo\(p\.vehicleActorId\)/.test(src)
    && !/_buildStrip\(\) \{[\s\S]*?(\.update\(|ChatMessage\.create|p\.distance =)[\s\S]*?\n  \}\n\n  \/\*\* Redraw/.test(src));
  t.ok('the window takes each caption from ChaseStrip.where, never from a place that may be null', /const where = ChaseStrip\.where\(l\);/.test(src) && !/\bl\.place\./.test(src));
  t.ok('names are escaped before they reach the markup', /foundry\.utils\.escapeHTML\(String\(s \?\? ''\)\)/.test(src));
  const css = read('styles/sr3e.css');
  t.ok('the strip is styled through the sheet\'s custom properties, not fixed colours', /\.chase-strip-lead \.chase-strip-name \{ color: var\(--sr-gold\)/.test(css) && !/\.chase-strip[^{]*\{[^}]*#[0-9a-f]{3,6}/i.test(css));
}

/**
 * Shock Glove and Shock Hand charges · TODO 239.
 *
 *   "Can be discharged 8 times before requiring a 1-hour recharge."                      — SR3 p.276 (the Shock Glove)
 *   "The shock hand must be recharged after 12 uses."                                    — M&M p.42 (no recharge time printed)
 *
 * A charged weapon delivers its shock; a spent one does not (the GM can deliver it anyway, edit the count, or refill it). Spending is
 * offered on the melee card, never done to anyone. Calls go through `ShockCharges.x(…)` so the mutants can bite.
 */
import { readSource } from './helpers/source.mjs';
import { readFileSync } from 'node:fs';
import { ShockCharges, TEXT_FIXES } from '../scripts/data/shock-charges.mjs';

export const name = 'shock-charges';
const read = rel => readSource(rel);

export async function run(t) {
  const S = ShockCharges;
  const w = (n, sys = {}) => ({ type: 'melee', name: n, id: 'w1', system: { shock: true, ...sys } });
  const glove = (sys) => w('Shock Glove', sys);
  const hand = (sys) => w('Shock Hand', sys);

  /* ── What is counted, and how many (the books' figures) ────────────────────── */
  t.is('the Shock Glove holds 8 (SR3 p.276)', S.capacity(glove()), 8);
  t.is('the Shock Hand holds 12 (M&M p.42)', S.capacity(hand()), 12);
  t.is('a GM\'s own capacity wins', S.capacity(glove({ chargeMax: 5 })), 5);
  t.is('a stun baton is not counted', S.capacity(w('Stun Baton')), 0);
  t.ok('…tracked only with a capacity', S.tracked(glove()) && !S.tracked(w('Stun Baton')) && S.tracked(w('Stun Baton', { chargeMax: 20 })));
  t.is('a gear item named like a glove is not counted (melee weapons only)', S.capacity({ type: 'gear', name: 'Shock Glove', system: {} }), 0);
  t.is('the glove recharges for an hour', S.rechargeSeconds(glove()), 3600);
  t.is('…the hand\'s book prints no time', S.rechargeSeconds(hand()), 0);
  t.is('…a GM\'s minutes win', S.rechargeSeconds(glove({ rechargeMinutes: 30 })), 1800);

  /* ── The count ─────────────────────────────────────────────────────────────── */
  t.is('a new glove is full', S.left(glove(), 0), 8);
  t.is('…chargesLeft is what is stored', S.left(glove({ chargesLeft: 3 }), 0), 3);
  t.is('…never above the capacity', S.left(glove({ chargesLeft: 99 }), 0), 8);
  t.is('…never below 0', S.left(glove({ chargesLeft: -4 }), 0), 0);
  t.is('an untracked weapon has no count', S.left(w('Stun Baton'), 0), null);

  /* ── Use ───────────────────────────────────────────────────────────────────── */
  t.eq('spending one takes it from 8 to 7', S.spend(glove(), 0), { left: 7, update: { 'system.chargesLeft': 7, 'system.rechargeAt': 0 } });
  t.is('…from 1 to 0', S.spend(glove({ chargesLeft: 1 }), 0).left, 0);
  t.eq('…a spent weapon has nothing to take (no update, never negative)', S.spend(glove({ chargesLeft: 0 }), 0), { left: 0, update: {} });
  t.eq('…an untracked one is left alone', S.spend(w('Stun Baton'), 0).update, {});
  t.is('the eight discharges: nine spends leave the glove empty', Array.from({ length: 9 }).reduce(({ item, left }) => {
    const r = S.spend(item, 0); return { item: glove({ chargesLeft: r.left }), left: r.left };
  }, { item: glove(), left: 8 }).left, 0);

  /* ── The damage when charged ───────────────────────────────────────────────── */
  t.ok('a charged glove delivers its extra', S.delivers(glove({ chargesLeft: 2 }), 0).delivers);
  const spent = S.delivers(glove({ chargesLeft: 0 }), 0);
  t.ok('a spent glove delivers none, and the card warns', !spent.delivers && /no shock/.test(spent.warning) && /out of charge/.test(spent.warning));
  t.ok('an untracked weapon always delivers', S.delivers(w('Stun Baton'), 0).delivers && !S.delivers(w('Stun Baton'), 0).tracked);
  t.ok('a spent Shock Hand is warned the same way', !S.delivers(hand({ chargesLeft: 0 }), 0).delivers);

  /* ── Recharge ──────────────────────────────────────────────────────────────── */
  const r = S.recharge(glove({ chargesLeft: 0 }), 1000);
  t.eq('the glove\'s recharge: empty until an hour later', [r.instant, r.until, r.update], [false, 4600, { 'system.chargesLeft': 0, 'system.rechargeAt': 4600 }]);
  const onCharger = glove({ chargesLeft: 0, rechargeAt: 4600 });
  t.eq('…while it charges it has none, and says how long', [S.left(onCharger, 1000), S.recharging(onCharger, 1000), S.remaining(onCharger, 1000)], [0, true, 3600]);
  t.ok('…and its card line says recharging', /recharging — 1 hour to go/.test(S.state(onCharger, 1000).line));
  t.ok('…it delivers nothing yet', !S.delivers(onCharger, 4599).delivers);
  t.eq('…an hour on it is full again', [S.left(onCharger, 4600), S.recharging(onCharger, 4600), S.delivers(onCharger, 4600).delivers], [8, false, true]);
  t.eq('…and spending then starts from full and clears the finished recharge', S.spend(onCharger, 5000), { left: 7, update: { 'system.chargesLeft': 7, 'system.rechargeAt': 0 } });
  t.eq('the Shock Hand has no printed time: full at once', S.recharge(hand({ chargesLeft: 0 }), 1000), { instant: true, until: 1000, update: { 'system.chargesLeft': null, 'system.rechargeAt': 0 } });
  t.eq('the GM can always refill: full now, whatever the clock says', S.refill(), { 'system.chargesLeft': null, 'system.rechargeAt': 0 });
  t.eq('durations read in whole units', [S.duration(3600), S.duration(7200), S.duration(1800), S.duration(20)], ['1 hour', '2 hours', '30 minutes', '20 seconds']);

  /* ── What the card says ────────────────────────────────────────────────────── */
  t.ok('a charged hit says how many are left and that it uses one', /5 of 8 discharges left \(SR3 p\.276\) — this hit uses one/.test(S.cardLine(glove({ chargesLeft: 5 }), 0)));
  t.ok('the hand counts uses', /3 of 12 uses left \(M&M p\.42\)/.test(S.cardLine(hand({ chargesLeft: 3 }), 0)));
  t.is('an untracked weapon gets no line', S.cardLine(w('Stun Baton'), 0), '');

  /* ── The shipped text, and the owned-copy migration (0.10.0) ──────────────── */
  const stale = w('Shock Glove', { description: '<p>Automated: the extra. By hand: counting discharges. Roll it.</p>', notes: 'x. Eight discharges, then a 1-hour recharge (p.276) - not tracked.' });
  const fixed = S.fixItem(stale);
  t.ok('an owned glove\'s stale sentences are replaced, in the description and the notes',
    !/counting discharges/.test(fixed['system.description']) && /Charges: a charged glove/.test(fixed['system.description']) && !/not tracked/.test(fixed['system.notes']) && /counted on the item/.test(fixed['system.notes']));
  t.ok('…the rest of the GM\'s text is kept', /Automated: the extra\./.test(fixed['system.description']) && /Roll it\./.test(fixed['system.description']));
  t.is('…a second run changes nothing', S.fixItem({ ...stale, system: { ...stale.system, description: fixed['system.description'], notes: fixed['system.notes'] } }), null);
  t.is('…a GM\'s own description is untouched', S.fixItem(w('Shock Glove', { description: 'mine', notes: '' })), null);
  t.is('…another weapon is skipped', S.fixItem(w('Stun Baton', { description: 'By hand: counting discharges.' })), null);
  t.is('…and a gear item of the name', S.fixItem({ type: 'gear', name: 'Shock Glove', system: { description: 'By hand: counting discharges.' } }), null);
  t.ok('the hand\'s sentence is replaced too', /holds 12 uses/.test(S.fixItem(hand({ description: 'x By hand: counting uses.' }))['system.description']));
  const dirs = [['packs-src/sr3e-sr3-melee', 'shock-glove'], ['packs-src/sr3e-mm-melee', 'shock-hand']];
  for (const [d, stem] of dirs) {
    const dir = new URL(`../${d}/`, import.meta.url);
    const f = (await import('node:fs')).readdirSync(dir).find(n => n.startsWith(stem + '.'));
    const doc = JSON.parse(read(`${d}/${f}`)).doc;
    t.ok(`the shipped ${doc.name} no longer says the charges are counted by hand`, !TEXT_FIXES.some(([from]) => (doc.system.description + doc.system.notes).includes(from)));
  }
  t.ok('the migration is registered for 0.10.0', /version: '0\.10\.0',\s+label: 'The Shock Glove and Shock Hand count their charges[\s\S]{0,900}ShockCharges\.fixItem\(item\)/.test(read('scripts/SR3EMigrations.js')));

  /* ── The pack, the model and the wiring, source-level ──────────────────────── */
  const models = read('scripts/data/ItemDataModels.js');
  t.ok('MeleeData declares the four fields', /chargeMax:\s+new NumberField/.test(models) && /chargesLeft:\s+new NumberField\(\{ integer: true, nullable: true/.test(models)
    && /rechargeAt:\s+new NumberField/.test(models) && /rechargeMinutes:\s+new NumberField/.test(models));
  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('the melee result asks the winner\'s weapon whether the shock is delivered', /ShockCharges\.delivers\(winnerWeapon, game\.time\?\.worldTime \?\? 0\)/.test(actor));
  t.ok('…posts the extra only when it is', /extraCode && _charge\.delivers\s*\?\s*SR3EActor\._shockExtraHtml\(/.test(actor));
  t.ok('…a spent weapon gets the warning and the GM\'s override button', /sr-shock-override-btn/.test(actor) && /!delivers && extraCode/.test(actor));
  t.ok('…a charged one OFFERS to spend (a button, nothing done)', /class="sr-shock-charge-btn"/.test(actor) && /static async handleShockChargeClick/.test(actor));
  t.ok('spending writes the weapon through the pure update', /ShockCharges\.spend\(item, now, 1\)/.test(actor) && /item\.update\(update\)/.test(actor));
  const hooks = read('scripts/sr3e.js');
  t.ok('the spend button is owner-or-GM gated and one-shot guarded', /'\.sr-shock-charge-btn'[\s\S]{0,400}_mineId\(pl\.actorId\)[\s\S]{0,500}_claimBtn\(btn, mid, 'shockcharge', i\)/.test(hooks));
  t.ok('the override button is GM-only and one-shot guarded', /'\.sr-shock-override-btn'[\s\S]{0,300}game\.user\.isGM[\s\S]{0,400}_claimBtn\(btn, mid, 'shockoverride', i\)/.test(hooks));
  const sheet = read('scripts/sheets/SR3EItemSheet.js');
  t.ok('the item sheet edits the count and has Recharge and Refill', /'chargeMax'/.test(sheet) && /'chargesLeft'/.test(sheet) && /'rechargeMinutes'/.test(sheet)
    && /data-action="shockRecharge"/.test(sheet) && /data-action="shockRefill"/.test(sheet) && /shockRecharge:\s+SR3EItemSheet\._onShockRecharge/.test(sheet));
  t.ok('the card no longer says the charges are "not tracked"', !/not tracked/.test(actor.slice(actor.indexOf('_shockExtraHtml'), actor.indexOf('_shockChargeHtml'))));
}

/**
 * Ready Weapon and Quick Draw · SR3 p.107 (TODO 47) — the rules, and the wiring source-level.
 */
import { readFileSync } from 'node:fs';
import { ReadyWeapon } from '../scripts/data/ready-weapon.mjs';

export const name = 'ready-weapon';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const RW = ReadyWeapon;
  const gun = (ready, conceal = '6') => ({ type: 'firearm', system: { ready, concealability: conceal, category: 'HPist' } });

  /* ── Ready ─────────────────────────────────────────────────────────────────── */
  t.ok('a weapon put away is not ready', !RW.isReady(gun(false)));
  t.ok('a weapon with the field unset (already on a sheet before 0.6) reads as ready', RW.isReady({ type: 'firearm', system: {} }));
  t.ok('fists and cyber-melee are never holstered', RW.isReady({ type: 'melee', system: { ready: false, category: 'UNA' } })
    && RW.isReady({ type: 'melee', system: { ready: false, category: 'CYB' } }));
  t.ok('non-weapons are not gated', RW.isReady({ type: 'gear', system: { ready: false } }));

  /* ── The weapon an Interception uses · SR3 p.108 ── */
  const blade = (id, ready, category = 'EDG') => ({ id, type: 'melee', system: { ready, category } });
  const spur = blade('spur', true, 'CYB');
  t.is('a knife in hand is used though it is not the equipped one', RW.interceptWeapon([spur, blade('knife', true)], '')?.id, 'knife');
  t.is('…the equipped one comes first', RW.interceptWeapon([blade('knife', true), blade('axe', true)], 'axe')?.id, 'axe');
  t.is('…an equipped spur is the player\'s choice', RW.interceptWeapon([blade('knife', true), spur], 'spur')?.id, 'spur');
  t.is('…a knife put away is not', RW.interceptWeapon([spur, blade('knife', false)], ''), null);
  t.ok('…and the flow asks it', /ReadyWeapon\.interceptWeapon\(\[\.\.\.actor\.items\], actor\.system\.equippedMelee\)/.test(read('scripts/documents/SR3EActor.js')));

  /* ── Nothing arrives in hand · TODO 135/136 ───────────────────────────────── */
  const grenade = { type: 'thrown', system: { ready: true, category: 'Gren' } };
  t.ok('a grenade created on a character starts put away', RW.putAwayOnCreate(grenade, 'character'));
  t.ok('…so does a gun on an NPC, and a sword', RW.putAwayOnCreate(gun(true), 'npc')
    && RW.putAwayOnCreate({ type: 'melee', system: { ready: true, category: 'EDG' } }, 'character'));
  t.ok('fists and cyber-melee are never put away', !RW.putAwayOnCreate({ type: 'melee', system: { category: 'CYB' } }, 'character'));
  t.ok('a cybergun (no hand) is never put away', !RW.putAwayOnCreate({ type: 'firearm', system: { category: 'HPist', hands: 0 } }, 'character'));
  t.ok('a vehicle\'s mounted guns and a world item are left alone', !RW.putAwayOnCreate(gun(true), 'vehicle') && !RW.putAwayOnCreate(gun(true), null));
  t.ok('non-weapons are left alone', !RW.putAwayOnCreate({ type: 'gear', system: {} }, 'character'));

  /* ── Quick Draw · p.107 ────────────────────────────────────────────────────── */
  t.ok('a pistol-sized firearm (Concealability 4+) can be quick-drawn', RW.canQuickDraw(gun(false, '5')) && RW.canQuickDraw(gun(false, '4')));
  t.ok('…Concealability 3 cannot', !RW.canQuickDraw(gun(false, '3')));
  t.ok('…"4/6" reads its leading figure', RW.canQuickDraw(gun(false, '4/6')));
  t.ok('…a sword cannot — it is a pistol rule', !RW.canQuickDraw({ type: 'melee', system: { concealability: '6' } }));
  t.is('Reaction (4)', RW.quickDrawTN(), 4);
  t.is('+2 not in a proper holster', RW.quickDrawTN({ holstered: false }), 6);
  t.is('+2 more drawing two at once', RW.quickDrawTN({ holstered: false, two: true }), 8);
  t.ok('one success clears it; none does not', RW.quickDrawCleared(1) && !RW.quickDrawCleared(0));
  t.ok('only Simple Action shots — never full auto', RW.quickDrawModeOk('SA') && !RW.quickDrawModeOk('FA'));
  t.eq('throwing weapons ready ½ Quickness at a time, rounded down (at least one)', [5, 6, 1].map(q => RW.thrownPerReady(q)), [2, 3, 1]);

  /* ── Wiring ───────────────────────────────────────────────────────────────── */
  const model = read('scripts/data/ItemDataModels.js');
  const item  = read('scripts/documents/SR3EItem.js');
  const actor = read('scripts/documents/SR3EActor.js');
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  const main  = read('scripts/sr3e.js');
  t.is('`ready` (initial TRUE) on melee, projectile, thrown and firearm', (model.match(/ready:\s+new BooleanField\(\{ initial: true \}\)/g) ?? []).length, 4);
  t.ok('ranged attacks go through the gate — unless a Quick Draw card fires the drawn gun',
    /if \(!options\.quickDrawn && !\(await SR3EItem\._ensureReady\(actor, this\)\)\) return null;/.test(item));
  t.ok('…and a Quick Draw shot is not charged again (Quick Draw is the draw AND the shot)', /if \(!options\.quickDrawn(?: && !options\.pairedShot)?\) \{?\s*game\.sr3e\.SR3EActionLedger\?\.charge\(actor,\s*this\._isConsumable/.test(item));
  t.ok('melee attacks go through the gate', /rollMeleeAttack\(actor, atkWeapon, \{ intercept = false \} = \{\}\) \{[\s\S]{0,300}_ensureReady\(actor, atkWeapon\)/.test(item));
  t.ok('the gate warns and offers — Ready, Quick Draw, anyway — it never refuses', /'✋ Ready it \(Simple Action\)'[\s\S]{0,400}Quick Draw[\s\S]{0,300}'Attack anyway'/.test(item));
  t.ok('readying charges Ready Weapon; Quick Draw charges Quick Draw', /charge\(actor, 'readyWeapon', item\.name\)/.test(item) && /charge\(actor, 'quickDraw', (?:item\.name|two \? `\$\{item\.name\} \+ \$\{mate\.name\}` : item\.name)\)/.test(item));
  t.ok('Quick Draw rolls through rollThen, so its 💥 settle before the gun is drawn', /rollThen\(actor, pool, tn, \{[\s\S]{0,200}kind: 'quickDraw'/.test(item)
    && /quickDraw:\s+\['SR3EItem', '_quickDrawRolled'\]/.test(actor));
  t.ok('🎯 Fire is the one decider\'s, one-shot', /\.sr-quickdraw-fire-btn[\s\S]{0,200}_checkBtn[\s\S]{0,200}_isDeciderId\(pl\.actorId\)[\s\S]{0,300}_claimBtn[\s\S]{0,200}rollWeapon\(\{ quickDrawn: true \}\)/.test(main));
  t.ok('a preCreateItem hook puts new weapons away and takes new armour off (TODO 135/136)',
    /Hooks\.on\('preCreateItem', \(document\) => \{[\s\S]{0,200}ReadyWeapon\.putAwayOnCreate\(document, parentType\)\) document\.updateSource\(\{ 'system\.ready': false \}\)[\s\S]{0,250}'flags\.The2ndChumming3e\.worn': false/.test(main));
  /* ── TODO 254: carried grenades on old sheets are put away (seen in play 2026-10-23) ── */
  {
    const R = ReadyWeapon;
    const gren = (over = {}) => ({ type: 'projectile', name: 'IPE Offensive HE Grenade', system: { category: 'GR', ready: true, ...over } });
    t.ok('a pack grenade (projectile, category GR) is a grenade', R.isGrenade(gren()));
    t.ok('…so is a thrown item named one', R.isGrenade({ type: 'thrown', name: 'Flash-Bang Grenade', system: {} }));
    t.ok('a throwing knife is not', !R.isGrenade({ type: 'thrown', name: 'Throwing Knife', system: { category: 'THR' } }));
    t.ok('a grenade LINK (gear) is not', !R.isGrenade({ type: 'gear', name: 'Grenade Link', system: {} }));
    t.eq('an old sheet\'s grenade in hand is put away', R.putAwayCarriedGrenade(gren(), 'character'), { 'system.ready': false });
    t.eq('…on an NPC too', R.putAwayCarriedGrenade(gren({ ready: undefined }), 'npc'), { 'system.ready': false });
    t.is('…already put away: nothing (idempotent)', R.putAwayCarriedGrenade(gren({ ready: false }), 'character'), null);
    t.is('…in the Items sidebar (no actor): left alone', R.putAwayCarriedGrenade(gren(), null), null);
    t.is('…on a vehicle: left alone', R.putAwayCarriedGrenade(gren(), 'vehicle'), null);
    t.is('a ready pistol on an old sheet is not touched — the report was about grenades', R.putAwayCarriedGrenade(
      { type: 'firearm', name: 'Ares Predator', system: { category: 'HPist', ready: true } }, 'character'), null);
    const mig = read('scripts/SR3EMigrations.js');
    t.ok('the 0.8.0 migration applies it to every item on a character or NPC',
      /version: '0.8.0'[\s\S]{0,1500}fixItem: \(item\) => ReadyWeapon\.putAwayCarriedGrenade\(item, item\?\.parent\?\.type \?\? null\)/.test(mig));
  }

  /* ── Throwing weapons ready in batches · TODO 342 ─────────────────────────── */
  const knives = (system = {}, nm = 'Throwing Knife') => ({ type: 'projectile', name: nm, system: { category: 'TK', quantity: 10, ready: false, ...system } });
  t.ok('throwing knives and shuriken ready in batches', RW.readiesInBatches(knives()) && RW.readiesInBatches({ type: 'thrown', name: 'Shuriken', system: {} }));
  t.ok('…grenades do not, nor the Sling Shot that shares the shuriken code', !RW.readiesInBatches({ type: 'projectile', name: 'Smoke Grenade', system: { category: 'GR' } })
    && !RW.readiesInBatches(knives({ category: 'SH' }, 'Sling Shot')));
  t.is('one Ready Weapon puts half Quickness in hand', RW.readyUpdate(knives(), 7)['system.readiedCount'], 3);
  t.is('…another adds as many again', RW.readyUpdate(knives({ ready: true, readiedCount: 3 }), 7)['system.readiedCount'], 6);
  t.is('…never more than the stack', RW.readyUpdate(knives({ quantity: 2 }), 7)['system.readiedCount'], 2);
  t.eq('another weapon is simply readied', RW.readyUpdate(gun(false), 7), { 'system.ready': true });
  t.is('a throw takes one from the hand', RW.throwUpdate(knives({ ready: true, readiedCount: 3 }))['system.readiedCount'], 2);
  t.is('…and the last one leaves it unready', RW.throwUpdate(knives({ ready: true, readiedCount: 1 }))['system.ready'], false);
  t.is('a stack readied before counting is left as it was', RW.throwUpdate(knives({ ready: true })), null);
  t.ok('a throw uses up the batch whether or not ammunition is tracked',
    /ReadyWeapon\.throwUpdate\(this\);[\s\S]{0,120}trackAmmo/.test(read('scripts/documents/SR3EItem.js')));

  t.ok('the sheet has the ✋ toggle on every weapon row, and readying charges a Simple Action',
    /toggleReady:\s+SR3EActorSheet\._onToggleReady/.test(sheet) && (sheet.match(/\$\{this\._readyIcon\(itemId\)\}/g) ?? []).length === 2
    && /_onToggleReady[\s\S]{0,900}if \(now\) game\.sr3e\.SR3EActionLedger\?\.charge\(this\.actor, 'readyWeapon'/.test(sheet));
}

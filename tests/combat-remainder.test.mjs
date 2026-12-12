/**
 * The combat remainder of TODO 176 — TODO 373: movement and Change Position (SR3 p.106, p.108), Shift Perception
 * (p.107, p.172), the laser sight's limits (p.112), grenade timing, arming and the optional damage rule
 * (p.118-119), and the rigger's Control Pool dodge and soak (p.149).
 */
import { readFileSync } from 'node:fs';
import { Movement } from '../scripts/data/movement.mjs';
import { AstralPerception } from '../scripts/data/astral-perception.mjs';
import { LaserSight } from '../scripts/data/laser-sight.mjs';
import { GrenadeTiming } from '../scripts/data/grenade-timing.mjs';
import { Rigging } from '../scripts/data/rigging.mjs';

export const name = 'combat-remainder';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  /* ── Movement, p.108 ── */
  t.is('a human of Quickness 5 walks 5 m a turn', Movement.rates(5, 'Human').walk, 5);
  t.is('…and runs 15', Movement.rates(5, 'Human').run, 15);
  t.is('a troll runs at ×3 too', Movement.rates(4, 'Troll').run, 12);
  t.is('a dwarf runs at ×2', Movement.rates(5, 'Dwarf').run, 10);
  t.is('each pass gets an even share, rounded up: 15 m over 2 passes → 8', Movement.perPass(15, 2), 8);
  t.is('one pass takes it all', Movement.perPass(15, 1), 15);
  t.is('the passes come from the queue', Movement.passCount([{ pass: 1 }, { pass: 3 }, { pass: 2 }]), 3);
  t.is('no queue, no passes', Movement.passCount([]), 0);

  t.is('walking attacker +1', Movement.attackDelta('walk', '').mod, 1);
  t.is('running attacker +4', Movement.attackDelta('run', '').mod, 4);
  t.is('running target +2', Movement.attackDelta('', 'run').mod, 2);
  t.is('stationary target −1', Movement.attackDelta('', 'still').mod, -1);
  t.is('a walking target is nothing', Movement.attackDelta('', 'walk').mod, 0);
  t.is('both: running at a running target +6', Movement.attackDelta('run', 'run').mod, 6);
  t.is('nothing declared is nothing', Movement.attackDelta('', '').mod, 0);

  /* ── Change Position, p.106 ── */
  const hurt = { wounds: { physical: { value: 2 }, stun: { value: 0 } } };
  const well = { wounds: { physical: { value: 0 }, stun: { value: 0 } } };
  t.is('a wounded character standing up tests', Movement.positionChange(true, hurt).test, true);
  t.is('…on a stun wound too', Movement.positionChange(true, { wounds: { stun: { value: 1 } } }).test, true);
  t.is('…with Willpower against 2', Movement.positionChange(true, hurt).tn, 2);
  t.is('an unhurt one just stands', Movement.positionChange(true, well).test, false);
  t.is('going down needs no test, wounded or not', Movement.positionChange(false, hurt).test, false);

  /* ── Perception, p.172 ── */
  t.is('perceiving (dual) is +2 on a mundane task', AstralPerception.mundaneTN({ astralMode: 'dual' }), 2);
  t.is('not perceiving is nothing', AstralPerception.mundaneTN({ astralMode: '' }), 0);
  t.is('projected is not perceiving', AstralPerception.mundaneTN({ astralMode: 'astral' }), 0);
  t.is('a dual-natured critter takes none (p.260)', AstralPerception.mundaneTN({ astralMode: 'dual', dualNatured: true }), 0);
  t.is('no +2 on Sorcery', AstralPerception.skillTN({ astralMode: 'dual' }, 'Sorcery'), 0);
  t.is('…or Conjuring', AstralPerception.skillTN({ astralMode: 'dual' }, 'Conjuring'), 0);
  t.is('+2 on Stealth', AstralPerception.skillTN({ astralMode: 'dual' }, 'Stealth'), 2);
  t.is('starting to perceive is a shift', AstralPerception.shiftsPerception('', 'dual'), true);
  t.is('…and stopping', AstralPerception.shiftsPerception('dual', ''), true);
  t.is('projecting is not Shift Perception', AstralPerception.shiftsPerception('dual', 'astral'), false);

  /* ── Laser sight, p.112 ── */
  t.is('50 m is still in range', LaserSight.warnings({ distance: 50 }).length, 0);
  t.is('51 m warns', LaserSight.warnings({ distance: 51 }).length, 1);
  t.is('smoke warns', LaserSight.warnings({ distance: 10, condition: 'Heavy Smoke/Fog/Rain' }).length, 1);
  t.is('thermal smoke is not named', LaserSight.warnings({ condition: 'Thermal Smoke' }).length, 0);
  t.is('unknown distance says nothing', LaserSight.warnings({ distance: null }).length, 0);

  /* ── Grenade timing, p.118 ── */
  const q = [
    { id: 'a', pass: 1, score: 12 }, { id: 'b', pass: 1, score: 8 },
    { id: 'a', pass: 2, score: 2 },  { id: 'c', pass: 3, score: 1 },
  ];
  const at = (index, thrower, impact) => GrenadeTiming.when({ queue: q, index, thrower, impact });
  t.ok('thrown with another Combat Phase to come: that one', /next Combat Phase.*Pass 2, Initiative 2/.test(at(0, 'a').text));
  t.ok('no more phases: the end of the next pass', /end of Initiative Pass 2/.test(at(1, 'b').text));
  t.ok('thrown in the last pass: the end of the Combat Turn', /end of this Combat Turn/.test(at(3, 'c').text));
  t.is('it is held', at(0, 'a').hold, true);
  t.is('set to explode on impact: now (p.282)', at(0, 'a', true).hold, false);
  t.is('out of a fight: now', GrenadeTiming.when({ queue: [], thrower: 'a' }).hold, false);
  t.is('a thrower who is not in the fight: now', GrenadeTiming.when({ queue: q, index: 0, thrower: null }).hold, false);

  t.is('a launched round inside 5 m did not arm', GrenadeTiming.armed({ launcher: true, metres: 4 }), false);
  t.is('at 5 m it has', GrenadeTiming.armed({ launcher: true, metres: 5 }), true);
  t.is('safety disabled: always', GrenadeTiming.armed({ launcher: true, safetyOff: true, metres: 1 }), true);
  t.is('a hand grenade is not a mini-grenade', GrenadeTiming.armed({ launcher: false, metres: 1 }), true);
  t.is('unmeasured: it arms', GrenadeTiming.armed({ launcher: true, metres: null }), true);

  t.is('optional rule: Power 10 → 5 dice', GrenadeTiming.optionalDice(10), 5);
  t.is('…Power 9 → 5, rounded up', GrenadeTiming.optionalDice(9), 5);
  t.is('off: the throw stages', GrenadeTiming.stagingHits(3), 3);
  t.is('on: its own successes stage, even none', GrenadeTiming.stagingHits(3, 0), 0);

  /* ── The rigger, p.149 ── */
  t.is('Control Pool left', Rigging.availableControlPool(7, 3), 4);
  t.is('never below 0', Rigging.availableControlPool(7, 9), 0);
  t.is('dodge TN is Handling', Rigging.vehicleDodge({ handling: 5 }).tn, 5);
  t.is('…less the VCR', Rigging.vehicleDodge({ handling: 5, vcrLevel: 2 }).tn, 3);
  t.is('…plus a burst (+1 per 3 rounds)', Rigging.vehicleDodge({ handling: 4, burstRounds: 6 }).tn, 6);
  t.is('…plus the wound, stored negative', Rigging.vehicleDodge({ handling: 4, woundMod: -2 }).tn, 6);
  t.is('never below 2', Rigging.vehicleDodge({ handling: 2, vcrLevel: 3 }).tn, 2);
  const items = [{ type: 'skill', name: 'Car', system: { rating: 4 } }, { type: 'skill', name: 'Motorcycle', system: { rating: 6 } }];
  t.is('the skill for the vehicle type', Rigging.drivingSkillDice(items, 'car'), 4);
  t.is('…a bike takes its own', Rigging.drivingSkillDice(items, 'bike'), 6);
  t.is('none: 0', Rigging.drivingSkillDice(items, 'boat'), 0);
  t.is('dodge and soak dice stop at Driving Skill', Rigging.vehicleTestCap(9, 4), 4);
  t.is('…and at what is left', Rigging.vehicleTestCap(2, 4), 2);
  t.is('no skill: what is left (warned, never refused)', Rigging.vehicleTestCap(9, 0), 9);

  /* ── Wiring (sheets and cards cannot be imported without Foundry) ── */
  const sr3e  = read('scripts/sr3e.js');
  const actor = read('scripts/documents/SR3EActor.js');
  const item  = read('scripts/documents/SR3EItem.js');
  const chase = read('scripts/SR3EVehicleChase.js');
  const sheet = read('scripts/sheets/SR3EActorSheet.js');

  t.ok('the Detonate button is the GM’s', /sr-detonate-btn[^]{0,200}!game\.user\.isGM\) return _denyBtn/.test(sr3e));
  t.ok('…and is a one-shot', /_claimBtn\(btn, mid, 'detonate', i\)/.test(sr3e));
  t.ok('…and detonates from its payload', /SR3EActor\.detonateGrenade\(_payload\(btn\)/.test(sr3e));
  t.ok('the optional damage rule is a setting, off', /'optionalGrenadeDamage'[^]{0,300}default:\s*false/.test(sr3e));
  t.ok('a vehicle dodges only for a jumped-in rigger', /controlMode !== 'vcr'\) return null/.test(actor));
  t.ok('…the rigger decides (actorId on the dodge context)', /actorId:\s+rigger \? actorRef\(rigger\.driver\)/.test(actor));
  t.ok('…spending Control Pool, not Combat Pool', /rigger\.driver\.spendControlPool\(wanted\)/.test(actor));
  t.ok('a failed vehicle dodge keeps the hardened-armour Power', /_soakButtonHtml\(payload\) \{[^]{0,900}hardenedPower:\s+payload\.hardenedPower/.test(actor));
  t.ok('the vehicle soak card offers Control Pool', /class="sr-soak-ctl"/.test(actor));
  t.ok('…and spends it', /if \(useCtl > 0\) await rigger\.driver\.spendControlPool\(useCtl\)/.test(actor));
  t.ok('gunnery spends Control Pool', /pilotActor\.spendControlPool\(/.test(item));
  t.ok('the chase spends it', /driver\.spendControlPool\(controlAlloc\)/.test(chase));
  t.ok('…and a ram soak does', /driverActor\.spendControlPool\(extra\)/.test(actor));
  t.ok('the Combat Turn refreshes it and clears the declaration',
    /controlPoolSpent[^]{0,600}movementMode/.test(read('scripts/documents/SR3ECombat.js')));
  t.ok('standing up wounded has its follow-up', /FOLLOW_UPS\.standUp|standUp:\s/.test(actor));
  t.ok('the sheet declares movement', /name="system\.movementMode"/.test(sheet));
  t.ok('…and ticks a dual-natured critter', /name="system\.dualNatured"/.test(sheet));
  t.ok('the launcher has its safety tick', /'miniSafetyOff'/.test(read('scripts/sheets/SR3EItemSheet.js')));
}

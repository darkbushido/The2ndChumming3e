/**
 * Rockets and missiles · SR3 p.111, p.120, p.149, p.280-281 (TODO 233).
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Rocket } from '../scripts/data/rocket.mjs';
import { MiniGrenade } from '../scripts/data/mini-grenade.mjs';
import { AmmoShop } from '../scripts/data/ammo-shop.mjs';
import { NpcAmmo } from '../scripts/data/npc-ammo.mjs';
import { Blast } from '../scripts/data/blast.mjs';
import { readSourceDir } from '../tools/lib/pack-source.mjs';

export const name = 'rocket';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');

export async function run(t) {
  const ammo = [...readSourceDir(join(ROOT, 'packs-src', 'sr3e-sr3-ammunition')).values()];
  const rockets = ammo.filter(d => Rocket.isRocket(d.system));
  // name → [Intelligence, blast, weight, availability, cost, Street Index, warhead] — SR3 p.281
  const BOOK = {
    'Anti-Personnel Rocket':  [0, '-1/.5m', 2,    '8/14 days',  1000, '2', 'ap'],
    'Anti-Vehicle Rocket':    [0, '-8/m',   3,    '8/14 days',  2000, '2', 'av'],
    'High-Explosive Rocket':  [0, '-1/m',   2,    '8/14 days',  1500, '2', 'he'],
    'Anti-Personnel Missile': [3, '-1/.5m', 2.25, '12/14 days', 2500, '3', 'ap'],
    'Anti-Vehicle Missile':   [4, '-8/m',   3.25, '12/14 days', 5000, '3', 'av'],
    'High-Explosive Missile': [3, '-1/m',   2.25, '12/14 days', 3750, '3', 'he'],
  };
  t.is('six rockets and missiles ship', rockets.length, 6);
  for (const d of rockets) {
    const s = d.system;
    t.is(`${d.name} is the printed row`, JSON.stringify([Rocket.intelligence(s), s.blast, s.weight, s.availability, s.cost, s.streetIndex, Rocket.warhead(s)]), JSON.stringify(BOOK[d.name]));
    t.ok(`…16D, 1-K`, s.damage === '16D' && s.legality === '1-K');
  }
  t.is('AV falls off 8 a metre', Blast.power(16, 1, Blast.rate('-8/m')), 8);

  t.is('scatter comes down 1 m per success', Rocket.scatterReduction(3, 1), 3);
  t.is('…and a missile\'s Intelligence besides', Rocket.scatterReduction(3, 1, 4), 7);
  t.is('a missile at a vehicle rolls against its Signature', Rocket.vehicleTN(3), 3);
  t.is('…+2 in a city', Rocket.vehicleTN(3, true), 5);
  t.ok('under 20 m is too close', Rocket.tooClose(19) && !Rocket.tooClose(20) && !Rocket.tooClose(null));
  t.is('AV halves a Barrier Rating, round down', Rocket.barrierRating(9, 'av'), 4);
  t.is('AP doubles it', Rocket.barrierRating(4, 'ap'), 8);
  t.is('HE meets it as it is', Rocket.barrierRating(4, 'he'), 4);

  const halve = d => ({ damage: { power: Math.floor(d.power / 2), level: 'S' }, noEffect: false });
  const code = (isVehicle, warhead) => Rocket.targetCode({ power: 16, level: 'D' }, { isVehicle, warhead, ammoType: null }, halve);
  // TODO 364: a grenade or mini-grenade has no warhead, and is reduced all the same (SR3 p.149-150).
  t.is('a grenade is halved and a Level down against a vehicle', JSON.stringify(code(true, '')), JSON.stringify({ power: 8, level: 'S', ammoType: null, noEffect: false }));
  t.is('…and not against a person', JSON.stringify(code(false, '')), JSON.stringify({ power: 16, level: 'D', ammoType: null }));
  t.is('an anti-vehicle round without a warhead keeps its code', Rocket.targetCode({ power: 16, level: 'D' }, { isVehicle: true, warhead: '', ammoType: 'antiVehicle' }, halve).power, 16);
  const resolver = read('scripts/documents/SR3EActor.js');
  t.ok('the blast resolution reduces every blast, not only rockets', /const asBlastTarget = \(t, actor\) => \(\{ \.\.\.t, \.\.\.Rocket\.targetCode\(/.test(resolver) && !/grenadeType !== 'rocket'/.test(resolver));
  // TODO 412 (maintainer, 2026-12-14): behind a fallen wall, the wall comes off first and the vehicle halves the rest.
  const car = { isVehicle: true, warhead: '' };
  const wall = (target, power = 10, br = 4) => Rocket.behindWall({ power, level: 'S' }, br, target, halve);
  t.is('a vehicle behind a wall: Power 10, Barrier 4 → (10 − 4) ÷ 2 = 3', wall(car).power, 3);
  t.is('…a Level down', wall(car).level, 'S');
  t.is('…an HE rocket the same', wall({ isVehicle: true, warhead: 'he' }).power, 3);
  t.is('…an AV one meets half the rating and is not halved', wall({ isVehicle: true, warhead: 'av' }).power, 8);
  t.is('a person behind it: 10 − 4', wall({ isVehicle: false, warhead: '' }).power, 6);
  t.is('a wall stronger than the blast leaves nothing', wall(car, 3, 12).power, 0);
  t.ok('the card carries the unreduced code to the wall button', /\.filter\(\(\{ actor, t \}\) => t\.power > 0 && !asBlastTarget\(t, actor\)\.noEffect\);\s*const behind = reaching\.map\(r => r\.t\);/.test(resolver));
  t.ok('…and the button reduces wall first', /Rocket\.behindWall\(\{ power: t\.power,/.test(resolver));
  t.is('AV keeps its code on a vehicle', JSON.stringify(code(true, 'av')), JSON.stringify({ power: 16, level: 'D', ammoType: 'antiVehicle' }));
  t.is('HE against a vehicle is halved, a Level down', `${code(true, 'he').power}${code(true, 'he').level}`, '8S');
  t.is('a person caught by an AV blast gets no armour piercing', code(false, 'av').ammoType, null);
  t.ok('an AV miss is flagged', Rocket.notes('av', 0).length === 2 && Rocket.notes('av', 1).length === 1);

  const launcher = { category: 'MisLn', ammunition: '4(b)' };
  t.ok('a missile launcher fires its loaded round', MiniGrenade.round(launcher, { damage: '16D' }).damage === '16D');
  const crit = AmmoShop.criteria({ name: 'IWS Multi-Launcher', system: launcher, mech: 'b', magSize: 4, rocket: true });
  t.is('it is sold rockets and missiles only', ammo.filter(d => AmmoShop.fits(d.system, crit, d.name)).map(d => d.name).sort().join(), Object.keys(BOOK).sort().join());
  t.is('an NPC\'s launcher is not filled with bullets', NpcAmmo.plan([{ _id: 'l', name: 'IWS', type: 'firearm', system: launcher }], { trackAmmo: true }).guns.length, 0);

  const config = read('scripts/config.js');
  t.ok('rocket scatter is 2D6, 1 m a success, on the 4/5/6/9 row', /rocket:\s+\{[^}]*scatterDice: 2, scatterReduction: 1, rangeFixed: \[150, 450, 1200, 3000\], rangeTN: \[0, 1, 2, 5\]/.test(config));
  const item = read('scripts/documents/SR3EItem.js');
  t.ok('reload offers a missile launcher only rockets', /!rocketLauncher \|\| Rocket\.isRocket\(i\.system\)/.test(item));
  t.ok('the guidance dice join the pool', /weaponOpts\.useGuidance && intelligence > 0\) \{\s+pool\s+\+= intelligence;/.test(item));
  const actor = read('scripts/documents/SR3EActor.js');
  t.is('warhead is carried to resolution, through explosions and into a held blast (TODO 373)', (actor.match(/aoeWarhead: (options|state)\.aoeWarhead/g) ?? []).length, 4);
  t.is('…and Intelligence', (actor.match(/aoeIntelligence: (options|state)\.aoeIntelligence/g) ?? []).length, 3);
  t.ok('resolution takes Intelligence off the scatter', /Rocket\.scatterReduction\(successes, gCfg\.scatterReduction \?\? 2, state\.aoeIntelligence\)/.test(actor));
  t.ok('…and converts each target', /const reduced = codes\.map\(t => asBlastTarget\(/.test(actor));
}

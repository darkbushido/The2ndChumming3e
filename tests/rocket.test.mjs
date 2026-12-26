/**
 * Rockets and missiles · SR3 p.111, p.120, p.149, p.280-281 (TODO 233).
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Rocket } from '../scripts/data/rocket.mjs';
import { MiniGrenade } from '../scripts/data/mini-grenade.mjs';
import { AmmoShop } from '../scripts/data/ammo-shop.mjs';
import { NpcAmmo } from '../scripts/data/npc-ammo.mjs';
import { Blast } from '../scripts/data/blast.mjs';
import { readSourceDir } from '../tools/lib/pack-source.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'rocket';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readSource(p);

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
  t.ok('reload offers a missile launcher only rockets', /!rocketLauncher \|\| \(Rocket\.isRocket\(i\.system\)/.test(item));
  t.ok('the guidance dice join the pool', /weaponOpts\.useGuidance && intelligence > 0\) \{\s+pool\s+\+= intelligence;/.test(item));
  const actor = read('scripts/documents/SR3EActor.js');
  t.is('warhead is carried to resolution, through explosions and into a held blast (TODO 373)', (actor.match(/aoeWarhead: (options|state)\.aoeWarhead/g) ?? []).length, 4);
  t.is('…and Intelligence', (actor.match(/aoeIntelligence: (options|state)\.aoeIntelligence/g) ?? []).length, 4);
  t.ok('resolution takes Intelligence off the scatter', /Rocket\.scatterReduction\(successes, gCfg\.scatterReduction \?\? 2, state\.aoeIntelligence\)/.test(actor));
  t.ok('…and converts each target', /const reduced = codes\.map\(t => asBlastTarget\(/.test(actor));

  // ── TODO 365 — the Cannon Companion's and SOTA 2064's named launchers and rounds (CC p.28, SotA2064 p.34) ──
  const cc = [...readSourceDir(join(ROOT, 'packs-src', 'sr3e-cc-ammunition')).values()].filter(d => d.doc?.system?.gunClass === 'MisLn' || d.system?.gunClass === 'MisLn');
  const named = cc.map(d => d.doc ?? d);
  // name → [launcher(s), Int, damage, blast, scatterBonus, weight, availability, cost, SI, warhead] — CC p.28
  const CC28 = {
    'Arbelast II MAW Rocket':             ['Arbelast II MAW', 0, '15D', '-1/.5m', 2, 2.5, '8/48 hrs', 900, '2', 'he'],
    'Ballista Mk I Rocket':               ['Ballista Mis. Launcher', 0, '14D', '-7/m', 0, 2.75, '12/21 days', 1000, '4', 'av'],
    'Ballista Mk II Missile':             ['Ballista Mis. Launcher', 6, '14D', '-7/m', 0, 2.75, '14/28 days', 2000, '4', 'av'],
    'Ballista Mk III Missile':            ['Ballista Mis. Launcher', 5, '14D', '-7/m', 0, 2.75, '18/28 days', 2500, '4', 'av'],
    'Great Dragon ATGM Missile':          ['Great Dragon ATGM', 4, '20D', '-5/m', 0, 3, '8/48 hrs', 1000, '2', 'av'],
    'M79B1 LAW Rocket':                   ['M79B1 LAW, Briefcase Rocket', 0, '12D', '-1/.5m', 2, 2.5, '6/36 hrs', 750, '2', 'he'],
    'Vogeljager Missile (anti-air)':      ['Vogeljager Man Portable', 5, '14D', '-2/m', 0, 17, '18/28 days', 5000, '4', 'av'],
    'Vogeljager Missile (ground target)': ['Vogeljager Man Portable', 5, '8D', '-2/.5m', 0, 17, '18/28 days', 5000, '4', 'av'],
  };
  t.is('eight named rounds ship in the CC ammunition pack', named.length, 8);
  for (const d of named) {
    const s = d.system;
    t.is(`${d.name} is the printed row`, JSON.stringify([s.specialFor, Rocket.intelligence(s), s.damage, s.blast, Rocket.scatterBonus(s), s.weight, s.availability, s.cost, s.streetIndex, Rocket.warhead(s)]), JSON.stringify(CC28[d.name]));
    t.ok(`${d.name}: 1-J, CC p.28, a rocket the launcher flow takes`, s.legality === '1-J' && s.bookPage === 'cc.28' && Rocket.isRocket(s));
  }
  const byName = n => named.find(d => d.name === n).system;
  t.is('the Vogeljager at the ground is +4 to the TN', Rocket.targetMod(byName('Vogeljager Missile (ground target)')), 4);
  t.is('…and no modifier against the air', Rocket.targetMod(byName('Vogeljager Missile (anti-air)')), 0);
  t.ok('only the Ballista Mk III needs a designator', named.filter(d => d.system.designator).map(d => d.name).join() === 'Ballista Mk III Missile');

  // A specialized launcher takes its own round and no other; a generic one takes the core six and no named round.
  t.ok('the Arbelast takes its rocket', Rocket.fitsLauncher(byName('Arbelast II MAW Rocket'), 'Arbelast II MAW'));
  t.ok('…not a core HE rocket', !Rocket.fitsLauncher(ammo.find(d => d.name === 'High-Explosive Rocket').system, 'Arbelast II MAW'));
  t.ok('…and not another launcher\'s', !Rocket.fitsLauncher(byName('Ballista Mk I Rocket'), 'Arbelast II MAW'));
  t.ok('the IWS takes a core round', Rocket.fitsLauncher(ammo.find(d => d.name === 'High-Explosive Rocket').system, 'IWS Multi-Launcher'));
  t.ok('…but not the Ballista\'s', !Rocket.fitsLauncher(byName('Ballista Mk I Rocket'), 'IWS Multi-Launcher'));
  t.ok('the Briefcase Rocket fires the LAW\'s round (SotA2064 p.34)', Rocket.fitsLauncher(byName('M79B1 LAW Rocket'), 'Briefcase Rocket') && Rocket.fitsLauncher(byName('M79B1 LAW Rocket'), 'M79B1 LAW'));
  t.ok('a launcher\'s name is compared without case or stray spaces', Rocket.fitsLauncher(byName('Great Dragon ATGM Missile'), '  great dragon  ATGM '));
  t.ok('no launcher name: nothing to refuse', Rocket.fitsLauncher(byName('Ballista Mk I Rocket'), ''));
  t.ok('the Spike and the Lasher are generic', !Rocket.isSpecialized('Spike') && !Rocket.isSpecialized('Aztechnology Lasher') && Rocket.isSpecialized('Ballista Mis. Launcher'));
  const sold = name => ammo.concat(named).filter(d => AmmoShop.fits(d.system, AmmoShop.criteria({ name, system: { category: 'MisLn', ammunition: '1' }, rocket: true }), d.name)).map(d => d.name).sort().join();
  t.is('🛒 the Ballista is sold its three rounds', sold('Ballista Mis. Launcher'), ['Ballista Mk I Rocket', 'Ballista Mk II Missile', 'Ballista Mk III Missile'].sort().join());
  t.is('🛒 the Vogeljager, its two profiles', sold('Vogeljager Man Portable'), ['Vogeljager Missile (anti-air)', 'Vogeljager Missile (ground target)'].sort().join());
  t.is('🛒 the Spike, the core six', sold('Spike'), Object.keys(BOOK).sort().join());

  // Disposable launchers (CC p.27-28), the Briefcase Rocket's half ranges, and the scatter bonus.
  t.ok('the LAW, the Spike and the Briefcase Rocket are one-shot', ['M79B1 LAW', 'Spike', 'Briefcase Rocket'].every(n => Rocket.disposable(n)));
  t.ok('…the Lasher is reusable', !Rocket.disposable('Aztechnology Lasher') && !Rocket.disposable('Great Dragon ATGM'));
  t.ok('a houserule launcher printed "One use ONLY" is one-shot too', Rocket.disposable('My Tube', { accessories: 'One use ONLY' }));
  t.is('the Briefcase Rocket\'s ranges are half', Rocket.rangeBands([150, 450, 1200, 3000], 'Briefcase Rocket').join(), '75,225,600,1500');
  t.is('the Briefcase Rocket\'s minimum range is half too: 10 m (maintainer, 2026-12-16)', Rocket.minRange('Briefcase Rocket'), 10);
  t.is('every other launcher keeps 20 m', Rocket.minRange('M79B1 LAW'), 20);
  t.ok('9 m is too close for the Briefcase Rocket, 10 m is not; 15 m is too close for the LAW', Rocket.tooClose(9, 'Briefcase Rocket') && !Rocket.tooClose(10, 'Briefcase Rocket') && Rocket.tooClose(15, 'M79B1 LAW'));
  t.ok('the dialog warns with the launcher\'s own minimum', /Rocket\.tooClose\(throwDist, opts\.launcherName\)/.test(read('scripts/documents/SR3EItem.js')) && /Rocket\.minRange\(opts\.launcherName\)/.test(read('scripts/documents/SR3EItem.js')));
  t.is('every other launcher keeps the printed ranges', Rocket.rangeBands([150, 450, 1200, 3000], 'M79B1 LAW').join(), '150,450,1200,3000');
  t.is('the scatter is 2D6 plus the round\'s bonus', Rocket.scatterDistance([3, 4], 2), 9);
  t.is('…and plain 2D6 with none', Rocket.scatterDistance([3, 4]), 7);
  t.is('the bonus never goes negative', Rocket.scatterBonus({ scatterBonus: -3 }), 0);
  t.eq('launch exhaust: 1 m by 12 m, 12M (CC p.28)', Rocket.exhaust('Ballista Mis. Launcher'), { width: 1, length: 12, power: 12, level: 'M' });
  t.eq('…the LAW\'s is 1 m by 10 m, 10M', Rocket.exhaust('M79B1 LAW'), { width: 1, length: 10, power: 10, level: 'M' });
  t.eq('…and the Briefcase Rocket\'s the same', Rocket.exhaust('Briefcase Rocket'), { width: 1, length: 10, power: 10, level: 'M' });
  const notes = Rocket.fireNotes({ name: 'Ballista Mis. Launcher', system: {} }, { designator: true });
  t.ok('the card says the exhaust and the designator', notes.length === 2 && /1 m by 12 m/.test(notes[0]) && /designator/.test(notes[1]));
  t.ok('…and that a disposable launcher is spent', Rocket.fireNotes({ name: 'Spike', system: {} }, null).some(n => /spent once fired/.test(n)));

  // The wiring: the dialog, the carry, the resolver, the reload and the spent launcher.
  const src = read('scripts/documents/SR3EItem.js');
  t.ok('reload offers a specialized launcher only its own round', /Rocket\.isRocket\(i\.system\) && Rocket\.fitsLauncher\(i\.system, this\.name\)/.test(src));
  t.ok('the dialog adds the round\'s TN modifier and halves the Briefcase\'s ranges', /const baseTN     = 4 \+ pre\.mod \+ roundTN;/.test(src) && /Rocket\.rangeBands\(cfg\.rangeFixed, opts\.launcherName\)/.test(src));
  t.ok('firing a disposable launcher marks it spent, and a spent one is asked about, never refused',
    /Rocket\.disposable\(this\.name, this\.system\)\) await this\.setFlag\('The2ndChumming3e', 'spent', true\)/.test(src) && /!\(await SR3EItem\._confirmSpent\(this, 'fire'\)\)/.test(src) && /!\(await SR3EItem\._confirmSpent\(this, 'load'\)\)/.test(src));
  t.is('the scatter bonus and the card notes are carried through explosions', (actor.match(/aoeScatterBonus: (options|state)\.aoeScatterBonus/g) ?? []).length, 3);
  t.is('…both', (actor.match(/aoeRocketNotes: (options|state)\.aoeRocketNotes/g) ?? []).length, 4);
  t.ok('the resolver rolls the scatter with the bonus', /Rocket\.scatterDistance\(distRolls, state\.aoeScatterBonus\)/.test(actor) && /\.\.\.\(state\.aoeRocketNotes \?\? \[\]\)/.test(actor));
  // Everything the blast's resolver reads must be on the record of the throw (found live 2026-12-25: no exhaust line, a missile called a rocket).
  const act = read('scripts/documents/SR3EActor.js');
  const blastBody = act.slice(act.indexOf('static async _resolveBlast(info) {'), act.indexOf('static _grenadeTiming('));
  const record = act.slice(act.indexOf('const blastInfo = {'), act.indexOf('};', act.indexOf('const blastInfo = {')));
  const missing = [...new Set([...blastBody.matchAll(/state\.(\w+)/g)].map(m => m[1]))].filter(k => !new RegExp(`\\b${k}\\b\\s*[:,]`).test(record));
  t.eq('the throw\'s record carries every field the blast reads', missing.join(), '');
  t.ok('the shop\'s index carries which launcher a round is for', /AMMO_INDEX_FIELDS = \[[^\]]*'system\.specialFor'/.test(read('scripts/data/ammo-shop.mjs')));
  t.ok('the scatter shows its + 2', /\$\{state\.aoeScatterBonus > 0 \? ` \+ \$\{state\.aoeScatterBonus\}`/.test(act));
  // A vehicle keeps its Signature in `attributes.sig`; `system.signature` does not exist (found live 2026-12-25).
  t.eq('a van\'s Signature is read', Rocket.signatureOf({ attributes: { sig: { base: 3, value: 4 } } }), 4);
  t.eq('a vehicle with none reads 0', Rocket.signatureOf({ attributes: {} }), 0);
  t.ok('the missile window offers that Signature', /signature: Rocket\.signatureOf\(t\.actor\.system\)/.test(read('scripts/documents/SR3EItem.js')));
  const shop = read('scripts/data/ammo-shop.mjs');
  t.ok('the shop applies the launcher rule', /Rocket\.isRocket\(sys\) && Rocket\.fitsLauncher\(sys, crit\.model\)/.test(shop));
  const model = read('scripts/data/ItemDataModels.js');
  t.ok('the ammunition model declares the four new fields', ['specialFor', 'scatterBonus', 'targetMod', 'designator'].every(f => new RegExp(`${f}:\\s+new `).test(model)));
}

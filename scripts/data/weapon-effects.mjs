/**
 * Per-item "at the table" lines for `weapon-descriptions.mjs` — paraphrases (never book wording) with the printed page · TODO NNN.
 * `WEAPON_EFFECTS` is keyed `type|name`; `AMMO_FAMILIES` matches a round's name (a clip, a box and a belt of the same
 * round share one line). Pages checked against the PDFs (SR3 = Core Rules; CC = Cannon Companion; TSS; SotA2063; M&M; R3R; TWL).
 */
import { CORE_EFFECTS, CORE_AMMO } from './weapon-effects-core.mjs';

const e = (book, does, sys = '') => ({ book, does, sys });

export const WEAPON_EFFECTS = { ...CORE_EFFECTS };

/** [name regex, effect] — first match wins. */
export const AMMO_FAMILIES = [
  ...CORE_AMMO,
  [/^AV |\(AV\)|^AV$/i, e('CC p.36, p.39', 'Anti-vehicle rounds count as APDS against ordinary targets and as anti-vehicle ammunition against vehicles.')],
  [/Anti-Vehicle Mine/i, e('CC p.42', 'A mine using the anti-vehicle ammunition rules.')],
  [/Capsule/i, e('CC pp.36, 38', 'Gel-round rules without the extra knockdown, carrying a liquid payload. A vulnerable target takes +1 Damage Level; a Moderate or Severe allergy adds +2 Power, and Severe also does a Physical box.', 'By hand: the capsule\'s payload and the target\'s allergy.')],
  [/Big D/i, e('CC p.39', 'A fireball shotgun shell: +2 Power at taser ranges with spread and choke, and it can set the target alight. A 1 on 1D6 warps the barrel and ruins the gun.', 'By hand: ignition and the barrel check.')],
  [/Bola/i, e('CC p.39', 'Two slugs joined by a line: +1 Power at heavy-pistol range, and it can knock the target down (resisted against full Power).')],
  [/Flare Rnds|\(Flare\)|Micro Flares/i, e('CC p.39', 'Fired like a bullet, it bursts into sparks at the 60 m extreme range as a signal; as an attack it does 4M and may ignite the target.')],
  [/Glazer/i, e('CC p.38', '+2 Power, and +1 Damage Level against the unarmoured. Against armour its Power is cut by double the best armour rating. Barrier and vehicle ratings are doubled.')],
  [/Mercury/i, e('CC pp.38-39', 'Works like Glazer rounds but without the +2 Power.')],
  [/Hi-C/i, e('CC p.38', 'Plastic rounds no metal detector sees. Physical damage, double the recoil per bullet, −1 Power at long and extreme range; the best armour rating applies.')],
  [/Hollow Point/i, e('CC p.38', '+1 Power, or +3 against an unarmoured target. Against armour, Ballistic and Impact add together to resist.')],
  [/Incendiary Round B/i, e('CC p.43', 'A mortar round using the incendiary grenade rules, with a 20 m radius.')],
  [/Incendiary/i, e('CC p.38', 'Burning magnesium tracer rounds that keep burning the target each turn and can ignite materials. Too many 1s on the attack roll burst the gun in the shooter\'s hands.', 'By hand: the burning and the burst gun.')],
  [/Shock Lock/i, e('CC p.39', 'Slugs that shatter locks and hinges: they halve a barrier\'s rating; against anything else they count as standard explosive rounds.')],
  [/Stun Rnds|Stun Shells/i, e('CC p.39', 'Rubber-ball shells doing Stun damage; only double Impact armour reduces their Power.')],
  [/Tracker/i, e('CC p.38', 'Lodges a transponder in the target so it can be followed. Damage that gets through lets it pass armour; otherwise a 1 or 6 on 1D6 lodges it in the armour.', 'By hand: the tracking itself.')],
  [/Gyrojet Rockets/i, e('CC p.39', '6 mm rockets for a gyrojet pistol, exploding on impact with the pistol\'s Damage Code. Plus rockets use APDS-style and anti-vehicle rules.')],
  [/Gyrojet Seeker/i, e('CC p.40', 'Gyrojet heads that home on a laser, microwave or radar designator (chosen when bought), fired indirectly with 2D6 scatter.')],
  [/Net Rnds/i, e('CC p.40', 'Ammunition for a net gun; the normal size fits both sizes of gun, the large only the large gun.')],
  [/Speargun/i, e('CC p.40', 'Metal javelins with a line ring for retrieval; also good against Awakened sea creatures.')],
  [/Blowgun Needles/i, e('CC p.31', 'A pinprick used to deliver toxins; Impact armour counts double against it.')],
  [/Barret Model/i, e('CC p.21', 'Custom Barret rounds that work like APDS: half Ballistic armour and barrier rating.')],
  [/Anti-Personnel Mine/i, e('CC p.42', 'A mine whose charge equals any grenade type.')],
  [/Trapdoor Smart Mine/i, e('CC pp.42-43', 'A smart mine (Sensor 4, Pilot 2, 500 m scan) that fires one anti-vehicle submunition up to 100 m, Pilot standing in for Gunnery.')],
  [/AP Mortar/i, e('CC p.43', 'A fragmentation mortar round using the flechette rules.')],
  [/HE Mortar/i, e('CC p.43', 'A standard high-explosive mortar blast.')],
  [/Seeker Round/i, e('CC p.43', 'A mortar round that homes on a designator and allows indirect fire; any round can be bought as a seeker.')],
  [/Smoke \(IR\) Mortar/i, e('CC p.44', 'A smoke mortar round whose hot particles also blot out thermographic vision.')],
  [/Smoke Mortar/i, e('CC pp.43-44', 'A mortar round that lays a 15 m smoke cloud for about 4 minutes.')],
  [/Solar Mortar/i, e('CC p.44', 'A mortar flare: +8 to vision target numbers at impact (−1 per 5 m), and it cancels darkness modifiers to 40 m for about 5 minutes.')],
  [/Splash Mortar/i, e('CC p.44', 'A mortar round that sprays 3 L of chemical (30 doses) over 10 m; the chemical is bought separately.')],
  [/White Phosphorus Round/i, e('CC p.44', 'Works like the white phosphorus grenade with higher damage codes: a blast, then burning chemical keeps hurting.')],
  [/Duel Charge/i, e('CC p.43', 'The "Dual-Charge" round: two grenade types in one, any two except solar.')],
];

/** The CC melee, projectile and grenade lines, keyed `type|name`. */
Object.assign(WEAPON_EFFECTS, {
  'melee|Ares Monosword': e('CC p.8', 'A broadsword with a monofilament edge that never needs sharpening.'),
  'melee|Laser Cresent Axe': e('CC p.8', 'A laser-edged axe: 2D6 against Impact armour can knock the lasers out of alignment, dropping it to (STR)M until realigned (30 min, Electronics B/R 4). Two-hour battery.', 'By hand: the alignment test, battery and realignment.'),
  'melee|Vibro Knife': e('CC p.8', 'A vibrating blade that hums audibly, so no stealth attacks; a two-hour battery, an hour to recharge.', 'By hand: battery life.'),
  'melee|Vibro Sword': e('CC p.8', 'A vibrating blade that hums audibly, so no stealth attacks; a two-hour battery, an hour to recharge.', 'By hand: battery life.'),
  'melee|Katar': e('CC p.8', 'A punch dagger with a grip across the blade.'),
  'melee|Macauitl': e('CC p.8', '1D6 against Impact armour breaks its obsidian edges; Power falls to STR+1, then it is a (STR)M Stun club.', 'By hand: the breakage test.'),
  'melee|Extendable Baton': e('CC p.8', 'A baton that is Concealability 5 when extended and tucks away when not.'),
  'melee|Sai': e('CC p.10', 'A forked parrying weapon: +2 dice to disarm a firearm or a Reach 1-or-less weapon.'),
  'melee|AZ-150 Stun Baton': e('CC p.10', 'A shock baton with 12 charges, recovering one use per 5 minutes; a hit stuns the target.', 'Automated: a hit stuns the target for Power Combat Turns. By hand: counting charges.'),
  'melee|Rattan Stick': e('CC p.10', 'Damage is treated like flechette: against armour it is (STR+1)M Stun, resisted with Ballistic or double Impact.'),
  'melee|Claymore': e('CC p.10', 'A two-handed sword: great reach, very heavy, Minimum Strength 4.'),
  'melee|No-Dachi': e('CC p.11', 'A two-handed katana-like sword, Minimum Strength 3.'),
  'melee|Telescoping Staff': e('CC p.11', 'Collapses to club size and extends to triple the length.'),
  'melee|Kusarigama': e('CC p.11', 'A two-handed chain-and-sickle; it snares like a whip.'),
  'melee|Manriki-gusari': e('CC p.11', 'A two-handed weighted chain; snares like a whip and can hurt during the entanglement.'),
  'melee|Morning Star': e('CC p.11', 'A spiked ball on a chain: its momentum makes it Physical damage, and it entangles like a whip.'),
  'melee|Chainsaw': e('CC p.11', 'Listed only in the improvised-weapon table.'),
  'melee|Hardliner Gloves': e('CC p.49', 'Knuckle-duster gloves used with Unarmed Combat.'),
  'projectile|Pistol Crossbow': e('CC p.13', 'A one-handed, silent crossbow with low damage.'),
  'projectile|Repeater Crossbow': e('CC p.13', 'A five-bolt magazine that cocks itself; only the first shot needs a Ready Weapon action. Medium-crossbow range.'),
  'projectile|Sling Launcher': e('CC p.13', 'A large sling needing two anchors and a third person to draw it; it throws objects under 1 kg at aerodynamic-grenade range, with scatter.', 'By hand: the setup and the object\'s effect.'),
  'projectile|Caltrop': e('CC p.14', 'Scattered on the ground: a Quickness Test against the number of caltrops (+4 if unaware). Thrown directly it does only (STR−1)L.', 'By hand: the Quickness Test.'),
  'projectile|Net': e('CC p.14', 'A thrown net: a Throwing Test against Dodge; the target is trapped if successes reach half Quickness; Barrier 6 to cut free.', 'By hand: the entanglement.'),
  'projectile|White Phosphorus Grenade': e('CC p.41', 'A blast, then clinging burning chemical damages each later turn (a second Damage Code); half Impact armour applies, and it stops after 2 turns if cut off from air.', 'By hand: the second, burning damage.'),
});
for (const n of ['IPE Concussion Grenade', 'IPE Defensive AP Grenade', 'IPE Defensive HE Grenade', 'IPE Offensive AP Grenade', 'IPE Offensive HE Grenade']) {
  WEAPON_EFFECTS[`projectile|${n}`] = e('CC p.41', 'An Ares version of the core grenade with a bigger blast.' + (/AP/.test(n) ? ' The AP models use the flechette rules.' : ''));
}

/** CC firearms and the vehicle weapons (R3R p.86-91 — the table is on p.90; TWL pp.130-132). */
Object.assign(WEAPON_EFFECTS, {
  'firearm|Barret Model 121': e('CC p.21', 'A sniper rifle that takes only its own ammunition (which works like APDS), with +2 recoil on every shot including the first; the bipod gives 2 points of compensation.'),
  'firearm|Ares HV MP-LMG': e('CC p.24', 'Fires light-pistol rounds at high velocity; internal Smartlink-2, 3 points of compensation, no barrel accessories. Bursts are 6 rounds.'),
  'firearm|FN-AAL Gyrojet Pistol': e('CC p.31', 'Fires 6 mm self-propelled rockets: shotgun ranges on land, heavy-pistol ranges underwater, where its Damage Level rises by 1.'),
  'firearm|Flame Thrower': e('CC pp.29-30', 'Needs a Turn to warm up and a Turn to don; Spray Weapons skill at shotgun ranges. Only Impact armour reduces it, it sets things alight, and its fuel tanks explode.', 'By hand: the burning and the tank.'),
  'firearm|Blowgun': e('CC p.31', 'Silent; Impact armour counts double against its darts, which mostly carry drugs.'),
  'firearm|Vindicator Minigun': e('CC p.26', 'A minigun with a Turn of spin-up and a fixed 15 rounds per Complex Action; its battery lasts 10 minutes and it takes no barrel accessories.'),
  'firearm|M-12 Portable Mortar': e('CC p.26', 'Needs about 3 minutes to set up and fires at most 2 rounds per Turn; no accessories.'),
  'firearm|Vogeljager Man Portable': e('CC p.28', 'A backpack missile system (10 Turns to don, Level 2 sensor): 14D(AV) against air targets, 8D(AV) and +4 to the number against ground targets.'),
  'firearm|Ares Heavy Laser Plus': e('CC p.30', 'A laser: no recoil, Ballistic armour useless, Impact halved, −2 Power per range band, not anti-vehicle.'),
  'firearm|Ares MP Laser III': e('CC p.30', 'A laser: no recoil, Ballistic armour useless, Impact halved, −2 Power per range band, not anti-vehicle.'),
  'firearm|Yamaha Pulsar': e('CC p.19', 'A taser firing wireless capacitor darts; one top accessory; Pistols skill.'),
  'vehicleweapon|ANDREWS': e('R3R pp.86, 88', 'An anti-missile particle beam: −2 Power per range band beyond Short, anti-vehicle, recharges in 10 minutes. A jacked-in rigger risks backlash. Needs a medium or larger remote turret.', 'By hand: backlash and recharge.'),
  'vehicleweapon|Ares Firelance Vehicle Laser': e('R3R p.88', 'A vehicle laser: −2 Power per range band, Impact armour halved, Ballistic useless, not anti-vehicle, weakened by smoke. A 40-shot battery that takes 3 hours per shot to recharge and draws no vehicle power.'),
  'vehicleweapon|Harpoon Gun': e('R3R p.88', 'Range limited to the tether; not anti-vehicle; attaching or detaching the tether is a Complex Action.'),
  'vehicleweapon|Light Naval Gun': e('R3R p.88', 'A remote autoloader firing high-explosive shells with naval damage (the N in its code); 7 weapon slots; 1 CF holds 25 shells.'),
  'vehicleweapon|Medium Naval Gun': e('R3R p.88', 'A remote autoloader firing high-explosive shells with naval damage (the N in its code); 10 weapon slots; 1 CF holds 5 shells.'),
  'vehicleweapon|Piranha Launcher': e('R3R pp.88-89', 'Underwater only; hydrostatic shock on HE and AP; an ink cloud 25 m wide (+4 visibility); not anti-vehicle; needs a medium launch control and an internal mount bought separately.'),
  'vehicleweapon|Ares Vengeance Minigun': e('R3R pp.89, 91', 'Needs a Turn to spin up; fires a fixed 15 rounds per Complex Action; the hardpoint cancels the heavy-weapon double recoil; counts as an MMG; vehicle mounts only.'),
  'vehicleweapon|Ares Vanquisher Minigun': e('R3R pp.89, 91', 'Needs a Turn to spin up; fires a fixed 15 rounds per Complex Action; the hardpoint cancels the heavy-weapon double recoil; counts as an HMG; vehicle mounts only.'),
  'vehicleweapon|Ares Victory Autocannon': e('R3R p.91', 'Single-shot or full-auto (bursts of 6-12 per phase); fixed hardpoint or turret only; anti-vehicle only with AV rounds.'),
  'vehicleweapon|Ares Vigilant Autocannon': e('R3R p.91', 'Single-shot or full-auto (bursts of 6-12 per phase); fixed hardpoint or turret only; anti-vehicle only with AV rounds.'),
  'vehicleweapon|Ares Vaporizer Heavy Railgun': e('R3R pp.89, 91', 'Fires once every other Turn from 20 shots; recharges from an alternator and never draws vehicle battery power.'),
  'vehicleweapon|Aztech Relampago Med. Railgun': e('R3R pp.89, 91', 'Fires once every other Turn from 20 shots; recharges from an alternator and never draws vehicle battery power.'),
  'vehicleweapon|Aztech Xicohtencatl L. Railgun': e('R3R pp.89, 91', 'Fires once every other Turn from 20 shots; recharges from an alternator and never draws vehicle battery power.'),
  'vehicleweapon|Hydrostatic Pulse Bafflers': e('TWL pp.130-131', 'An explosive-compression pulse, armour-piercing against vehicles, Power −1 per metre; four range bands out to 70 m.'),
  'vehicleweapon|Snake-Spine Blade Arm': e('TWL pp.131-132', 'A 2 m segmented arm on a rigged system, run with Mechanical Tentacle Operations; one arm attacks at a time, grapple then strike; Strength 8.', 'By hand: the grapple and the arm\'s own Body 3, Armour 1.'),
  'vehicleweapon|Snake-Spine Hull Cutters': e('TWL pp.131-132', 'A 2 m segmented arm on a rigged system, run with Mechanical Tentacle Operations; one arm attacks at a time, grapple then strike; Strength 8.', 'By hand: the grapple and the arm\'s own Body 3, Armour 1.'),
  'vehicleweapon|Snake-Spine Whips (per arm)': e('TWL pp.131-132', 'A 2 m segmented arm on a rigged system, run with Mechanical Tentacle Operations; one arm attacks at a time, grapple then strike; Strength 8.', 'By hand: the grapple and the arm\'s own Body 3, Armour 1.'),
});

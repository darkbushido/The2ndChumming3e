/**
 * What each weapon accessory and vehicle modification does — at the table, and in this system · TODO 320. Pure.
 *
 * The maintainer, 2026-11-24: "the weapon and vehicle modifications don't have decent descriptions as to what they do in the
 * system." Ruled the same day: the text goes in each item's own description (packs-src, and owned copies by the 0.9.2
 * migration), shipped as a 0.9.2 fix.
 *
 * Each entry is a paraphrase of the book (never its wording) with the printed page, then what the system does with it.
 * The note is one `<div class="sr3e-mod-note">` APPENDED to the description: the existing text stays above it, because
 * `ItemMods.mountsOf` reads the "Mount:" line from there. `ModDescriptions.withNote` adds it once; a Level change that
 * replaces the description (`ModRatings.ratingChange`) carries it across (`keepNote`, which keeps every
 * `sr3e-*-note` — gear, ware, weapon and vehicle/Matrix notes too).
 *
 * Keyed `type|base name` (`ModRatings.baseName`: the "(Weapon)"/"(Vehicle)" tag and any level dropped). Pages checked against
 * the PDFs (SR3 = Core Rules; CC = Cannon Companion; M&M = Man & Machine; R3R = Rigger 3 Revised; TWL = Target: Wastelands;
 * SOTA64 = State of the Art 2064). France (FRA) is not in the library: its three entries say so rather than guess.
 */
import { ModRatings } from './mod-ratings.mjs';

export const NOTE_CLASS = 'sr3e-mod-note';
const NOTE_RE = new RegExp(`<div class="${NOTE_CLASS}">[\\s\\S]*?</div>`);
/** Any of the system's description notes: `sr3e-mod-note`, `-gear-`, `-ware-`, `-weapon-`, `-vm-`. */
const ANY_NOTE_RE = /<div class="(sr3e-[a-z]+-note)">[\s\S]*?<\/div>/g;

/* ── What the system does — shared wording ──────────────────────────────────────────────────────────────────────── */
const W_RC      = 'Automated: installed on a gun (🔧 list), its RC is added to the gun\'s recoil compensation in the fire dialog. By hand: the Concealability change (edit the gun).';
const W_DEPLOY  = 'Automated: installed on a gun, its RC is offered in the GM\'s target-number window while it is set up. By hand: the setup action and the Concealability change.';
const W_SMART   = 'Automated: installed on a gun, it switches the gun\'s smartgun system on, so the GM\'s target-number window pre-ticks Smartgun (−2) and full-auto walking wastes no rounds; ticking it unticks a laser sight. By hand: whether the shooter has a smartlink or smart goggles to receive it.';
const W_LASER   = 'Automated: installed on a gun, it switches the gun\'s laser sight on, pre-ticked in the GM\'s target-number window (−1); never together with Smartgun. By hand: whether the dot can be seen (range, smoke, rain).';
const W_MOUNT   = 'Automated: takes its weapon mount on the gun\'s 🔧 list (warned if the mount is already used); price, availability and Legality are tracked. By hand: everything it does at the table — the GM applies it.';
const W_NONE    = 'Automated: price, availability and Legality only. By hand: everything it does at the table — the GM applies it.';
const W_RECEIVER = 'Automated: none — it is the receiving end of a smartgun. By hand: the GM confirms the shooter wears it before allowing the gun\'s Smartgun tick.';
const V_NONE    = 'Automated: price, availability, CF, Load and design points (vehicle designer). By hand: everything it does at the table — the GM applies it.';
const V_MOUNT   = 'Automated: a weapon on the vehicle links to its mount (the weapon\'s Mount field); a firearm on it gets the mount\'s recoil handling in the fire dialog; external fixed mounts and turrets take −1 off the vehicle\'s Signature. By hand: an internal mount\'s or pop-up turret\'s −1 while deployed, and vehicle-weapon recoil (TODO 282).';

const V_SIDECAR = 'Automated: price and design points (vehicle designer). By hand: the Handling, Speed and Economy changes and the sidecar’s cargo space (edit the bike).';

const e = (book, does, sys) => ({ book, does, sys });

/* ── Weapon accessories (type gear) ─────────────────────────────────────────────────────────────────────────────── */
const WEAPON = {
  'Bipod':                 e('SR3 p.280', 'Under-barrel legs. RC 2, but only once set up (a Simple Action).', W_DEPLOY),
  'Tripod':                e('SR3 p.282', 'RC 6 once set up (a Simple Action); fire only from prone or sitting. Not concealable.', W_DEPLOY),
  'Gas Vent':              e('SR3 p.280; CC p.34 (level IV)', 'Barrel vents that bleed off recoil: RC equal to its level (II = 2, III = 3, IV = 4). Concealability −1 (level II) or −2 (III-IV). Permanent once fitted.', W_RC),
  'Shock Pads (RC':        e('SR3 p.281', 'RC 1 for a rigid stock on a rifle, assault rifle or shotgun, or a heavy weapon\'s hip brace.', W_RC),
  'Fore Grip':             e('CC p.34', 'RC 1 when held two-handed. SMGs, assault rifles and shotguns only (warned on other guns). Under mount, Concealability −1.', W_RC),
  'Hip Pad Bracing System': e('CC p.34, p.83', 'Lets a troll or other large shooter brace a heavy weapon on the hip; RC 1. Concealability −4.', W_RC),
  'Under Barrel Weight':   e('CC p.34', 'RC 1. Under mount, Concealability −1.', W_RC),
  'Stock (Rigid':          e('CC p.34', 'RC 1 for SMG-sized and smaller guns. Concealability −1.', W_RC),
  'Personalized Grip':     e('CC p.82', 'A grip fitted to one person: −1 recoil for them, nothing for anyone else.', 'Automated: none. By hand: the GM gives the fitted owner 1 extra RC (or −1 recoil) in the target-number window.'),
  'Gyro Mount':            e('SR3 p.280; CC p.34 (Max-Gyro, RC 7)', 'A worn harness that cancels recoil and movement modifiers up to its rating (5 standard, 6 deluxe, 7 Max-Gyro). Wearer gets +1 Ballistic and Impact, +4 to melee target numbers and only half the Combat Pool. Getting in takes 5 minutes; quick release is a Complex Action.', 'Automated: while carried (not in Storage) it halves the Combat Pool, adds +4 to the wearer\'s melee target numbers, and the GM\'s window offsets recoil and movement by its rating. By hand: the +1 armour and the time to strap in.'),
  'Laser Sight':           e('SR3 p.281', 'A visible dot: −1 to Firearms target numbers. Not with a smartlink. Top or under mount, Concealability −1.', W_LASER),
  'Laser Sight (Extended)': e('CC p.35', 'A laser sight with a longer reach (about 150 m by day, 500 m at night); still −1 and fails in mist, smoke or rain.', W_LASER),
  'Laser Sight, Low-Power': e('CC p.82', 'A gunsmith\'s low-power laser sight: the same −1, not with a smartlink.', W_LASER),
  'Smartlink level I':     e('SR3 p.281', 'An external smartgun system: −2 to Firearms target numbers once linked to smart goggles or a smartlink. Top or under mount, Concealability −2; moves between guns with an hour\'s work.', W_SMART),
  'Smartlink level II':    e('M&M pp.31-32', 'The Smartlink-2 external system: as a smartgun, plus called shots at +2 instead of +4 and −1 with linked grenade and rocket launchers — only with a Smartlink-2 receiver.', W_SMART + ' By hand: the Smartlink-2 extras (called-shot +2, launcher −1).'),
  'Smartgun, internal':    e('SR3 p.281', 'A smartgun system built into the gun (doubles the gun\'s cost if added later): −2 to Firearms target numbers once linked.', W_SMART),
  'Smartlink-2 Modification, Internal': e('M&M p.32', 'A Smartlink-2 system built into the gun (×1.5 the gun\'s cost).', W_SMART + ' By hand: the Smartlink-2 extras (called-shot +2, launcher −1).'),
  'Smart Goggles I':       e('SR3 p.281', 'Goggles that receive a smartgun\'s link and show the crosshairs and ammo count — the non-cyber way to use a smartgun.', W_RECEIVER),
  'Smart Goggles level I': e('SR3 p.281', 'Goggles that receive a smartgun\'s link and show the crosshairs and ammo count — the non-cyber way to use a smartgun.', W_RECEIVER),
  'Smart Goggles II':      e('M&M p.32', 'Smart goggles for Smartlink-2 guns. A partial (non-cyber) receiver drops the bonus to −1.', W_RECEIVER + ' A partial receiver is −1, not −2.'),
  'Smart Shades I':        e('SR3 p.281', 'Smart goggles built into mirrored sunglasses, at double the price.', W_RECEIVER),
  'Smart Shades II':       e('M&M p.32', 'Smartlink-2 goggles built into sunglasses, at double the price.', W_RECEIVER + ' A partial receiver is −1, not −2.'),
  'Pers. Safety Modification': e('M&M p.32', 'The safety stays on unless the gun touches a smartlink with a matching serial (Encryption 8).', W_NONE),
  'Imaging Scope':         e('SR3 p.280, p.110', 'A magnifying scope (1-3): each level moves the target one range band closer. Top mount, not with a smartlink, Concealability −1.', 'Automated: installed on a gun, its level moves the range band toward Short in the fire dialog (only the best device counts). By hand: the Concealability change.'),
  'Imaging Scope, Low-Light': e('SR3 p.280', 'A scope with low-light vision for its user. Top mount, Concealability −2.', 'Automated: takes its mount. By hand: the GM treats the shooter as having low-light vision for the visibility modifiers.'),
  'Imaging Scope, Thermographic': e('SR3 p.280', 'A scope with thermographic vision for its user. Top mount, Concealability −2.', 'Automated: takes its mount. By hand: the GM treats the shooter as having thermographic vision for the visibility modifiers.'),
  'Ultrasound Sight':      e('SR3 p.282', 'Halves (round up) the lighting and invisibility modifiers for the shooter. Top or under mount, Concealability −2.', 'Automated: takes its mount. By hand: the GM halves the visibility modifiers in the target-number window.'),
  'Ultrasound Goggles':    e('SR3 p.282', 'Goggles cabled to an ultrasound emitter; with the sight they halve lighting and invisibility modifiers.', W_NONE),
  'Ultrasound Shades':     e('SR3 p.282', 'Ultrasound goggles built into sunglasses.', W_NONE),
  'Silencer':              e('SR3 p.281', 'Muffles single-shot and semi-auto fire (not revolvers): +2 to notice the shot or find the shooter. Barrel mount, Concealability −2.', W_MOUNT),
  'Sound Suppresser':      e('SR3 p.281', 'The burst and full-auto version of a silencer: +2 to notice or locate. Replace every 300 rounds. Barrel mount, Concealability −2.', W_MOUNT),
  'Rangefinder':           e('CC p.33; M&M p.32', 'Feeds range to a smartlink: with Smartlink-2, −1 at long and −2 at extreme range; not with magnification.', W_MOUNT),
  'Concealable Holster':   e('SR3 p.280', 'A hidden pistol holster: +2 to the pistol\'s Concealability. A proper holster for Quick Draw.', 'Automated: the Quick Draw dialog asks whether the pistol is in a proper holster (+2 if not). By hand: the +2 Concealability.'),
  'Standard Holster':      e('CC p.33', 'An ordinary pistol holster — a proper holster for Quick Draw, no Concealability change.', 'Automated: the Quick Draw dialog asks whether the pistol is in a proper holster (+2 if not).'),
  'Quick Draw Holster (Conc.)': e('CC p.33', 'A concealable quick-draw holster: +2 Concealability, and a proper holster for Quick Draw (SR3 p.107).', 'Automated: the Quick Draw dialog asks whether the pistol is in a proper holster (+2 if not). By hand: the +2 Concealability.'),
  'Quick Draw Holster (Stand.)': e('CC p.33', 'A quick-draw holster: a proper holster for Quick Draw (SR3 p.107).', 'Automated: the Quick Draw dialog asks whether the pistol is in a proper holster (+2 if not).'),
  'Sling':                 e('CC p.34', 'Keeps an SMG, rifle or shotgun from being dropped.', W_NONE),
  'Flash Light (Standard)': e('CC p.35', 'Lights a narrow cone to 20 m: lit targets count as partial light; looking into it causes glare. Top or under, Concealability −1.', W_MOUNT),
  'Flash Light (Low-Light)': e('CC p.35', 'A red flashlight for low-light vision users. Top or under, Concealability −1.', W_MOUNT),
  'Flash Light (Infrared)': e('CC p.35', 'An infrared flashlight for thermographic vision users. Top or under, Concealability −1.', W_MOUNT),
  'Laser Designator':      e('CC p.35', 'Marks a target for seeker weapons; only thermographic vision sees it, and smoke counts double on the spotting test. Concealability −2.', W_MOUNT),
  'Laser Designator (Hand)': e('CC p.35', 'A hand-held laser designator (Concealability 8).', W_NONE),
  'Microwave Designator':  e('CC p.35', 'A hand-held microwave designator; chaff adds +4 to +12 to the spotting test.', W_NONE),
  'Radar Designator':      e('CC p.35', 'A tripod radar designator (a Complex Action to set up); chaff works as for microwave.', W_NONE),
  'Gun Cam':               e('CC p.35', 'Records what the gun is pointed at, to a recorder or a transmitter.', W_MOUNT),
  'Gun Cam Transmitter':   e('CC p.35', 'Sends the gun cam\'s picture out (Flux 2).', W_NONE),
  'Grapple Gun':           e('CC p.34; SR3 p.293', 'An under-barrel grapple gun for SMG-sized and larger guns, using the grapple gun rules. Concealability −1.', W_MOUNT),
  'Grenade Link':          e('CC p.32', 'Times mini-grenades from rangefinder data: scatter 1D6 instead of 3D6, and they burst in the phase fired.', W_NONE),
  'Biometric Safety':      e('CC p.32, p.81', 'A palm-print grip: the safety stays on for anyone but the owner (Encryption 8).', W_NONE),
  'Safe Target System (Beacon)': e('CC pp.33-34', 'Worn beacon for the Safe Target System. Its rating sets the test; Flux is rating −1, ECM applies.', W_NONE),
  'Safe Target System (Gun Mod.)': e('CC pp.33-34', 'Locks the safety when the gun points within 2 m of a friendly beacon: a Rating Test at TN 5, lower of gun and beacon rating.', W_NONE),
  'STS (Beacon)':          e('CC pp.33-34', 'Worn beacon for the Safe Target System. Its rating sets the test; Flux is rating −1, ECM applies.', W_NONE),
  'STS (Gun Mod.)':        e('CC pp.33-34', 'Locks the safety when the gun points within 2 m of a friendly beacon: a Rating Test at TN 5, lower of gun and beacon rating.', W_NONE),
  'Remote Trigger System': e('CC p.54', 'A BattleTac member fires a stationary gun remotely, indirectly, in the direction it faces.', W_NONE),
  'Custom Finish':         e('CC p.80', 'Cosmetic plating. No game effect.', W_NONE),
  'Embossing':             e('CC p.80', 'Cosmetic engraving. No game effect.', W_NONE),
  'Extended Clip':         e('CC p.81', 'More rounds in a clip weapon, to a maximum of 50.', 'Automated: price and Legality. By hand: raise the gun\'s ammunition capacity on its sheet.'),
  'Full-Auto':             e('CC p.82', 'Converts a burst-fire machine pistol or SMG to full-auto: it loses burst fire and takes +1 recoil when firing full-auto.', 'Automated: price and Legality. By hand: change the gun\'s fire modes and add the +1 recoil in the target-number window.'),
  'Remove Safety':         e('CC p.82', 'A ready gun fires on a tie in a surprise draw; a hard knock may set it off (GM\'s call).', W_NONE),
  'Remove Trigger':        e('CC p.82', 'The smartgun fires only through a smartlink.', W_NONE),
  'Sawed-Off Shotgun Barrel': e('CC p.83', 'A shortened shotgun: heavy-pistol ranges, less Power, choke 6 at most, +2 Concealability.', 'Automated: price and Legality. By hand: edit the gun\'s ranges, Damage and Concealability.'),
  'Secondary Weapon (trap)': e('CC p.81', 'Needs a biometric safety: a wrong palm print triggers spikes (6M), a shock (6S Stun) or a chemical. Resisted with Body.', W_NONE),
  'Voice Activation':      e('CC p.81', 'Needs an internal smartlink: the gun fires on a spoken phrase from a known voice. GM\'s call on the result.', W_NONE),
};

/* ── Vehicle modifications (type vehiclemod) ────────────────────────────────────────────────────────────────────── */
const armour = 'Automated: on a vehicle, it raises the vehicle\'s effective Armor (and Handling +1 per 6 points added); the stock figure stays the one you typed.';
const rated  = s => `Automated: on a vehicle, the vehicle uses the higher of its own ${s} and the mod's rating. The stock figure stays the one you typed.`;
const kit    = 'Weapon customization kit: lets a personal firearm of this kind go on a fixed mount or turret (pintle and ring mounts need none); a smartgun must be internal.';
const turret = 'A turret: an armoured, rotating weapon mount (a gunner inside, or remote for the "Remote" kinds). Recoil is halved, with no heavy-weapon double; Signature −1. Its size sets its hardpoints and Weapon Value. Anti-air turrets elevate to 75°; pop-up ones stay hidden until raised (a Complex Action) at one less Weapon Value.';

const VEHICLE = {
  'Vehicle Armor':         e('R3R p.131', '+1 Armor a level; every 6 points added worsen Handling by 1. Not on a Body 0 vehicle.', armour),
  'Concealed Armor':       e('R3R p.132', 'Armor hidden in the interior: +1 a point, +1 Handling per 6 points; takes cargo space; not with standard vehicle armor.', armour + ' By hand: the Perception Test to spot it.'),
  'Ablative Armor':        e('R3R p.131', 'Armor +2 a level, up to the vehicle\'s Body; levels are shot away as it is hit.', 'Automated: on a vehicle, it raises effective Armor by twice its level, capped at Body. By hand: lower its level as it is hit.'),
  'Advanced Drone Pilot':  e('R3R p.127', 'Raises a drone\'s Pilot above 1 (to 5 at most).', rated('Pilot')),
  'Autonavigation System': e('R3R pp.127-128', 'A self-driving system rated 1-4: its rating adds dice to driving tests; 2+ can drive itself (2 on easy terrain, 3 a set route, 4 plans its own). Bikes need gyro-stabilization.', rated('Autonav')),
  'Sensors':               e('R3R p.147', 'The vehicle\'s sensor suite, rated.', rated('Sensor')),
  'ECM':                   e('R3R p.143', 'Electronic countermeasures, rated.', rated('ECM')),
  'ECCM':                  e('R3R p.145', 'Electronic counter-countermeasures, rated.', rated('ECCM')),
  'Drive-by-Wire System':  e('R3R p.129', 'Computer steering: Handling −1 a level (to −3), and a one-time +10% split among Acceleration, Speed and Load.', 'Automated: on a vehicle, Handling (on- and off-road) improves by its level and the +10% split (the vehicle\'s split field) is applied; priced from the vehicle when installed.'),
  'Improved Suspension':   e('R3R p.129', 'Wheeled vehicles: on-road Handling −1 a level (to −2; a motorcycle\'s off-road too). Not with drive-by-wire.', 'Automated: on a vehicle, Handling improves by its level; priced from the vehicle when installed.'),
  'Improved Control Surfaces': e('R3R p.129', 'Watercraft: Handling −1 a level (to −2). Not with drive-by-wire.', 'Automated: on a vehicle, Handling improves by its level; priced from the vehicle when installed.'),
  'Off-Road Suspension':   e('R3R pp.129-130', 'Off-road Handling −1 and on-road +1 a level (to 2); Speed −15 once.', 'Automated: on a vehicle, both Handlings and Speed change; priced from the vehicle when installed.'),
  'Turbocharging/Superconductive Drive': e('R3R p.126', 'Speed +15, Acceleration +1 and Signature −1 a level. Not on (non-electric) aircraft.', 'Automated: on a vehicle, Speed, Acceleration and Signature change by its level; priced from the vehicle when installed. By hand: the Economy change.'),
  'Radar-Absorbent Materials': e('R3R p.134', 'Signature +1 a level (to +3).', 'Automated: on a vehicle, Signature rises by its level; priced when installed.'),
  'Thermal Baffles':       e('R3R p.135', 'Combustion engines: Signature +1 a level (to +2), and harder to see thermographically.', 'Automated: on a vehicle, Signature rises by its level; priced from the vehicle type. By hand: the thermographic Perception modifier.'),
  'Active Thermal Masking': e('R3R p.134', 'A coolant system: Signature +1 a level, only while it runs.', 'Automated: the bonus is shown on the vehicle, not applied. By hand: the GM adds it while it runs.'),
  'Noisemaker Dispenser':  e('R3R p.134', 'Boats and subs: a released noisemaker makes the vessel harder to detect for three turns.', 'Automated: shown on the vehicle as a note. By hand: the GM applies the modifier once it is released.'),
  'Nitrous Oxide Injectors': e('R3R p.126', 'Gasoline or diesel only: dice equal to its level on Accelerating tests, and a charge lets Speed reach 2.5× standard (slowing by Acceleration each turn after). Up to 20 charges.', V_NONE),
  'GridLink(TM) Power':    e('R3R pp.125-126', 'Ground vehicles: draws power from GridLink road coils.', V_NONE),
  'SunCell Power':         e('R3R p.126', 'Solar cells for electric engines (Body × 25 power an hour in clear sky, half when cloudy, none at night). Not motorcycles.', V_NONE),
  'Adjusted Controls':     e('R3R p.127', 'Controls sized for a dwarf, troll or other: anyone on the wrong-size controls takes +3 to driving tests (not when rigged).', V_NONE),
  'Cont. Manu. Contr.':    e('R3R pp.127-128', 'Contingency Maneuver Controls: ignore damage boxes equal to its rating when working out vehicle damage modifiers.', V_NONE),
  'Datajack Port':         e('R3R p.128; SR3 p.306', 'Lets anyone with a datajack drive through the virtual dashboard (+1 Reaction). Included in rigger adaptation.', V_NONE),
  'Bike Gyro-Stabilization Gear': e('R3R p.129', 'Lets a motorbike balance itself — needed for remote control and Autonav 2+.', V_NONE),
  'Rigger Adaptation':     e('R3R p.130; SR3 p.306', 'Lets a rigger with a VCR jump in: the Control Pool and full Reaction and Initiative bonuses. Includes a datajack port.', V_NONE),
  'Rem-Contr. Intr. Bod':  e('R3R p.130; SR3 p.306', 'Remote-control interface: a rigger can run the vehicle over a network; gives it Pilot 1 (needs Sensors 1+).', V_NONE),
  'APPS':                  e('R3R p.131', 'Advanced passenger protection: halves the Power of crash damage; a Strength (5) Test to get out. Not motorcycles.', V_NONE),
  'Crash Cages':           e('R3R p.132', '+6 dice for each occupant\'s crash Damage Resistance Test. Not motorcycles.', V_NONE),
  'Roll Bars':             e('R3R p.133', 'Protects occupants in a rollover (+3 dice on a hard-top; removes a rag-top\'s doubled penalty). Needed for roof turrets and ring mounts on civilian vehicles.', V_NONE),
  'Smart Armor System':    e('R3R p.133', 'Each hit may be staged down one more level (2D6 against TN 3, +1 a hit already taken).', V_NONE),
  'Gunnery Recoil Adjuster': e('R3R p.137', 'Negates 1 point of recoil a level on fixed mounts and turrets.', V_NONE),
  'Vehicle Gyro-Stabilization': e('R3R p.142', 'Gyros for weapons on fixed mounts and turrets: each level takes 1 off the combined recoil and movement modifiers (movement only on a vehicle with mechanical legs). Total over Body costs +1 Handling a point; at most Body × 2 levels; not with a gunnery recoil adjuster.', 'Automated: on a vehicle its level comes off a fixed-mount or turret weapon\'s recoil in the fire dialog, +1 Handling for each point of the total over Body, and warnings for Body × 2 and a recoil adjuster beside it. By hand: the movement half for a walker.'),
  'Launch Control System': e('R3R p.137', 'Fire one rocket or missile per Initiative Pass for each system fitted (medium on a firmpoint, heavy on a hardpoint).', V_NONE),
  'External Missile Mount': e('R3R pp.137-138', 'Carries up to Body missiles outside; Signature −1.', V_NONE),
  'Internal Missile Mount': e('R3R pp.137-138', 'Missiles carried inside, armoured; a Complex Action to arm (Signature −1 while armed).', V_NONE),
  'Smartlink-I':           e('R3R p.139', 'Gives a smartlinked gunner the smartlink bonus with smartguns on fixed mounts and turrets (as smart goggles without the cyberware).', V_NONE),
  'Smartlink-II':          e('R3R p.139', 'The Smartlink-2 version of the vehicle smartlink kit.', V_NONE),
  'Autosoft Interpretation': e('R3R p.142', 'Chip ports (equal to Pilot) that let a drone run autosofts, each no higher than its Pilot.', V_NONE),
  'BattleTac FDDM Receiver': e('R3R p.142', 'Drones share targeting data and can fire indirectly at targets out of sight (SR3 p.99).', V_NONE),
  'BattleTac IVIS Receiver': e('R3R pp.142-143', 'Puts a drone on a BattleTac IVIS network (Comprehension dice or an IVIS Pool).', V_NONE),
  'ECD':                   e('R3R p.145', 'Electronic counter-deception: defeats electronic deception, rated.', V_NONE),
  'ED':                    e('R3R p.145', 'Electronic deception: feeds enemy sensors false range, position and heading, rated.', V_NONE),
  'Electronics Port':      e('R3R p.145', 'Ties radios, cameras and decks into the vehicle\'s power and computer.', V_NONE),
  'Power Amplifier':       e('R3R pp.146-147', 'Raises the Flux of sensors, ECM, ECCM or a remote-control deck (to 10).', V_NONE),
  'Remote-Control Encryption': e('R3R p.147', 'Encrypts the drone network; the network uses its lowest module\'s rating.', V_NONE),
  'Retransmission Unit':   e('R3R p.147', 'Relays a deck\'s commands to extend its range; helps against jamming.', V_NONE),
  'Amphibious Package':    e('R3R p.149', 'Level 1 swims on its wheels (15 m a turn, +2 Handling); 2 a propeller (Speed 30); 3 water jets (Speed 45).', V_NONE),
  'Anti-Theft System':     e('R3R pp.149-150', 'Raises the vehicle\'s maglocks and security to its rating (2 standard, to 10).', V_NONE),
  'Electric Shock System': e('R3R p.150', 'Anti-theft option: shocks an intruder (as a Super Shock taser).', V_NONE),
  'Proximity Alert':       e('R3R p.150', 'Anti-theft option: warns when someone approaches (needs sensors).', V_NONE),
  'Ejection Seat':         e('R3R p.151', 'A bucket seat with a rocket and parasail; the reinforced one is for big metahumans.', V_NONE),
  'Photovoltaic Chameleon Paint': e('R3R p.153', 'Changes colour and pattern on command (a Complex Action at least). Not camouflage.', V_NONE),
  'Bench Seat':            e('R3R pp.153-154', 'Seats two (three squeezed).', V_NONE),
  'Bucket Seat':           e('R3R pp.153-154', 'One seat.', V_NONE),
  'Folding Bench Seat':    e('R3R pp.153-154', 'A bench that folds away for 4 CF of cargo.', V_NONE),
  'Small Sidecar':         e('R3R p.154', 'Motorcycle sidecar: Handling +1, 6 CF, Speed −15, Economy −10%.', V_SIDECAR),
  'Medium Sidecar':        e('R3R p.154', 'Motorcycle sidecar: Handling +1, 8 CF, Speed −15, Economy −10%.', V_SIDECAR),
  'Large Sidecar':         e('R3R p.154', 'Motorcycle sidecar: Handling +2, 12 CF, Speed −15, Economy −10%.', V_SIDECAR),
  'Medium-Range Infared':  e('R3R p.154', 'An infrared spotlight to 600 m, lighting targets for low-light and thermographic vision only.', V_NONE),
  'White-Light':           e('R3R p.154', 'A white spotlight to 600 m.', V_NONE),
  'Valkyrie Module':       e('R3R p.155', 'A one-patient teleoperated medical module (rigger adaptation, remote control, uplink and Pilot 5 included).', V_NONE),
  'Library Transponder Chip': e('R3R p.100', 'Keeps changing the transponder code so the vehicle cannot be traced by it alone.', V_NONE),
  'Morphing License Plate': e('R3R p.100', 'A plate that changes its number on command (a Complex Action); Perception (8) to spot within 5 m.', V_NONE),
  'Pistol Customization Kit': e('R3R p.136', kit, V_NONE),
  'Submachinegun Cust. Kit': e('R3R p.136', kit, V_NONE),
  'Rifle Customization Kit': e('R3R p.136', kit, V_NONE),
  'Shotgun Customization Kit': e('R3R p.136', kit, V_NONE),
  'Grenade Launcher Cust.Kit': e('R3R p.136', kit, V_NONE),
  'LMG Customization Kit': e('R3R p.136', kit, V_NONE),
  'MMG Customization Kit': e('R3R p.136', kit, V_NONE),
  'HMG Customization Kit': e('R3R p.136', kit, V_NONE),
  'Assault Cannon Cust. Kit': e('R3R p.136', kit, V_NONE),
  'External Firmpoint':    e('R3R pp.136-137; SR3 p.312', 'A fixed mount for an LMG or smaller (1 point; hardpoints and firmpoints total no more than Body). Recoil halved, no heavy double; Signature −1.', V_MOUNT),
  'External Hardpoint':    e('R3R pp.136-137; SR3 p.312', 'A fixed mount for heavy and vehicle weapons (2 points). Recoil halved, no heavy double; Signature −1.', V_MOUNT),
  'Internal Firmpoint':    e('R3R pp.136-137; SR3 p.312', 'A hidden fixed mount for an LMG or smaller; a Complex Action to extend, Signature −1 while out.', V_MOUNT),
  'Internal Hardpoint':    e('R3R pp.136-137; SR3 p.312', 'A hidden fixed mount for heavy weapons; a Complex Action to extend, Signature −1 while out.', V_MOUNT),
  'Pintle Mount':          e('R3R p.138; SR3 p.312', 'A swivel mount for a firmpoint-sized weapon (counts as a firmpoint): RC 2; not remote-controlled.', V_MOUNT),
  'Ring Mount':            e('R3R pp.138-139', 'A full-circle mount for an LMG or man-portable heavy weapon (counts as a hardpoint): RC 6; open tops need roll bars; a helicopter door gun.', V_MOUNT),
  'Mini-Turret':           e('R3R pp.140-141; SR3 p.312', turret, V_MOUNT),
  'Small Turret':          e('R3R pp.140-141; SR3 p.312', turret, V_MOUNT),
  'Enhanced Sensors':      e('SOTA64 p.39', 'Raises sensor magnification (Sensor × 500) and adds audio; vision upgrades allowed up to the Sensor rating.', V_NONE),
  'Artic':                 e('TWL p.132', 'Arctic/desert adaptation for an existing vehicle: no extra Stress in that climate, but double maintenance for months spent there.', V_NONE),
  'Ski-Skids':             e('TWL p.133', 'Aircraft skis for ice and snow landings; they do not retract.', V_NONE),
  'Lure Ammo AM-56':       e('FRA p.141', 'From the France sourcebook, which is not in the maintainer\'s library — description not checked.', V_NONE),
  'VAUBAN Missile A.T.':   e('FRA p.141', 'From the France sourcebook, which is not in the maintainer\'s library — description not checked.', V_NONE),
  'VAUBAN Vehicle A.T.':   e('FRA p.141', 'From the France sourcebook, which is not in the maintainer\'s library — description not checked.', V_NONE),
};
// Turret family — every size, anti-air, pop-up and remote kind shares one description.
for (const n of ['Medium Turret', 'Medium Turret(Anti-Air)', 'Medium Turret(Pop-Up)', 'Mini-Turret(Anti-Air)', 'Mini-Turret(Pop-Up)',
  'Small Turret(Anti-Air)', 'Small Turret(Pop-Up)', 'Large Turret', 'Large Turret(Anti-Air)', 'Extra-large Turret', 'Extra-large Turret(Anti-Air)']) {
  VEHICLE[n] = e('R3R pp.140-141', turret, V_MOUNT);
}
for (const n of ['Remote Micro Turret', 'Remote Mini Turret', 'Remote Small Turret', 'Remote Medium Turret', 'Remote Large Turret', 'Remote Ex-Large Turret']) {
  for (const v of ['', '(Anti-Air)', '(Pop-Up)']) VEHICLE[n + v] = e('R3R pp.141-142', turret, V_MOUNT);
}
for (const n of ['Adjusted Controls(Dwarf)', 'Adjusted Controls(Troll)', 'Adjusted Controls(Other)']) VEHICLE[n] = VEHICLE['Adjusted Controls'];
for (const n of ['Ejection Seat(Standard)', 'Ejection Seat(Reinforced)']) VEHICLE[n] = VEHICLE['Ejection Seat'];
for (const n of ['Launch Control System(Heavy)', 'Launch Control System(Medium)']) VEHICLE[n] = VEHICLE['Launch Control System'];
VEHICLE['Datajack Port(Motorcycles)'] = VEHICLE['Datajack Port'];
VEHICLE['Ring Mount(Door Mount)'] = VEHICLE['Ring Mount'];

export const MOD_DESCRIPTIONS = {};
for (const [k, v] of Object.entries(WEAPON)) MOD_DESCRIPTIONS[`gear|${k}`] = v;
for (const [k, v] of Object.entries(VEHICLE)) MOD_DESCRIPTIONS[`vehiclemod|${k}`] = v;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const ModDescriptions = {
  MOD_DESCRIPTIONS, NOTE_CLASS,

  key(item) { return `${item?.type}|${ModRatings.baseName(item?.name)}`; },

  /** The entry for this item, or null. A smart-shades / goggles price variant ("(Cost 6000¥)") matches its family. */
  entryOf(item) {
    // Gear counts only as a weapon accessory: SR3's plain Grapple Gun shares a name with CC's under-barrel one.
    if (item?.type === 'gear' && item?.system?.modFor !== 'weapon') return null;
    if (item?.type !== 'gear' && item?.type !== 'vehiclemod') return null;
    const k = ModDescriptions.key(item);
    return MOD_DESCRIPTIONS[k] ?? MOD_DESCRIPTIONS[k.replace(/\s*\(Cost [^)]*\)\s*$/, '')] ?? null;
  },

  /** The note's HTML. */
  noteFor(entry) {
    return `<div class="${NOTE_CLASS}"><p><strong>At the table</strong> (${esc(entry.book)}): ${esc(entry.does)}</p>`
      + `<p><strong>In this system:</strong> ${esc(entry.sys)}</p></div>`;
  },

  hasNote(desc) { return NOTE_RE.test(String(desc ?? '')); },

  /** The description with this item's note appended (or the stale one replaced). Unchanged when there is no entry. */
  withNote(item, desc = item?.system?.description) {
    const entry = ModDescriptions.entryOf(item);
    const text = String(desc ?? '');
    if (!entry) return text;
    const note = ModDescriptions.noteFor(entry);
    return ModDescriptions.hasNote(text) ? text.replace(NOTE_RE, note) : (text ? `${text}\n${note}` : note);
  },

  /**
   * The migration's delta: `{ 'system.description': … }` when the item has an entry and NO note yet; else null.
   * Fills only — a note already there (even one a GM edited) is left alone. Idempotent.
   */
  fillDelta(item) {
    if (!ModDescriptions.entryOf(item) || ModDescriptions.hasNote(item?.system?.description)) return null;
    return { 'system.description': ModDescriptions.withNote(item) };
  },

  /**
   * A Level change replaced the description: carry the system's notes across from the old one — every
   * `sr3e-*-note`, not only the mod note (TODO 353: a gear item lost its "At the table" note). A note the new
   * text already has is not added twice.
   */
  keepNote(oldDesc, newDesc) {
    let out = newDesc;
    for (const [note, cls] of String(oldDesc ?? '').matchAll(ANY_NOTE_RE)) {
      if (String(out ?? '').includes(`class="${cls}"`)) continue;
      out = out ? `${out}\n${note}` : note;
    }
    return out;
  },
};

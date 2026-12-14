/**
 * The per-skill lines of `skill-descriptions.mjs` (TODO 377), keyed category → skill name. Our own words, printed pages.
 * TSS (a fan publication) and Target: Wastelands are not readable here, and Artisan, Performance and Forgery have no page.
 */

const br = (what, page = 'SR3 p.85, p.95') =>
  `Building and repairing ${what}; assumes the tools, parts and time. New designs also need theory or a blueprint. Intelligence; specialise by type. (${page})`;
const drive = (what, def, page) =>
  `Operating ${what}. Rolled for driving, handling and crash tests. Reaction; specialise by vehicle type or Remote Operations. Defaults to ${def}. (SR3 p.${page})`;
const gun = (what, attr, page, extra = '') =>
  `${what} Rolled for attack tests. ${attr}; specialise by weapon type.${extra} (SR3 p.${page})`;
const offHand = (weapon, attr) =>
  `A second ${weapon} in the off hand: half its dice, rounded down, join the primary weapon’s attack. ${attr}; specialise by weapon type. (CC p.96)`;
const ma = what =>
  `Martial art, replacing Unarmed Combat: ${what} Rolled for melee attack and defence (Combat Pool). Strength; no specialisations; maneuvers are bought separately. (CC p.86-92)`;
const rig = what => `Operating ${what}. Reaction; specialise by vehicle type or Remote Operations. (R3 p.24)`;

const AIKIDO = ma('a defensive style, good at throws and subduing, weaker on the attack.');
const ARNIS = ma('Filipino stick and knife art whose maneuvers can carry to Clubs or Edged Weapons; weaker charging.');
const BRAWL = ma('plain street fighting, with no style bonuses or penalties.');
const CAPOEIRA = ma('kicks and sweeps, stronger on kick attacks and ground fighting; poor in tight spaces.');
const MUAY = ma('a kick-heavy style; poor in tight spaces.');
const KARATE = ma('hard strikes and blocks, good at all-out attack or defence; poor at subduing.');
const KUNGFU = ma('strikes that make knockdown harder to resist, with maneuvers that can carry to Pole Arms or Edged Weapons; poor at subduing and Full Defense.');
const TKD = ma('flying kicks that combine with several combat options; weaker at Called Shots.');
const TAICHI = ma('quicker focus maneuvers; weaker charging.');

export const SKILL_TEXT = {
  'Combat skills': {
    'Assault Rifles':    gun('All multi-fire-mode rifles.', 'Quickness', 85),
    'Clubs':             gun('Short blunt weapons under 1 m, including improvised ones.', 'Strength', 85),
    'Cyber Implant Combat': gun('Fighting with combat cyberware.', 'Strength', 85, ' Defaults to Unarmed Combat.'),
    'Edged Weapons':     gun('Blades and points under 1 m.', 'Strength', 86),
    'Gunnery':           gun('Vehicle-mounted weapons, manual or sensor-aided.', 'Intelligence', 86),
    'Heavy Weapons':     gun('Weapons bigger than an assault rifle, not in a vehicle.', 'Strength', 86),
    'Laser Weapons':     gun('Laser weapons.', 'Quickness', 86),
    'Launch Weapons':    `Missiles, rockets, grenade launchers and mortars (not vehicle-mounted). Rolled for attack tests. Intelligence; specialise in a missile or rocket type, Grenade Launchers or Spotter. (SR3 p.86)`,
    'Pistols':           gun('Hold-outs, light and heavy pistols and tasers.', 'Quickness', 86),
    'Pole Arms':         gun('Melee weapons longer than 1 m.', 'Strength', 86),
    'Projectile Weapons': `Bows, crossbows and other muscle-powered shooters. Rolled for attack tests. Strength; specialise in pull-bows or crossbows. (SR3 p.86)`,
    'Rifles':            gun('Sporting and sniper rifles.', 'Quickness', 86),
    'Shotguns':          gun('All shotguns.', 'Quickness', 86),
    'Spray Weapons':     `Sprayers of foam or semi-liquids, flame-throwers included. Rolled for attack tests. Strength; Firehose, Flame-thrower, Spray Tank. Defaults to Heavy Weapons. (CC p.105)`,
    'Submachine Guns':   gun('Light automatic and semi-automatic guns.', 'Quickness', 86),
    'Throwing Weapons':  gun('Anything thrown, grenades and knives included.', 'Strength', 86),
    'Unarmed Combat':    `Fighting bare-handed. Rolled for melee attack and defence. Strength; Subduing, a martial technique or a body part. (SR3 p.86)`,
    'Underwater Combat': `Fighting underwater. Strength; Unarmed Attack or Armed Attack. (SR3 p.86)`,
    'Whips':             gun('Whips and anything used as one.', 'Quickness', 86),
    'Off-Hand Clubs': offHand('club', 'Strength'),
    'Off-Hand Cyber-Implant Combat': offHand('cyber-implant weapon', 'Strength'),
    'Off-Hand Edged Weapons': offHand('edged weapon', 'Strength'),
    'Off-Hand Whips': offHand('whip', 'Quickness'),
  },
  'Physical skills': {
    'Athletics':   `Hard physical activity: running, climbing, jumping, lifting, swimming, escaping. Body; specialise in one of those or a sport. (SR3 p.87)`,
    'Diving':      `Underwater swimming and scuba gear. Body; Deep-water or Mixed-gas Diving. (SR3 p.87)`,
    'Parachuting': `A controlled jump: one test for deployment, accuracy and landing. Body; Standard, HALO or Low-Altitude. (CC p.102-105)`,
    'Stealth':     `Sneaking, hiding, tailing, sleight of hand and camouflage; usually an Open Test that sets the searchers' target. Quickness; Alertness, Hiding, Sneaking, Theft. (SR3 p.87, p.95)`,
  },
  'Social skills': {
    'Acting':       `Playing a part convincingly. Charisma. (TSS p.13, not checked)`,
    'Artisan':      `Making works of craft or art. Charisma.`,
    'Etiquette':    `Fitting into a subculture and knowing who matters in it. Rolled when dealing with its people. Charisma; specialise by subculture. (SR3 p.87, p.94)`,
    'Hypnotism':    `Putting a willing or unwary subject into a suggestible state. Willpower. (TSS p.17, not checked)`,
    'Instruction':  `Teaching someone else more efficiently. Charisma; specialise by subject. (SR3 p.87, p.95)`,
    'Interrogation': `Getting information from the unwilling. Open Test the victim must beat with Willpower. Charisma; Verbal, Lie Detector, Torture, Drugs and others. (SR3 p.87, p.92)`,
    'Intimidation': `Making people act out of fear. Open Test resisted with Willpower. Charisma; Physical or Mental. (SR3 p.87, p.92)`,
    'Leadership':   `Getting others to follow by example and authority; the target's Intelligence is the target number. Charisma; Political, Military, Commercial, Strategy, Tactics, Morale. (SR3 p.87, p.92)`,
    'Legerdemain':  `Sleight of hand and palming. Quickness. (TSS p.13, not checked)`,
    'Negotiation':  `Bargaining or fast talk, against the other side's Intelligence. Charisma; Bargain, Bribe, Con, Fast Talk. (SR3 p.88, p.92)`,
    'Performance':  `Entertaining an audience. Charisma.`,
  },
  'Technical skills': {
    'Biotech':     `Basic medicine and first aid, at a paramedic's level. Intelligence; First Aid, Extended Care, Surgery, Cybertechnology Implantation and others. (SR3 p.88)`,
    'Computer':    `Using and understanding computers and programming; needed to jack into the Matrix. Intelligence; Hardware, Decking, Programming, Cybernetics. (SR3 p.88)`,
    'Demolitions': `Preparing and placing explosives. Intelligence; Commercial, Plastic or Improvised Explosives. (SR3 p.88)`,
    'Disguise':    `Changing someone's appearance with prosthetics, make-up and wigs (hiding is Stealth). Intelligence; Cosmetic, Theatrical, Trideo. (SOTA 2063 p.104)`,
    'Electronics': `Using and understanding electronic devices, maglocks included. Intelligence; Maglocks, Electronic Warfare, Control Systems, Diagnostics and others. (SR3 p.88)`,
    'Forgery':     `Producing convincing fake documents, signatures and objects. Intelligence.`,
    'Lock Picking': `Opening mechanical locks with tools; only helps Electronics on mixed locks. Quickness; by lock type. (SOTA 2063 p.104)`,
    'Small Unit Tactics': `Reading a fight and passing orders at the end of a Combat Turn to raise teammates' Initiative; can help set up an ambush. Intelligence; BattleTac, Vehicle or Matrix Tactics. (CC p.105-106)`,
  },
  'Vehicle skills': {
    'Bike':           drive('motorcycles, trikes and sidecar bikes', 'Reaction', 88),
    'Car':            drive('vehicles with four or more wheels', 'Reaction', 89),
    'Hovercraft':     drive('hovercraft', 'Reaction', 89),
    'LTA Aircraft':   drive('blimps and zeppelins', 'other aircraft skills', 89),
    'Motorboat':      drive('motorised watercraft', 'Ship', 89),
    'Rotor Aircraft': drive('rotor and tilt-rotor aircraft', 'other aircraft skills', 89),
    'Sailboat':       drive('sailing craft', 'Reaction', 89),
    'Ship':           drive('large surface ships', 'Motorboat', 89),
    'Submarine':      drive('underwater craft', 'Reaction', 89),
    'Vector Thrust Aircraft': drive('vectored-thrust aircraft, thunderbirds included', 'other aircraft skills', 89),
    'Fixed-Wing Aircraft':    drive('fixed- and swing-wing aircraft and gliders', 'other aircraft skills', 89),
    'Mechanical Arm Operation': `Working articulated arms and limbs; also caps other skills used through an arm. Reaction; defaults to Walkers. (R3 p.24)`,
    'Semiballistic':  rig('rocket-boosted semiballistic craft'),
    'Suborbital':     rig('suborbital aircraft'),
    'Tracks':         rig('tracked ground vehicles'),
    'Walkers':        rig('legged vehicles and drones'),
  },
  'Magical skills': {
    'Aura Reading': `Reading information from auras, astral forms and signatures; can complement Assensing. Intelligence; Auras, Signatures, Sorcery, Conjuring. No defaulting. (SR3 p.86)`,
    'Sorcery':      `Controlling magical energy, mostly as spells; needs Magic. Willpower; Spellcasting, Spell Defense, Dispelling, Astral Combat or a spell category. No defaulting. (SR3 p.87)`,
    'Conjuring':    `Calling and banishing spirits; needs Magic. Willpower; Summoning, Banishing, Controlling. No defaulting. (SR3 p.87)`,
    'Centering':    `An initiate's technique: a creative skill steadies a magical test, Drain or penalties; rating capped by that skill. Willpower; no defaulting. (MitS p.30, p.72)`,
    'Divining':     `An initiate's divination through a fortune-telling skill, which caps its rating. Willpower. (MitS p.30, p.74)`,
    'Enchanting':   `Awakened-only making of magical materials and foci. Willpower; Alchemy, Artificing. (MitS p.39)`,
  },
  'Build/Repair skills': {
    'Armor B/R':                br('armour and shields, including design and assessment', 'CC p.104-105'),
    'Assault Rifles B/R':       br('assault rifles'),
    'Bike B/R':                 br('motorcycles'),
    'Car B/R':                  br('cars and trucks'),
    'Clubs Weapons B/R':        br('clubs'),
    'Computer B/R':             br('computers and cyberdecks'),
    'Cyber Implant Weapons B/R': br('implant weapons'),
    'Diving B/R':               br('diving gear'),
    'Edged Weapons B/R':        br('bladed weapons'),
    'Electronics B/R':          br('electronic devices'),
    'Fixed Wing Aircraft B/R':  br('fixed-wing aircraft'),
    'Gunnery B/R':              br('vehicle weapons and mounts'),
    'Handyman':                 `General household and field repairs. (TSS p.14, not checked)`,
    'Heavy Weapons B/R':        br('heavy weapons'),
    'Hovercraft B/R':           br('hovercraft'),
    'Laser Weapons B/R':        br('laser weapons'),
    'Launch Weapons B/R':       br('missile and grenade launchers'),
    'LTA Aircraft B/R':         br('blimps and zeppelins'),
    'Motorboat B/R':            br('motorboats'),
    'Pistols B/R':              br('pistols and tasers'),
    'Pole Arms/Staffs B/R':     br('pole arms and staffs'),
    'Projectile Weapons B/R':   br('bows and crossbows'),
    'Rifles B/R':               br('rifles'),
    'Rotor Aircraft B/R':       br('rotor aircraft'),
    'Sailboat B/R':             br('sailing craft'),
    'Ship B/R':                 br('ships'),
    'Shotguns B/R':             br('shotguns'),
    'Spray Weapons B/R':        br('sprayers and flame-throwers'),
    'Submachine Guns B/R':      br('submachine guns'),
    'Submarine B/R':            br('submarines'),
    'Throwing Weapons B/R':     br('throwing weapons'),
    'Vector Thrust Aircraft B/R': br('vectored-thrust aircraft'),
    'Whips B/R':                br('whips'),
  },
  'Martial Arts': {
    'MA:Aikido': AIKIDO, 'MA:Jujitsu': AIKIDO, 'MA:Juijitsu': AIKIDO, 'MA:Sambo': AIKIDO,
    'MA:Arnis De Mano': ARNIS, 'MA:Escrima': ARNIS, 'MA:Kali': ARNIS,
    'MA:Brawling': BRAWL, 'MA:Boxing': BRAWL, 'MA:Pitfighting': BRAWL,
    'MA:Capoeira': CAPOEIRA, 'MA:Carromeleg': ma('the elven form of Capoeira: kicks and sweeps; poor in tight spaces.'),
    'MA:Muay Thai': MUAY, 'MA:Kickboxing': MUAY, 'MA:Kick Boxing': MUAY, 'MA:Savate': MUAY,
    'MA:Karate': KARATE, 'MA:Kenpo': KARATE,
    'MA:Kung Fu': KUNGFU, 'MA:Hwarang-do': KUNGFU, 'MA:Wushu': KUNGFU,
    'MA:Tae Kwon Do': TKD, 'MA:Hapkido': TKD,
    "MA:Tai Chi Ch'uan": TAICHI, 'MA:Tai Chi Wu': TAICHI, 'MA:Tai Chi Chen': TAICHI,
    'MA:Ninjutsu':      ma('a stealth and weapons art taught by clans, with maneuvers that carry to several melee skills.'),
    'MA:Pentjak-Silat': ma('weapons and vital points, good at Called Shots; poor at subduing.'),
    'MA:Wildcat':       ma('a special-forces blend, good at Called Shots and very poor at subduing.'),
  },
  'Matrix skills': {
    'Computer':    `Understanding and using virtual technology and networks; needed to enter the Matrix. Intelligence; Cybernetics, Decking, Hardware. (MDF p.11)`,
    'Cybercombat': `Attacking icons, with damage set by the Attack utility. Intelligence; specialise by target (Agent, Persona, Device). Defaults to Computer. (MDF p.11)`,
    'Hacking':     `Illegal or closely watched Matrix actions, opposed by the host; doing them without it raises Overwatch. Intelligence; specialise by node or device. (MDF p.11)`,
    'Programming': `Writing skillsofts, utilities and agents, changing programs, cleaning worms. Intelligence; specialise by language. (MDF p.11)`,
  },
  'Background knowledge': {
    'Talismongering': `Enchanting's theory, open to mundanes: finding and preparing materials, fetishes and ritual goods. Intelligence. (MitS p.39-40)`,
  },
  'Interests': {
    'Astrology': `Reading the stars; can serve as a fortune-telling skill for divination. Intelligence; Western, Chinese, Vedic and other traditions. (SOTA 2063 p.53)`,
  },
  '6th World knowledge': {
    'Dowsing': `Locating or reading things with an implement; a divination skill that can also complement Sensing. Intelligence; by implement. (SOTA 2063 p.53)`,
  },
  'Academic skills': {
    'Civil Engineering': `Planning tunnels and structures and spotting weak points; complements Demolitions. Intelligence; by kind of construction. (SOTA 2063 p.104)`,
    'Security Design':   `Designing, installing and second-guessing security layouts; can complement Perception. Intelligence; by kind of site. (SOTA 2063 p.104)`,
  },
  'Street knowledge': {
    'Security Companies': `How security providers operate and what to expect from them. Intelligence; specialise by company. (SOTA 2063 p.104)`,
  },
  'Survival knowledge': {
    'Navigation': `Finding your way by map, sky and instruments. Intelligence. (Target: Wastelands p.105, not checked)`,
  },
  'Survival skills': {
    'Riding':              `Riding and handling mounts. Reaction. (TSS p.17, not checked)`,
    'Wilderness Survival': `Staying alive in the wild: shelter, water, food. Willpower. (Target: Wastelands p.105, not checked)`,
  },
};

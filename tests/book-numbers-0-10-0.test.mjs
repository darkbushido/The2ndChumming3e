/**
 * The 0.10.0 printed numbers (`scripts/data/book-numbers-0-10-0.mjs`): the packs carry the figure on the page, and the
 * world migration corrects an owned copy that still holds the old shipped one, leaving a GM's own.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { BookNumbers0100, generated } from '../scripts/data/book-numbers-0-10-0.mjs';
import { PAGE_ROWS } from '../scripts/data/book-pages-0-10-0.mjs';
import { VmDescriptions } from '../scripts/data/vehicle-matrix-descriptions.mjs';
import { WareDescriptions } from '../scripts/data/ware-descriptions.mjs';
import { describeSpell } from '../scripts/data/spell-descriptions.mjs';
import { MOD_RATING_TABLE } from '../scripts/data/mod-rating-table.mjs';

export const name = 'book-numbers-0-10-0';

const PACKS = new URL('../packs-src/', import.meta.url);

/** Two documents of one name, the plain implant and the retractable one, told apart by category: [pack, name, plain, retractable]. */
const PAIRS = [
  ['sr3e-mm-melee', 'Fangs', [5000, '4/48hrs'], [8000, '5/48hrs']],
  ['sr3e-mm-melee', 'Horn Implants', [12000, '4/48hrs'], [16000, '5/48hrs']],
  ['sr3e-sr3-melee', 'Spur', [7000, '3/72hrs'], [11500, '5/72hrs']],
  ['sr3e-sr3-melee', 'Hand Blade', [7500, '6/5days'], [10000, '6/5days']],
];

/** What the printed page says, one line per document: [pack, name, { field under system: value }]. */
const PRINTED = [
  // SR3 pp.278-279: the gun's own row, over the Firing Mode Table
  ['sr3e-sr3-firearms', 'Ares Viper Slivergun', { 'mode': 'SA/BF' }],
  ['sr3e-sr3-firearms', 'AK-97 SMG/Carbine', { 'mode': 'SA/BF/FA' }],
  ['sr3e-sr3-firearms', 'Heckler & Koch HK227', { 'mode': 'SA/BF/FA' }],
  ['sr3e-sr3-firearms', 'Ingram Smartgun Mod. 20t', { 'mode': 'BF/FA' }],
  ['sr3e-sr3-firearms', 'Uzi III', { 'mode': 'BF' }],
  ['sr3e-sr3-firearms', 'Ingram Valiant', { 'mode': 'BF/FA' }],
  ['sr3e-sr3-firearms', 'Defiance Super Shock', { 'mode': 'SA' }],
  ['sr3e-cc-ammunition', 'Flare Rnds (1)', { 'cost': 2.5 }],   // a tenth of the box of ten, CC pp.38-39
  ['sr3e-cc-ammunition', 'Glazer Rnds (1)', { 'cost': 7.5 }],   // a tenth of the box of ten, CC pp.38-39
  ['sr3e-cc-ammunition', 'Stun Rnds (1)', { 'cost': 2.5 }],   // a tenth of the box of ten, CC pp.38-39
  // Cyber-melee weapons carry the implant's printed price (SR3 p.302; M&M pp.17, 32, 42-43). The same-named pairs are checked below.
  ['sr3e-mm-melee', 'Oral Dart', { 'cost': 3600, 'availability': '6/1wk', 'streetIndex': '2' }],
  ['sr3e-mm-melee', 'Oral Gun', { 'cost': 5600, 'availability': '6/72hrs', 'streetIndex': '3' }],
  ['sr3e-mm-melee', 'Oral Slasher', { 'cost': 10500, 'availability': '8/1wk', 'streetIndex': '2.5' }],
  ['sr3e-mm-melee', 'Retract. Climbing Claws', { 'cost': 10000, 'availability': '5/72hrs', 'streetIndex': '1.5' }],
  ['sr3e-mm-melee', 'Shock Hand', { 'cost': 1300, 'availability': '6/4days', 'streetIndex': '2' }],
  ['sr3e-mm-melee', 'Venom Sack', { 'cost': 500, 'availability': '4/48hrs', 'streetIndex': '2' }],
  ['sr3e-sr3-melee', 'Hand Razors', { 'cost': 4500, 'availability': '3/72hrs', 'streetIndex': '1' }],
  ['sr3e-sr3-melee', 'H.Razor', { 'cost': 9000, 'availability': '5/72hrs', 'streetIndex': '1' }],
  ['sr3e-sr3-melee', 'Razors(CYB)  1', { 'cost': 8500, 'availability': '6/72hrs', 'streetIndex': '1' }],
  // Matrix Defragged v2 p.35
  ['sr3e-mdf-cyberdecks', 'Fuchi CDT-1000', { 'attributes.memory.total': 1500 }],
  ['sr3e-mdf-cyberdecks', 'Allegiance Alpha', { 'attributes.response.value': 0 }],
  ['sr3e-mdf-cyberdecks', 'Sony CTY-360', { 'attributes.firewall.value': 0, 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Fuchi Cyber-4', { 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Fuchi Cyber-6', { 'attributes.response.value': 2, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Fuchi Cyber-7', { 'availability': '6/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Allegiance Sigma', { 'attributes.response.value': 0 }],
  ['sr3e-mdf-cyberdecks', 'Sony CTY-360-D', { 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Novatech Hyperdeck-6', { 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'CMT Avatar', { 'attributes.response.value': 1, 'availability': '6/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Renraku Kraftwerk-8', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Transys Highlander', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Novatech Slimcase-10', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Fairlight Excalibur', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Sony Emperor', { 'attributes.response.value': 1 }],
  ['sr3e-mdf-cyberdecks', 'Renraku Sensei', { 'attributes.response.value': 1 }],
  ['sr3e-mdf-cyberdecks', 'Novatech Airware', { 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Erika Elite', { 'attributes.response.value': 1 }],
  ['sr3e-mdf-cyberdecks', 'Hermes Ikon', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Transys Avalon', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Fairlight Caliban', { 'attributes.response.value': 3 }],
  ['sr3e-mdf-cyberdecks', 'Hermes Chariot', { 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Novatech Navigator', { 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Renraku Tsurugi', { 'attributes.response.value': 2, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Sony CTY-720', { 'attributes.response.value': 2, 'availability': '6/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Shiawase Cyber-X', { 'attributes.response.value': 2 }],
  ['sr3e-mdf-cyberdecks', 'Fairlight Excalibur II', { 'attributes.memory.total': 6000, 'attributes.response.value': 3 }],
  ['sr3e-mdf-cyberdecks', 'Spinrad Falcon', { 'attributes.response.value': 0 }],
  ['sr3e-mdf-cyberdecks', 'MCT-360', { 'attributes.response.value': 1 }],
  ['sr3e-mdf-cyberdecks', 'Renraku Kitsune', { 'attributes.response.value': 1, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Shiawase Cyber-6', { 'attributes.memory.total': 1500, 'attributes.response.value': 2, 'availability': '4/7 days' }],
  ['sr3e-mdf-cyberdecks', 'Fairlight Excalibur III', { 'attributes.response.value': 3, 'availability': '4/7 days' }],
  // Rigger 3 Revised
  ['sr3e-r3-vehicles', 'USS New Hampshire Attack Sub', { 'bookPage': 'r3.188', 'attributes.speed.value': 50, 'attributes.accel.value': 4, 'attributes.sig.value': 7, 'attributes.autonav.value': 4, 'streetIndex': 0 }],   // p.188
  ['sr3e-r3-vehicles', 'KM Triton Class Submarine', { 'attributes.speed.value': 30, 'attributes.accel.value': 1, 'attributes.sig.value': 5, 'attributes.autonav.value': 3 }],   // p.189
  ['sr3e-r3-vehicles', 'Saeder-Krupp D.J. Locker', { 'attributes.sig.value': 8, 'attributes.autonav.value': 2 }],   // p.189
  ['sr3e-r3-vehicles', 'Vulkan Delphin RQ7(standard)', { 'attributes.sig.value': 8, 'attributes.autonav.value': 2 }],   // p.189
  ['sr3e-r3-vehicles', 'Vulkan Delphin RQ7(patrol)', { 'attributes.sig.value': 7, 'attributes.autonav.value': 2 }],   // p.189
  ['sr3e-r3-vehicles', 'KS Vaneyev Class Patrol Sub', { 'attributes.speed.value': 45, 'attributes.accel.value': 3, 'attributes.sig.value': 6, 'attributes.autonav.value': 3, 'streetIndex': 0 }],   // p.190
  ['sr3e-r3-vehicles', 'DocWagon SRT Ambulance', { 'cost': 341200 }],   // p.171
  ['sr3e-r3-vehicles', 'V-W Superkombi III(Pickup)', { 'attributes.cargo.value': 4 }],   // p.172
  ['sr3e-r3-vehicles', 'Hughes Airstar', { 'streetIndex': 2 }],   // p.184
  ['sr3e-r3-vehicles', 'Doc Wagon CRT Air Unit', { 'attributes.cargo.value': 25 }],   // p.185
  ['sr3e-r3-vehicles', 'N-C Bergen(tractor)', { 'availability': '-' }],   // p.193
  ['sr3e-r3-vehicles', 'CSS Stuart Class Corvette', { 'streetIndex': 0 }],   // p.187
  ['sr3e-r3-vehicles', 'MF Akihito-Class Supercarrier', { 'streetIndex': 0 }],   // p.187
  ['sr3e-r3-vehicles', 'Shiawase Aohana-Class Frigate', { 'streetIndex': 0 }],   // p.187
  // Rigger 3 Revised
  ['sr3e-r3-drones', 'Ferret RPD-VI Perimeter Drone', { 'availability': '2/24 hrs', 'streetIndex': 1 }],   // p.173
  ['sr3e-r3-drones', 'FMC TADS Salamander', { 'availability': '8/8 days' }],   // p.173
  ['sr3e-r3-drones', 'GM-Nissan Spotter', { 'attributes.handling.value': 4, 'attributes.handlingOffRoad.value': 4 }],   // p.176
  // Cannon Companion p.22
  ['sr3e-cc-firearms', 'HK G38 Carbine', { 'concealability': '3', 'ammunition': '30(c)' }],
  ['sr3e-cc-firearms', 'HK G38 LMG', { 'concealability': '-', 'ammunition': '30(c)' }],
  ['sr3e-cc-firearms', 'Steyr AUG-CSL Carbine', { 'concealability': '3', 'ammunition': '40(c)' }],
  ['sr3e-cc-firearms', 'Steyr AUG-CSL SMG', { 'concealability': '5', 'ammunition': '40(c)' }],
  ['sr3e-cc-firearms', 'Steyr AUG-CSL LMG', { 'concealability': '-', 'ammunition': '40(c)' }],
  // Cannon Companion p.41
  ['sr3e-cc-projectiles', 'IPE Concussion Grenade', { 'concealability': '5' }],
  ['sr3e-cc-projectiles', 'IPE Defensive AP Grenade', { 'concealability': '5' }],
  ['sr3e-cc-projectiles', 'IPE Defensive HE Grenade', { 'concealability': '5' }],
  ['sr3e-cc-projectiles', 'IPE Offensive AP Grenade', { 'concealability': '5' }],
  ['sr3e-cc-projectiles', 'IPE Offensive HE Grenade', { 'concealability': '5' }],
  // Cannon Companion p.43
  ['sr3e-cc-ammunition', 'Smoke (IR) Mortar Round', { 'streetIndex': '2' }],
  // Cannon Companion p.54
  ['sr3e-cc-gear', 'Master Component', { 'bookPage': 'cc.54', 'availability': '12/1mth' }],
  // Cannon Companion pp.46-51
  ['sr3e-cc-armor', 'Heavy Military Armor', { 'availability': '28/2mth' }],
  ['sr3e-cc-armor', 'Armante "Dallas" Jacket', { 'concealability': '12', 'weight': 1.5 }],
  ['sr3e-cc-armor', 'Armante "London Fog" Chairman', { 'concealability': '11' }],
  ['sr3e-cc-armor', 'Armante "London Fog" Merlin', { 'concealability': '12' }],
  ['sr3e-cc-armor', 'Victory "Industrious" Jumpsuit', { 'cost': 400 }],
  ['sr3e-cc-armor', 'Victory "Industrious" Hardhat', { 'cost': 25 }],
  ['sr3e-cc-armor', 'Victory "Wild Hunt" Fatigues', { 'availability': '4/24hrs' }],
  ['sr3e-cc-armor', 'Massaging Liners - Accessory', { 'availability': '+2/+1wk' }],
  // SR3 p.292
  ['sr3e-sr3-gear', 'Tridlink Adapter', { 'streetIndex': '1' }],
  // Matrix p.169
  ['sr3e-mat-gear', 'Audio Speakers', { 'availability': '2/12 hrs' }],
  ['sr3e-mat-gear', 'Casing (Higher Barrier rating)', { 'streetIndex': '2' }],
  ['sr3e-mat-gear', 'Display Screen', { 'streetIndex': '1' }],
  ['sr3e-mat-gear', 'Off-Line Storage (per Mp)', { 'streetIndex': '1' }],
  ['sr3e-mat-gear', 'Power Cord', { 'cost': 150 }],
  // Man and Machine
  ['sr3e-mm-cyberware', 'Eye, Optiscan Link', { 'cost': 2500, 'legalCode': '3P-N' }],   // p.14-15
  ['sr3e-mm-cyberware', 'Eye, Optiscan Receiver', { 'legalCode': '3P-N' }],   // p.15
  ['sr3e-mm-cyberware', 'Eye, Tool Laser', { 'availability': '8/1 week' }],   // p.15
  ['sr3e-mm-cyberware', 'Eyes, Light Systems', { 'legalCode': 'Legal' }],   // p.15
  ['sr3e-mm-cyberware', 'Eyes, L BrightLight', { 'essenceCost': 0.2, 'cost': 2200 }],   // p.15
  ['sr3e-mm-cyberware', 'Eyes, L Superflash', { 'cost': 500 }],   // p.15
  ['sr3e-mm-cyberware', 'Internal GPS', { 'availability': '5/6 days' }],   // p.17
  ['sr3e-mm-cyberware', 'Interal Voice Mask', { 'legalCode': '6P-Q' }],   // p.19
  ['sr3e-mm-cyberware', 'Data Compactor', { 'cost': 9500 }],   // p.20
  ['sr3e-mm-cyberware', 'Data Filter', { 'legalCode': 'Legal' }],   // p.20
  ['sr3e-mm-cyberware', 'Invoked Memory Stim', { 'availability': '10/2 months' }],   // p.21
  ['sr3e-mm-cyberware', 'Chipjack, Multi-slot 2', { 'streetIndex': 0.9 }],   // p.22
  ['sr3e-mm-cyberware', 'Chipjack, Multi-slot 4', { 'streetIndex': 0.9 }],   // p.22
  ['sr3e-mm-cyberware', 'BattleTac FDDM', { 'legalCode': '5P-R' }],   // p.25
  ['sr3e-mm-cyberware', 'BattleTac IVIS', { 'legalCode': '5P-R' }],   // p.25
  ['sr3e-mm-cyberware', 'Bone Lace, Kevlar', { 'legalCode': '6P-N' }],   // p.27
  ['sr3e-mm-cyberware', 'Cyberfins', { 'legalCode': '3P-N' }],   // p.28
  ['sr3e-mm-cyberware', 'Flex Hands', { 'cost': 8000 }],   // p.29
  ['sr3e-mm-cyberware', 'Range Finder', { 'streetIndex': 1.5 }],   // p.33
  ['sr3e-mm-cyberware', 'Range Finder (SmrtLnk)', { 'streetIndex': 1.5 }],   // p.33
  ['sr3e-mm-cyberware', 'Smartlink Processor', { 'streetIndex': 1.5 }],   // p.33
  ['sr3e-mm-cyberware', 'Smartlink Processor II', { 'streetIndex': 2 }],   // p.33
  ['sr3e-mm-cyberware', 'CyberSquirt(CYB)', { 'essenceCost': 0.4 }],   // p.43
  ['sr3e-mm-cyberware', 'Nanite Facilitator', { 'availability': '10/1 month' }],   // p.91
  ['sr3e-mm-cyberware', 'Nanite Hive', { 'availability': '18/2 months', 'legalCode': '4P-R' }],   // p.91
  ['sr3e-mm-cyberware', 'Nano-biomonitor, Guardian', { 'legalCode': '4P-R' }],   // p.91
  // Magic in the Shadows pp.141-168
  ['sr3e-mits-spells', 'Nightvision', { 'drain': '+1(L)', 'target': '6(V)' }],   // p.141 and 166
  ['sr3e-mits-spells', 'Intoxication', { 'target': 'B(R)' }],   // p.166
  ['sr3e-mits-spells', 'Flame Aura', { 'range': 'LOS' }],   // p.168
  ['sr3e-mits-spells', 'Glue', { 'range': 'LOS' }],   // p.168
  // Rangefinder — CC p.33: top mount
  ['sr3e-cc-gear', 'Rangefinder (Weapon)', { mount: 'Top', weight: 1 }],
  // Quick-draw holsters — CC p.33: the standard one weighs 1, the concealable one .1
  ['sr3e-cc-gear', 'Quick Draw Holster (Stand.) (Weapon)', { weight: 1 }],
  // Cannon Companion pp.38-40 — tables priced per 10; one round is a tenth
  ['sr3e-cc-ammunition', 'Net Rnds (Large)', { cost: 300, weight: 0.75 }],
  ['sr3e-cc-ammunition', 'Net Rnds (Normal)', { cost: 150, weight: 0.5 }],
  ['sr3e-cc-ammunition', 'Speargun Spears', { cost: 50, weight: 1, concealability: '3' }],
  ['sr3e-cc-ammunition', 'Big D (Cost 200¥)', { weight: 0.1 }],
  ['sr3e-cc-ammunition', 'Anti-Personnel Mine', { cost: 0 }],
  // Man & Machine p.116 (dart .15 per 10), pp.118-120 (toxins)
  ['sr3e-mm-ammunition', 'Dart, Atropine', { weight: 0.015, damage: '7D' }],
  ['sr3e-mm-ammunition', 'Dart, Cyanide', { weight: 0.015 }],
  ['sr3e-mm-ammunition', 'Dart, Empty', { weight: 0.015 }],
  ['sr3e-mm-ammunition', 'Dart, Hyper', { weight: 0.015 }],
  ['sr3e-mm-ammunition', 'Dart, Insecticide', { weight: 0.015 }],
  ['sr3e-mm-ammunition', 'Dart, MAO', { weight: 0.015, damage: '12L Stun', bookPage: 'mm.120' }],
  ['sr3e-sr3-drugs', 'Arsenic', { vector: 'Ingestion', bookPage: 'mm.118' }],
  ['sr3e-sr3-drugs', 'Green Ring 3', { damage: '8S', bookPage: 'mm.119' }],
  ['sr3e-sr3-drugs', 'Green Ring 8', { damage: '10S', bookPage: 'mm.119' }],
  ['sr3e-sota-drugs', 'Ebola Plus (1 dose)', { vector: 'Air, contact, injection', speed: 'Varies' }],
  ['sr3e-sota-drugs', 'Gamma-Anthrax (1 dose)', { vector: 'Air, contact, injection', speed: 'Special' }],
  // Outfit components — CC pp.46, 49: the printed fractions
  ['sr3e-cc-armor', 'Armante "Dallas" Shirt', { ballistic: 0.75, weight: 0.1 }],
  ['sr3e-cc-armor', 'Armante "Dallas" Short Jacket', { concealability: '13', impact: 0.5, weight: 0.5 }],
  ['sr3e-cc-armor', 'Armante "Dallas" Slacks', { ballistic: 0.75, impact: 0.25, weight: 0.1 }],
  ['sr3e-cc-armor', 'Armante "Dallas" Vest', { ballistic: 0.5, impact: 0.25, weight: 0.5 }],
  ['sr3e-cc-armor', 'V-Island "Actioneer" Jacket', { ballistic: 1.5 }],
  ['sr3e-cc-armor', 'V-Island "Actioneer" Shirt', { ballistic: 1.5, impact: 0.5 }],
  ['sr3e-cc-armor', 'V-Island "Actioneer" Slacks', { impact: 0.5 }],
  ['sr3e-cc-armor', 'V-Island "Sleeping Tiger" Vest', { ballistic: 0.5 }],
  // Weight N + the wearer's Body — SR3 p.284, CC p.51
  ['sr3e-sr3-armor', 'Light Security Armor', { weight: 9, weightPlusBody: true }],
  ['sr3e-sr3-armor', 'Medium Security Armor', { weight: 11, weightPlusBody: true }],
  ['sr3e-sr3-armor', 'Heavy Security Armor', { weight: 13, weightPlusBody: true }],
  ['sr3e-cc-armor', 'Light Military Armor', { weight: 12, weightPlusBody: true }],
  ['sr3e-cc-armor', 'Medium Military Armor', { weight: 14, weightPlusBody: true }],
  ['sr3e-cc-armor', 'Heavy Military Armor', { weight: 16, weightPlusBody: true }],
  ['sr3e-mm-armor', 'Smart Goggles 2 (Armor)', { weight: 0.1, availability: '4/36hrs' }],
  // Implants — M&M pp.18-28, 65-77, 92, 154; SR3 pp.296, 302
  ['sr3e-mm-bioware', 'Chemical Gland template', { cost: 30000 }],
  ['sr3e-mm-bioware', 'Chloroplast Skin', { bookPage: 'mm.076' }],
  ['sr3e-mm-bioware', 'Cultured Tailored Pheromones', { availability: '14/70 days' }],
  ['sr3e-mm-cyberware', '+DS Scanner', { availability: '', legalCode: '' }],
  ['sr3e-mm-cyberware', '+High Frequency Modification', { legalCode: '6P-Q' }],
  ['sr3e-mm-cyberware', '+Low Frequency Modification', { legalCode: '6P-Q' }],
  ['sr3e-mm-cyberware', 'Chiplack, Multi-slot 3', { streetIndex: 0.9 }],
  ['sr3e-mm-cyberware', 'Dermal Sheath Ruthenium', { essenceCost: 0.9, streetIndex: 1.75 }],
  ['sr3e-mm-cyberware', 'Induction Datajack', { availability: '5/4 days' }],
  ['sr3e-mm-cyberware', 'Router', { availability: 'Always' }],
  ['sr3e-mm-cyberware', 'Router Port (Headware)', { availability: 'Always' }],
  ['sr3e-mm-cyberware', 'Router Port (Non-Headware)', { availability: 'Always' }],
  ['sr3e-mm-cyberware', 'Nano Cyberware Repair Unit-> 1', { cost: 0 }],
  ['sr3e-sr3-cyberware', 'Optical Memory Chip (Cyberlimb)', { cost: 50 }],
  ['sr3e-sr3-cyberware', 'Wired Reflexes [2](step)', { bookPage: 'sr3.302,mm.154' }],
  ['sr3e-sr3-cyberware', 'Wired Reflexes [3](step)', { bookPage: 'sr3.302,mm.154' }],
  // Firearms — CC pp.19, 23, 78; SotA2064 p.35
  ['sr3e-cc-firearms', 'Morrissey Elite', { ammunition: '12(c)' }],
  ['sr3e-cc-firearms', 'Mossberg CMDT', { concealability: '2', damage: '9S' }],
  ['sr3e-cc-firearms', 'Mossberg SM-CMDT', { concealability: '2', damage: '9S' }],
  ['sr3e-cc-firearms', 'Savalette Guardian SL2', { cost: 900 }],
  ['sr3e-cc-firearms', 'Ares Thunderer', { concealability: '1' }],
  ['sr3e-sota2-firearms', 'Briefcase Rocket', { damage: '12D', availability: '' }],
  // Melee — CC p.11 (improvised weapons), M&M pp.17, 32, 42
  ['sr3e-cc-melee', 'Chain', { damage: '(STR)S' }],
  ['sr3e-cc-melee', 'Chainsaw', { damage: '(STR+2)M' }],
  ['sr3e-mm-melee', 'Oral Dart', { damage: 'Special', concealability: '10' }],
  ['sr3e-mm-melee', 'Oral Gun', { concealability: '9' }],
  ['sr3e-mm-melee', 'Oral Slasher', { concealability: '10' }],
  ['sr3e-mm-melee', 'Venom Sack', { damage: '' }],
  ['sr3e-mm-melee', 'Retract. Climbing Claws', { bookPage: 'mm.32' }],
  // Gear — Matrix p.169, SR3 pp.282, 290, CC p.53, M&M pp.32, 96, 111, MitS p.170
  ['sr3e-sr3-gear', 'Broadcast Decryption', { availability: '' }],
  ['sr3e-sr3-gear', 'ECCM [1] (base, free)', { availability: '' }],
  ['sr3e-cc-gear', 'Gel Packs (See Rules) (Armor)', { cost: 0, weight: 0 }],
  ['sr3e-mm-gear', 'Monowire (per meter)', { bookPage: 'mm.96' }],
  ['sr3e-mm-gear', 'Nanoscanner', { bookPage: 'mm.96' }],
  ['sr3e-mm-gear', 'Savior Adv. Medkit', { bookPage: 'mm.96' }],
  ['sr3e-sr3-gear', 'Smartgun, internal (Weapon)', { weight: 0.5 }],
  ['sr3e-mm-gear', 'Smartlink-2 Modification, Internal (Weapon)', { weight: 0.25 }],
  // Gunsmithing changes — CC pp.80-83 print an installation test and no Availability
  ['sr3e-cc-gear', 'Custom Finish (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Embossing (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Extended Clip (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Full-Auto (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Personalized Grip (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Remove Safety (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Remove Trigger (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Sawed-Off Shotgun Barrel (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Secondary Weapon (trap) (Weapon)', { availability: '' }],
  ['sr3e-cc-gear', 'Voice Activation (Weapon)', { availability: '' }],
  // Vehicle customization — R3R pp.127-153; SR3 p.312
  ['sr3e-r3-vehicle-mods', 'Ablative Armor (Vehicle)', { installTime: '6 hrs/Vehicle B/R(4)' }],
  ['sr3e-r3-vehicle-mods', 'Adjusted Controls(Dwarf) (Vehicle)', { installEquipment: 'Vehicle Facility', installTime: '40 hrs/Vehicle B/R(4)' }],
  ['sr3e-r3-vehicle-mods', 'Adjusted Controls(Other) (Vehicle)', { installEquipment: 'Vehicle Facility', installTime: '40 hrs/Vehicle B/R(4)' }],
  ['sr3e-r3-vehicle-mods', 'Adjusted Controls(Troll) (Vehicle)', { installEquipment: 'Vehicle Facility', installTime: '40 hrs/Vehicle B/R(4)' }],
  ['sr3e-r3-vehicle-mods', 'Bench Seat (Vehicle)', { installEquipment: 'Vehicle Facility', load: '150kg' }],
  ['sr3e-r3-vehicle-mods', 'Folding Bench Seat (Vehicle)', { installEquipment: 'Vehicle Facility', load: '150kg' }],
  ['sr3e-r3-vehicle-mods', 'Bucket Seat (Vehicle)', { installEquipment: 'Vehicle Facility' }],
  ['sr3e-r3-vehicle-mods', 'Bike Gyro-Stabilization Gear (Vehicle)', { cost: 0 }],
  ['sr3e-r3-vehicle-mods', 'Concealed Armor (Vehicle)', { installTime: 'Armor*8 hrs/Vehicle B/R(Armor/3)' }],
  ['sr3e-r3-vehicle-mods', 'Vehicle Armor (Vehicle)', { installTime: 'Armor*8 hrs/Vehicle B/R(Armor/3)' }],
  ['sr3e-r3-vehicle-mods', 'External Missile Mount (Vehicle)', { installEquipment: 'Aircraft Facility' }],
  ['sr3e-r3-vehicle-mods', 'Internal Missile Mount (Vehicle)', { installEquipment: 'Aircraft Facility' }],
  ['sr3e-sr3-vehicle-mods', 'Mini-Turret (Vehicle)', { availability: '12/30days' }],
  ['sr3e-sr3-vehicle-mods', 'Small Turret (Vehicle)', { availability: '12/30days' }],
  ['sr3e-r3-vehicle-mods', 'Power Amplifier (Vehicle)', { installEquipment: 'Vehicle Facility' }],
  ['sr3e-r3-vehicle-mods', 'Smart Armor System (Vehicle)', { installTime: 'Body*40 hrs/Dem(4)+Elec(4)+Comp(4)' }],
  ['sr3e-r3-vehicle-weapons', 'Medium Naval Gun', { mode: 'SS', damage: '11MN' }],
  ['sr3e-r3-vehicle-weapons', 'Piranha Launcher', { ammunition: 'NA' }],
  // Vehicles — SR3 pp.309-310, R3R pp.182-186
  ['sr3e-r3-vehicles', 'MF Akihito-Class Supercarrier', { cost: 9000000000 }],
];

const docs = new Map();
function load(pack, docName) {
  if (!docs.has(pack)) {
    const dir = new URL(`${pack}/`, PACKS);
    docs.set(pack, readdirSync(dir).map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc));
  }
  return docs.get(pack).find(d => d.name === docName);
}
const at = (o, path) => path.split('.').reduce((v, k) => v?.[k], o);
const put = (o, path, value) => {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((v, k) => (v[k] ??= {}), o)[last] = value;
};

/** The shipped document as the OLD packs had it: the table's `from` values written back in. */
function oldCopy(doc) {
  const copy = structuredClone(doc);
  for (const r of BookNumbers0100.ROWS.filter(x => x.name === doc.name && x.type === doc.type && !x.level)) put(copy.system, r.field, r.from);
  return copy;
}
/** The copy with an update delta applied, as Foundry would. */
function applied(doc, delta) {
  const copy = structuredClone(doc);
  for (const [key, value] of Object.entries(delta ?? {})) put(copy, key, value);
  return copy;
}

export async function run(t) {
  const { ROWS } = BookNumbers0100;
  const fixDoc = doc => BookNumbers0100.fixDoc(doc);
  t.eq('no row changes nothing', ROWS.filter(r => String(r.from) === String(r.to)).map(r => `${r.name}.${r.field}`), []);
  t.eq('every row is pinned by a page or a deck era', ROWS.filter(r => !r.bookPage && !r.gate).map(r => r.name), []);

  // Every corrected page is in the packs, and an owned copy with the old one is moved to it.
  const every = readdirSync(PACKS).flatMap(p => { try { return readdirSync(new URL(`${p}/`, PACKS)).map(f => JSON.parse(readFileSync(new URL(`${p}/${f}`, PACKS), 'utf8')).doc); } catch { return []; } });
  t.ok('the page table is loaded', PAGE_ROWS.length > 100);
  t.eq('no shipped document still has the wrong page', PAGE_ROWS.filter(r => !every.some(d => d?.name === r.name && d.type === r.type && d.system.bookPage === r.to)).map(r => r.name), []);
  t.eq('an owned copy with the old page is moved to the printed one', PAGE_ROWS.filter(r => fixDoc({ name: r.name, type: r.type, system: { bookPage: r.from, attributes: {} } })?.['system.bookPage'] !== r.to).map(r => r.name), []);

  const wrong = [], unfixed = [], again = [], overwritten = [];
  let rewritten = 0;
  for (const [pack, docName, want] of PRINTED) {
    const doc = load(pack, docName);
    if (!doc) { wrong.push(`${pack} ${docName} is missing`); continue; }
    for (const [field, value] of Object.entries(want)) {
      if (at(doc.system, field) !== value) wrong.push(`${docName}.${field} is ${at(doc.system, field)}, printed ${value}`);
    }
    const old = oldCopy(doc);
    // …carrying the text the old pack generated for those figures.
    const newText = generated(doc);
    generated(old).forEach(([field, text], i) => {
      if (newText[i]?.[1] && text && old.system[field]?.includes(newText[i][1])) {
        old.system[field] = old.system[field].replace(newText[i][1], () => text);
        if (text !== newText[i][1]) rewritten++;
      }
    });
    const delta = fixDoc(old);
    const fixed = applied(old, delta);
    for (const [field, value] of Object.entries(want)) {
      if (String(at(fixed.system, field)) !== String(value)) unfixed.push(`${docName}.${field}`);
    }
    for (const field of ['description', 'notes']) {
      if (fixed.system[field] !== doc.system[field]) unfixed.push(`${docName}: generated ${field}`);
    }
    if (fixDoc(fixed) || fixDoc(doc)) again.push(docName);
    // A GM's own figure in every corrected field: nothing moves.
    const mine = structuredClone(old);
    for (const r of ROWS.filter(x => x.name === docName && x.type === doc.type && !x.level)) put(mine.system, r.field, typeof r.from === 'number' ? 777.5 : 'mine');
    if (fixDoc(mine)) overwritten.push(docName);
  }
  t.ok('many of the old documents carried text quoting an old figure', rewritten > 50);
  t.eq('the packs carry the printed figures', wrong, []);
  t.eq('an owned copy of the old document ends up as the shipped one now is, text included', unfixed, []);
  t.eq('a second run, and a fresh copy, change nothing', again, []);
  t.eq('a figure the GM typed is left alone', overwritten, []);
  // A renamed copy ends up as the shipped document of its new name (the outfit pieces and three more).
  const renames = ROWS.filter(r => r.field === 'name');
  t.ok('there are renames to check', renames.length >= 8);
  const misnamed = [];
  for (const r of renames) {
    const now = every.find(d => d?.name === r.to && d.type === r.type);
    if (!now) { misnamed.push(`${r.to} does not ship`); continue; }
    if (every.some(d => d?.name === r.from && d.type === r.type)) misnamed.push(`${r.from} still ships`);
    const old = structuredClone(now);
    for (const x of ROWS.filter(y => y.name === r.name && y.field !== 'name')) put(old.system, x.field, x.from);
    const delta = fixDoc({ name: r.from, type: r.type, system: old.system });
    if (delta?.name !== r.to) misnamed.push(`${r.from} is not renamed`);
    if (/Slac$/.test(r.from)) continue;   // the Gown's twin: a rename only, its figures were already the Gown's
    for (const f of ['ballistic', 'impact', 'cost', 'weight']) {
      if (String(delta?.[`system.${f}`] ?? old.system[f]) !== String(now.system[f])) misnamed.push(`${r.to}.${f}`);
    }
  }
  t.eq('a renamed copy is renamed and carries the printed figures', misnamed, []);
  t.is('a rated copy keeps its level through a rename', fixDoc({ name: 'Supplies 21 [6]', type: 'gear', system: { bookPage: 'mm.96' } })?.name, 'Savior Supplies [6]');
  const { INSTALL_ROWS } = BookNumbers0100;
  t.eq('the gunsmithing changes ship their installation test, and an owned copy gains it once', INSTALL_ROWS.filter(r => {
    const d = every.find(x => x?.name === r.name && x.type === 'gear');
    const old = { ...d, system: { ...d.system, description: d.system.description.replace(r.with, () => r.find) } };
    return old.system.description === d.system.description || fixDoc(old)?.['system.description'] !== d.system.description || fixDoc(d) !== null;
  }).map(r => r.name), []);
  const renamed = new Set(renames.map(r => r.name));
  t.eq('every row has a pinned figure', ROWS.filter(r => !PAGE_ROWS.includes(r) && !renamed.has(r.name) && !PAIRS.some(([, n]) => n === r.name) && !PRINTED.some(([, n, w]) => n === r.name && (r.field.replace(/\.base$/, '.value') in w || r.field in w))).map(r => `${r.name}.${r.field}`), []);

  // Text: rebuilt where it is still the pack's own, kept where it was edited.
  const deck = load('sr3e-mdf-cyberdecks', 'Sony CTY-360');
  const oldDeck = oldCopy(deck);
  oldDeck.system.notes = `my deck\n${VmDescriptions.noteFor(VmDescriptions.entryOf(oldDeck))}`;
  const deckNotes = fixDoc(oldDeck)['system.notes'];
  t.is('a deck note is rebuilt and the GM\'s own words stay', deckNotes, `my deck\n${VmDescriptions.noteFor(VmDescriptions.entryOf(deck))}`);
  const edited = oldCopy(deck);
  edited.system.notes = 'Response 0, as I like it';
  t.ok('an edited note is not touched', !('system.notes' in fixDoc(edited)));
  const spell = load('sr3e-mits-spells', 'Nightvision');
  const oldSpell = oldCopy(spell);
  oldSpell.system.description = describeSpell(oldSpell);
  t.is('a generated spell description is rebuilt', fixDoc(oldSpell)['system.description'], describeSpell(spell));
  const squirt = load('sr3e-mm-cyberware', 'CyberSquirt(CYB)');
  const oldSquirt = oldCopy(squirt);
  oldSquirt.system.description = WareDescriptions.noteFor(oldSquirt);
  t.is('an implant note quoting Essence is rebuilt', fixDoc(oldSquirt)['system.description'], WareDescriptions.noteFor(squirt));

  // The cyber-melee pairs: each copy gets its own version's price, and a price the GM typed stays.
  for (const [pack, nm, plain, retract] of PAIRS) {
    const docs = readdirSync(new URL(`${pack}/`, PACKS)).map(f => JSON.parse(readFileSync(new URL(`${pack}/${f}`, PACKS), 'utf8')).doc).filter(d => d?.name === nm);
    const at = cat => docs.filter(d => d.system.category === cat).map(d => [d.system.cost, d.system.availability]);
    t.eq(`${nm}: the plain and the retractable price`, [at('CYB'), at('other')], [[plain], [retract]]);
    if (nm === 'Hand Blade') continue;   // both shipped copies were `other`: an owned one does not say which it is
    for (const [category, [cost, availability]] of [['CYB', plain], ['other', retract]]) {
      const own = { name: nm, type: 'melee', system: { category, cost: 0, availability: '', streetIndex: '1', bookPage: docs[0].system.bookPage } };
      const fix = fixDoc(own);
      t.eq(`${nm} (${category}): an owned copy at 0 gets it`, [fix?.['system.cost'], fix?.['system.availability']], [cost, availability]);
      t.ok(`${nm} (${category}): a typed price stays`, !('system.cost' in (fixDoc({ ...own, system: { ...own.system, cost: 42 } }) ?? {})));
    }
  }
  t.eq('an owned Uzi III the old table made SA/BF fires BF again', fixDoc({ name: 'Uzi III', type: 'firearm', system: { mode: 'SA/BF', bookPage: 'sr3.278' } }), { 'system.mode': 'BF' });
  t.is('…and a mode the GM typed stays', fixDoc({ name: 'Uzi III', type: 'firearm', system: { mode: 'SS', bookPage: 'sr3.278' } }), null);

  // Pins: another page, another type and a rated copy's name.
  const gps = { name: 'Internal GPS', type: 'cyberware', system: { availability: '6/8 days', bookPage: 'mm.17' } };
  t.eq('the row fires on its page', fixDoc(gps), { 'system.availability': '5/6 days' });
  t.is('not on another page', fixDoc({ ...gps, system: { ...gps.system, bookPage: 'sr3.1' } }), null);
  t.is('not on another type', fixDoc({ ...gps, type: 'gear' }), null);
  t.eq('a rated copy is matched by its family name', fixDoc({ name: 'Data Compactor [1]', type: 'cyberware', system: { cost: 9000, rating: 1, bookPage: 'mm.22' } }),
    { 'system.cost': 9500 });
  t.is('…and its level 2 price is not level 1\'s', fixDoc({ name: 'Data Compactor [2]', type: 'cyberware', system: { cost: 19000, rating: 2, bookPage: 'mm.22' } }), null);
  t.eq('a level 3 copy gets the printed level 3 price', fixDoc({ name: 'Data Compactor [3]', type: 'cyberware', system: { cost: 28000, rating: 3, bookPage: 'mm.22' } }),
    { 'system.cost': 28500 });
  t.is('…which the level table offers too', MOD_RATING_TABLE['cyberware|Data Compactor'][3].cost, 28500);
  t.is('the level table offers the printed level 1 price', MOD_RATING_TABLE['cyberware|Data Compactor'][1].cost, 9500);

  const mig = readFileSync(new URL('../scripts/SR3EMigrations.js', import.meta.url), 'utf8');
  t.ok('the 0.10.0 migration runs it on items and actors',
    /version: '0\.10\.0'[\s\S]{0,1400}fixItem: item => BookNumbers0100\.fixDoc\(item\),\s*fixActor: actor => BookNumbers0100\.fixDoc\(actor\)/.test(mig));
}

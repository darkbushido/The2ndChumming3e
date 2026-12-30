/**
 * Book pages the shipped packs cited wrongly · 0.10.0 rules check (TODO 121). Every `to` was read off the footer of the page the
 * printed row is on; the figures themselves agree. `BookNumbers0100` appends these rows, so the world migration corrects an
 * owned copy that still has the shipped name and page, and leaves any other. Pure.
 */

/** `[type, shipped page, printed page, [names]]` */
const GROUPS = [
  ['armor', 'cc.49', 'cc.50', ['Massaging Liners - Accessory', 'Plastic Restraint Melters-Acc', 'Victory "Industrious" Coverall', 'Victory "Industrious" Hardhat', 'Victory "Industrious" Jumpsuit', 'Victory "Industrious" Winter.', 'Victory "Rapid Transit" Helmet', 'Victory "Rapid Transit" Hvy J.', 'Victory "Rapid Transit" Lgt J.', 'Victory "Wild Hunt" C.Jacket', 'Victory "Wild Hunt" C.Jumpsuit', 'Victory "Wild Hunt" C.Vest', 'Victory "Wild Hunt" Fatigues', 'Victory "Wild Hunt" Hvy Armor', 'Victory "Wild Hunt" Lgt Armor']],
  ['firearm', 'cc.27', 'cc.28', ['Vogeljager Man Portable']],
  ['gear', 'cc.55', 'cc.54', ['Receiver Component', 'Remote Trigger System (Weapon)']],
  ['gear', 'mits.169', 'mits.170', ['Biofiber 1 per m', 'Biofiber 2 per m', 'Biofiber 3 per m', 'Biofiber 4 per m', 'Biofiber 5 per m', 'Biofiber 6 per m', 'Biofiber 7 per m']],
  ['vehicle', 'r3.174', 'r3.175', ['A.S. Condor LDSD-23', 'A.S. Condor LDSD-41']],
  ['vehicle', 'r3.177', 'r3.178', ['Ares Guardian Drone']],
  ['vehicle', 'r3.172', 'r3.173', ['Aztech GCR-23C Crawler', 'Aztech Hedgehog', 'Citroen Brouillard Smoke Gen.', 'Ferret RPD-VI Perimeter Drone', 'FMC TADS Salamander']],
  ['vehicle', 'r3.176', 'r3.177', ['Eireann-Tir Prospero', 'Lone Star Strato-9 Surv. Drone', 'Pratt & Whitney Sundowner']],
  ['vehicle', 'r3.175', 'r3.177', ['FMC-Stonebrooke TADS Firebird', 'GTE-Ford Retrans Unit']],
  ['vehicle', 'r3.175', 'r3.176', ['GM-Nissan Spotter']],
  ['vehicle', 'r3.173', 'r3.174', ['IWS DLK MK 6', 'IWS DLK MK 6(Armed)', 'MCT Hachiman', 'Saab-Thyssen Bloodhound']],
  ['vehicle', 'r3.163', 'r3.164', ['Mesametric Kodiak', 'LAV-103 Striker Light Tank']],
  ['vehicle', 'r3.173', 'r3.175', ['Steel Lynx Ground Combat Drone']],
  ['vehiclemod', 'r3.150', 'r3.151', ['Ejection Seat(Reinforced) (Vehicle)', 'Ejection Seat(Standard) (Vehicle)']],
  ['vehiclemod', 'r3.152', 'r3.153', ['Photovoltaic Chameleon Paint (Vehicle)']],
  ['vehicle', 'r3.192', 'r3.193', ['A/S-K Grande Concorde Semiballistic', 'N-C Bergen(tractor)', 'N-C Bergen(trailer)']],
  ['vehicle', 'r3.178', 'r3.179', ['Airbus A1570 HSCT', 'Hawker-Ridley HS-895 Skytruck', 'Lockheed Arrow HSCT', 'Lockheed C-260 Transport']],
  ['vehicle', 'r3.184', 'r3.185', ['Ares TR-55 Class E', 'Ares TR-55 Class T', 'Doc Wagon CRT Air Unit', 'Fed-Boeing Commuter']],
  ['vehicle', 'r3.190', 'r3.191', ['Aztech Lobo Medium Scout LAV', 'Federated Boeing Eagle', 'GMC Harpy Scout LAV']],
  ['vehicle', 'r3.169', 'r3.170', ['DocWagon Ares Citymaster']],
  ['vehicle', 'r3.170', 'r3.171', ['DocWagon SRT Ambulance', 'GMC Bulldog Step-Van', 'GMC Bulldog Step-Van(Security)', 'Leyland-Rover Trans(E Cl Bed)', 'Leyland-Rover Trans(E Mini)', 'Leyland-Rover Trans(E Pickup)', 'Leyland-Rover Trans(G Cl Bed)', 'Leyland-Rover Trans(G Mini)', 'Leyland-Rover Trans(G Pickup)', 'Lone Star Black Mariah USPTV']],
  ['vehicle', 'r3.166', 'r3.167', ['Gaz-Willys Nomad', 'Land Rover Model 2046(Pickup)', 'Land Rover Model 2046(Van)', 'Nissan-Holden Brumby', 'Toyota Gopher']],
  ['vehicle', 'r3.161', 'r3.162', ['GMC Riverine', 'GMC Riverine(Security)', 'Zemlya Poltava Swordsman(P.O.)', 'Zemlya-Poltava Swordsman']],
  ['vehicle', 'r3.160', 'r3.162', ['GMC Riverine(Police)']],
  ['vehicle', 'r3.181', 'r3.182', ['GMC-Nissan Hovertruck', 'Silkorsky-Bell Red Ranger']],
  ['vehicle', 'r3.162', 'r3.163', ['Harland & Wolff Classique', 'Marine Technologies Dolphin II']],
  ['vehicle', 'r3.167', 'r3.168', ['Honda-GM 3220', 'Honda-GM 3220 Turbo']],
  ['vehicle', 'r3.188', 'r3.189', ['KM Triton Class Submarine', 'Saeder-Krupp D.J. Locker', 'Vulkan Delphin RQ7(patrol)', 'Vulkan Delphin RQ7(standard)']],
  ['vehicle', 'r3.189', 'r3.190', ['KS Vaneyev Class Patrol Sub']],
  ['vehicle', 'r3.180', 'r3.181', ['Lear-Cessna Platinum II']],
  ['vehicle', 'r3.168', 'r3.169', ['Leyland-Zil Tsarina(E)', 'Leyland-Zil Tsarina(M)', 'Mitsubishi Runabout', 'Volkswagen Elektro']],
  ['vehicle', 'r3.182', 'r3.183', ['Lone Star SWAT Hovertruck', 'Mostrans KVP-14T(passenger)', 'Mostrans KVP-14T(standard)']],
  ['vehicle', 'r3.191', 'r3.192', ['Luftschiffbau LA-2049', 'Luftschiffbau LA-2051-C']],
  ['vehicle', 'r3.183', 'r3.184', ['Northrup Wasp PRC-42F', 'Northrup YellowJacket PRC44B', 'Northrup YellowJacket PRC44F']],
  ['vehicle', 'r3.164', 'r3.165', ['Rolls-Royce Prairie Cat']],
  ['vehicle', 'r3.171', 'r3.172', ['V-W Superkombi III', 'V-W Superkombi III(Cov. Bed)', 'V-W Superkombi III(Flat Bed)', 'V-W Superkombi III(Pickup)', 'V-W Superkombi III(RV)']],
  ['vehicle', 'r3.188', 'r3.190', ['Vulkan Electronaut']],
  ['vehicle', 'sr3.309, r3.169', 'sr3.309, r3.170', ['Ares Roadmaster']],
  ['vehicle', 'sr3.311,r3.190', 'sr3.311,r3.191', ['GMC Banshee']],
  ['vehicle', 'sr3.309, r3.161', 'sr3.309, r3.162', ['Samuvani-Criscraft Otter']],
  ['vehicleweapon', 'twl.130', 'twl.131', ['Hydrostatic Pulse Bafflers']],
];

export const PAGE_ROWS = GROUPS.flatMap(([type, from, to, names]) => names.map(name => ({ name, type, bookPage: from, field: 'bookPage', from, to })));

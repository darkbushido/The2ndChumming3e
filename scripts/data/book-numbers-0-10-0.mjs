/**
 * Printed numbers the shipped packs had wrong · 0.10.0 — the table the world migration and the tests share.
 *
 * A comparison of the packs with the books; every `to` below was read on the printed page (pages in the group headings).
 * Foundry EMBEDS items rather than linking them, so an owned copy keeps the old figure; one row per changed field,
 * `{ name, type, field, from, to }`, pinned by `bookPage` or, for cyberdecks, by `gate: { era }` (`field` is a path
 * under `system`; `level` marks a row for an owned copy at that rating, which no pack document holds). The generated documents get the same figures from `BOOK_FIXES` in `tools/build-default-gear.mjs`.
 *
 * ⚠ **`fixDoc` OVERWRITES, and argues for it** (as `BookCorrections092` does): a row fires only while the copy has the
 * shipped name, type and page and holds EXACTLY the figure this system shipped (`from`). Nobody chose that value — it was
 * the default and it is wrong against the book — while a GM who retyped it keeps theirs. A second run finds nothing
 * (`to` is never `from`, and the two nanoware rows that trade values each match only their own name). The accepted
 * cost: a GM who deliberately typed the very figure we shipped has it corrected. The generated "At the table" /
 * description text quotes some of these numbers; it is rebuilt only where the copy still holds it word for word.
 *
 * Pure — no Foundry.
 */
import { applyRows } from './book-corrections-092.mjs';
import { PAGE_ROWS } from './book-pages-0-10-0.mjs';
import { VmDescriptions } from './vehicle-matrix-descriptions.mjs';
import { WareDescriptions } from './ware-descriptions.mjs';
import { WeaponDescriptions } from './weapon-descriptions.mjs';
import { GearDescriptions } from './gear-descriptions.mjs';
import { describeSpell, SHIPPED_NOTES } from './spell-descriptions.mjs';

export const ROWS = [
  // A. Cyberdecks — Matrix Defragged v2 p.35
  { name: 'Fuchi CDT-1000', type: 'cyberdeck', gate: { era: '2016 (Gen-III Debut Terminal)' }, field: 'attributes.memory.total', from: 500, to: 1500 },
  { name: 'Allegiance Alpha', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'attributes.response.value', from: 1, to: 0 },
  { name: 'Allegiance Alpha', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'attributes.response.base', from: 1, to: 0 },
  { name: 'Sony CTY-360', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'attributes.firewall.value', from: 1, to: 0 },
  { name: 'Sony CTY-360', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'attributes.firewall.base', from: 1, to: 0 },
  { name: 'Sony CTY-360', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'attributes.response.value', from: 0, to: 1 },
  { name: 'Sony CTY-360', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'attributes.response.base', from: 0, to: 1 },
  { name: 'Sony CTY-360', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'availability', from: '14/7 days', to: '4/7 days' },
  { name: 'Fuchi Cyber-4', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'availability', from: '24/7 days', to: '4/7 days' },
  { name: 'Fuchi Cyber-6', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'attributes.response.value', from: 3, to: 2 },
  { name: 'Fuchi Cyber-6', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'attributes.response.base', from: 3, to: 2 },
  { name: 'Fuchi Cyber-6', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'availability', from: '24/7 days', to: '4/7 days' },
  { name: 'Fuchi Cyber-7', type: 'cyberdeck', gate: { era: '2050s (1e/2e)' }, field: 'availability', from: '26/7 days', to: '6/7 days' },
  { name: 'Allegiance Sigma', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.value', from: 1, to: 0 },
  { name: 'Allegiance Sigma', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.base', from: 1, to: 0 },
  { name: 'Sony CTY-360-D', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.value', from: 2, to: 1 },
  { name: 'Sony CTY-360-D', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.base', from: 2, to: 1 },
  { name: 'Sony CTY-360-D', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'availability', from: '14/7 days', to: '4/7 days' },
  { name: 'Novatech Hyperdeck-6', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.value', from: 3, to: 1 },
  { name: 'Novatech Hyperdeck-6', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.base', from: 3, to: 1 },
  { name: 'Novatech Hyperdeck-6', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'availability', from: '14/7 days', to: '4/7 days' },
  { name: 'CMT Avatar', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.value', from: 3, to: 1 },
  { name: 'CMT Avatar', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.base', from: 3, to: 1 },
  { name: 'CMT Avatar', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'availability', from: '16/7 days', to: '6/7 days' },
  { name: 'Renraku Kraftwerk-8', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.value', from: 4, to: 2 },
  { name: 'Renraku Kraftwerk-8', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.base', from: 4, to: 2 },
  { name: 'Transys Highlander', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.value', from: 4, to: 2 },
  { name: 'Transys Highlander', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.base', from: 4, to: 2 },
  { name: 'Novatech Slimcase-10', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.value', from: 5, to: 2 },
  { name: 'Novatech Slimcase-10', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.base', from: 5, to: 2 },
  { name: 'Fairlight Excalibur', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.value', from: 5, to: 2 },
  { name: 'Fairlight Excalibur', type: 'cyberdeck', gate: { era: '2060s (3e)' }, field: 'attributes.response.base', from: 5, to: 2 },
  { name: 'Sony Emperor', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.value', from: 2, to: 1 },
  { name: 'Sony Emperor', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.base', from: 2, to: 1 },
  { name: 'Renraku Sensei', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.value', from: 2, to: 1 },
  { name: 'Renraku Sensei', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.base', from: 2, to: 1 },
  { name: 'Novatech Airware', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.value', from: 3, to: 1 },
  { name: 'Novatech Airware', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.base', from: 3, to: 1 },
  { name: 'Novatech Airware', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'availability', from: '14/7 days', to: '4/7 days' },
  { name: 'Erika Elite', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.value', from: 4, to: 1 },
  { name: 'Erika Elite', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.base', from: 4, to: 1 },
  { name: 'Hermes Ikon', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.value', from: 4, to: 2 },
  { name: 'Hermes Ikon', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.base', from: 4, to: 2 },
  { name: 'Transys Avalon', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.value', from: 5, to: 2 },
  { name: 'Transys Avalon', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.base', from: 5, to: 2 },
  { name: 'Fairlight Caliban', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.value', from: 5, to: 3 },
  { name: 'Fairlight Caliban', type: 'cyberdeck', gate: { era: '2070s Commlinks (4e)' }, field: 'attributes.response.base', from: 5, to: 3 },
  { name: 'Hermes Chariot', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'availability', from: '14/7 days', to: '4/7 days' },
  { name: 'Novatech Navigator', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'availability', from: '24/7 days', to: '4/7 days' },
  { name: 'Renraku Tsurugi', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.response.value', from: 3, to: 2 },
  { name: 'Renraku Tsurugi', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.response.base', from: 3, to: 2 },
  { name: 'Renraku Tsurugi', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'availability', from: '24/7 days', to: '4/7 days' },
  { name: 'Sony CTY-720', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.response.value', from: 3, to: 2 },
  { name: 'Sony CTY-720', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.response.base', from: 3, to: 2 },
  { name: 'Sony CTY-720', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'availability', from: '26/7 days', to: '6/7 days' },
  { name: 'Shiawase Cyber-X', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.response.value', from: 5, to: 2 },
  { name: 'Shiawase Cyber-X', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.response.base', from: 5, to: 2 },
  { name: 'Fairlight Excalibur II', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.memory.total', from: 5500, to: 6000 },
  { name: 'Fairlight Excalibur II', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.response.value', from: 5, to: 3 },
  { name: 'Fairlight Excalibur II', type: 'cyberdeck', gate: { era: '2070s Cyberdecks (5e)' }, field: 'attributes.response.base', from: 5, to: 3 },
  { name: 'Spinrad Falcon', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.value', from: 1, to: 0 },
  { name: 'Spinrad Falcon', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.base', from: 1, to: 0 },
  { name: 'MCT-360', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.value', from: 2, to: 1 },
  { name: 'MCT-360', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.base', from: 2, to: 1 },
  { name: 'Renraku Kitsune', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.value', from: 2, to: 1 },
  { name: 'Renraku Kitsune', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.base', from: 2, to: 1 },
  { name: 'Renraku Kitsune', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'availability', from: '14/7 days', to: '4/7 days' },
  { name: 'Shiawase Cyber-6', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.memory.total', from: 3000, to: 1500 },
  { name: 'Shiawase Cyber-6', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.value', from: 1, to: 2 },
  { name: 'Shiawase Cyber-6', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.base', from: 1, to: 2 },
  { name: 'Shiawase Cyber-6', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'availability', from: '24/7 days', to: '4/7 days' },
  { name: 'Fairlight Excalibur III', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.value', from: 6, to: 3 },
  { name: 'Fairlight Excalibur III', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'attributes.response.base', from: 6, to: 3 },
  { name: 'Fairlight Excalibur III', type: 'cyberdeck', gate: { era: '2080s (6e)' }, field: 'availability', from: '34/7 days', to: '4/7 days' },
  // B. Vehicles — Rigger 3 Revised pp.171-193
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'attributes.speed.value', from: 0, to: 50 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'attributes.speed.base', from: 0, to: 50 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'attributes.accel.value', from: 22, to: 4 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'attributes.accel.base', from: 22, to: 4 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'attributes.sig.value', from: 0, to: 7 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'attributes.sig.base', from: 0, to: 7 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'attributes.autonav.value', from: 6, to: 4 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'attributes.autonav.base', from: 6, to: 4 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'streetIndex', from: 1, to: 0 },
  { name: 'USS New Hampshire Attack Sub', type: 'vehicle', bookPage: 'r3.187', field: 'bookPage', from: 'r3.187', to: 'r3.188' },
  { name: 'KM Triton Class Submarine', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.speed.value', from: 0, to: 30 },
  { name: 'KM Triton Class Submarine', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.speed.base', from: 0, to: 30 },
  { name: 'KM Triton Class Submarine', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.accel.value', from: 10, to: 1 },
  { name: 'KM Triton Class Submarine', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.accel.base', from: 10, to: 1 },
  { name: 'KM Triton Class Submarine', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.sig.value', from: 0, to: 5 },
  { name: 'KM Triton Class Submarine', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.sig.base', from: 0, to: 5 },
  { name: 'KM Triton Class Submarine', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.autonav.value', from: 5, to: 3 },
  { name: 'KM Triton Class Submarine', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.autonav.base', from: 5, to: 3 },
  { name: 'Saeder-Krupp D.J. Locker', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.sig.value', from: 0, to: 8 },
  { name: 'Saeder-Krupp D.J. Locker', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.sig.base', from: 0, to: 8 },
  { name: 'Saeder-Krupp D.J. Locker', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.autonav.value', from: 6, to: 2 },
  { name: 'Saeder-Krupp D.J. Locker', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.autonav.base', from: 6, to: 2 },
  { name: 'Vulkan Delphin RQ7(standard)', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.sig.value', from: 0, to: 8 },
  { name: 'Vulkan Delphin RQ7(standard)', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.sig.base', from: 0, to: 8 },
  { name: 'Vulkan Delphin RQ7(standard)', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.autonav.value', from: 6, to: 2 },
  { name: 'Vulkan Delphin RQ7(standard)', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.autonav.base', from: 6, to: 2 },
  { name: 'Vulkan Delphin RQ7(patrol)', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.sig.value', from: 0, to: 7 },
  { name: 'Vulkan Delphin RQ7(patrol)', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.sig.base', from: 0, to: 7 },
  { name: 'Vulkan Delphin RQ7(patrol)', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.autonav.value', from: 5, to: 2 },
  { name: 'Vulkan Delphin RQ7(patrol)', type: 'vehicle', bookPage: 'r3.188', field: 'attributes.autonav.base', from: 5, to: 2 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'attributes.speed.value', from: 0, to: 45 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'attributes.speed.base', from: 0, to: 45 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'attributes.accel.value', from: 20, to: 3 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'attributes.accel.base', from: 20, to: 3 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'attributes.sig.value', from: 0, to: 6 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'attributes.sig.base', from: 0, to: 6 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'attributes.autonav.value', from: 8, to: 3 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'attributes.autonav.base', from: 8, to: 3 },
  { name: 'KS Vaneyev Class Patrol Sub', type: 'vehicle', bookPage: 'r3.189', field: 'streetIndex', from: 1, to: 0 },
  { name: 'DocWagon SRT Ambulance', type: 'vehicle', bookPage: 'r3.170', field: 'cost', from: 341250, to: 341200 },
  { name: 'V-W Superkombi III(Pickup)', type: 'vehicle', bookPage: 'r3.171', field: 'attributes.cargo.value', from: 42, to: 4 },
  { name: 'V-W Superkombi III(Pickup)', type: 'vehicle', bookPage: 'r3.171', field: 'attributes.cargo.base', from: 42, to: 4 },
  { name: 'Hughes Airstar', type: 'vehicle', bookPage: 'r3.184', field: 'streetIndex', from: 1, to: 2 },
  { name: 'Doc Wagon CRT Air Unit', type: 'vehicle', bookPage: 'r3.184', field: 'attributes.cargo.value', from: 2, to: 25 },
  { name: 'Doc Wagon CRT Air Unit', type: 'vehicle', bookPage: 'r3.184', field: 'attributes.cargo.base', from: 2, to: 25 },
  { name: 'N-C Bergen(tractor)', type: 'vehicle', bookPage: 'r3.192', field: 'availability', from: '38/38 days', to: '-' },
  { name: 'CSS Stuart Class Corvette', type: 'vehicle', bookPage: 'r3.186', field: 'streetIndex', from: 1, to: 0 },
  { name: 'MF Akihito-Class Supercarrier', type: 'vehicle', bookPage: 'r3.186', field: 'streetIndex', from: 1, to: 0 },
  { name: 'Shiawase Aohana-Class Frigate', type: 'vehicle', bookPage: 'r3.186', field: 'streetIndex', from: 1, to: 0 },
  // B. Drones — Rigger 3 Revised pp.173-176
  { name: 'Ferret RPD-VI Perimeter Drone', type: 'vehicle', bookPage: 'r3.172', field: 'availability', from: '9/9 days', to: '2/24 hrs' },
  { name: 'Ferret RPD-VI Perimeter Drone', type: 'vehicle', bookPage: 'r3.172', field: 'streetIndex', from: 2, to: 1 },
  { name: 'FMC TADS Salamander', type: 'vehicle', bookPage: 'r3.172', field: 'availability', from: '2/48 hrs', to: '8/8 days' },
  { name: 'GM-Nissan Spotter', type: 'vehicle', bookPage: 'r3.175', field: 'attributes.handling.value', from: 3, to: 4 },
  { name: 'GM-Nissan Spotter', type: 'vehicle', bookPage: 'r3.175', field: 'attributes.handling.base', from: 3, to: 4 },
  { name: 'GM-Nissan Spotter', type: 'vehicle', bookPage: 'r3.175', field: 'attributes.handlingOffRoad.value', from: 3, to: 4 },
  { name: 'GM-Nissan Spotter', type: 'vehicle', bookPage: 'r3.175', field: 'attributes.handlingOffRoad.base', from: 3, to: 4 },
  // D. Cannon Companion firearms p.22
  { name: 'HK G38 Carbine', type: 'firearm', bookPage: 'cc.22', field: 'concealability', from: '2', to: '3' },
  { name: 'HK G38 Carbine', type: 'firearm', bookPage: 'cc.22', field: 'ammunition', from: '32(c)', to: '30(c)' },
  { name: 'HK G38 LMG', type: 'firearm', bookPage: 'cc.22', field: 'concealability', from: '2', to: '-' },
  { name: 'HK G38 LMG', type: 'firearm', bookPage: 'cc.22', field: 'ammunition', from: '32(c)', to: '30(c)' },
  { name: 'Steyr AUG-CSL Carbine', type: 'firearm', bookPage: 'cc.22', field: 'concealability', from: '2', to: '3' },
  { name: 'Steyr AUG-CSL Carbine', type: 'firearm', bookPage: 'cc.22', field: 'ammunition', from: '32(c)', to: '40(c)' },
  { name: 'Steyr AUG-CSL SMG', type: 'firearm', bookPage: 'cc.22', field: 'concealability', from: '2', to: '5' },
  { name: 'Steyr AUG-CSL SMG', type: 'firearm', bookPage: 'cc.22', field: 'ammunition', from: '32(c)', to: '40(c)' },
  { name: 'Steyr AUG-CSL LMG', type: 'firearm', bookPage: 'cc.22', field: 'concealability', from: '2', to: '-' },
  { name: 'Steyr AUG-CSL LMG', type: 'firearm', bookPage: 'cc.22', field: 'ammunition', from: '32(c)', to: '40(c)' },
  // D. IPE grenades — CC p.41
  { name: 'IPE Concussion Grenade', type: 'projectile', bookPage: 'cc.41', field: 'concealability', from: '6', to: '5' },
  { name: 'IPE Defensive AP Grenade', type: 'projectile', bookPage: 'cc.41', field: 'concealability', from: '6', to: '5' },
  { name: 'IPE Defensive HE Grenade', type: 'projectile', bookPage: 'cc.41', field: 'concealability', from: '6', to: '5' },
  { name: 'IPE Offensive AP Grenade', type: 'projectile', bookPage: 'cc.41', field: 'concealability', from: '6', to: '5' },
  { name: 'IPE Offensive HE Grenade', type: 'projectile', bookPage: 'cc.41', field: 'concealability', from: '6', to: '5' },
  // D. Smoke (IR) Mortar Round — CC p.43
  { name: 'Smoke (IR) Mortar Round', type: 'ammunition', bookPage: 'cc.43', field: 'streetIndex', from: '3', to: '2' },
  // D. BattleTac Master Component — CC p.54
  { name: 'Master Component', type: 'gear', bookPage: 'cc.55', field: 'availability', from: '1/1mth', to: '12/1mth' },
  { name: 'Master Component', type: 'gear', bookPage: 'cc.55', field: 'bookPage', from: 'cc.55', to: 'cc.54' },
  // D. Armour — CC pp.46-51
  { name: 'Heavy Military Armor', type: 'armor', bookPage: 'cc.51', field: 'availability', from: '28/1mth', to: '28/2mth' },
  { name: 'Armante "Dallas" Jacket', type: 'armor', bookPage: 'cc.46', field: 'concealability', from: '14', to: '12' },
  { name: 'Armante "Dallas" Jacket', type: 'armor', bookPage: 'cc.46', field: 'weight', from: 0.3, to: 1.5 },
  { name: 'Armante "London Fog" Chairman', type: 'armor', bookPage: 'cc.46', field: 'concealability', from: '12', to: '11' },
  { name: 'Armante "London Fog" Merlin', type: 'armor', bookPage: 'cc.46', field: 'concealability', from: '11', to: '12' },
  { name: 'Victory "Industrious" Jumpsuit', type: 'armor', bookPage: 'cc.49', field: 'cost', from: 540, to: 400 },
  { name: 'Victory "Industrious" Hardhat', type: 'armor', bookPage: 'cc.49', field: 'cost', from: 300, to: 25 },
  { name: 'Victory "Wild Hunt" Fatigues', type: 'armor', bookPage: 'cc.49', field: 'availability', from: '2/24hrs', to: '4/24hrs' },
  { name: 'Massaging Liners - Accessory', type: 'armor', bookPage: 'cc.49', field: 'availability', from: '+1/+1wk', to: '+2/+1wk' },
  // C. Tridlink Adapter — SR3 p.292
  { name: 'Tridlink Adapter', type: 'gear', bookPage: 'sr3.292', field: 'streetIndex', from: '2', to: '1' },
  // E. Miscellaneous Component Table — Matrix p.169
  { name: 'Audio Speakers', type: 'gear', bookPage: 'mat.169', field: 'availability', from: 'Always', to: '2/12 hrs' },
  { name: 'Casing (Higher Barrier rating)', type: 'gear', bookPage: 'mat.169', field: 'streetIndex', from: '.5', to: '2' },
  { name: 'Display Screen', type: 'gear', bookPage: 'mat.169', field: 'streetIndex', from: '2', to: '1' },
  { name: 'Off-Line Storage (per Mp)', type: 'gear', bookPage: 'mat.169', field: 'streetIndex', from: '2', to: '1' },
  { name: 'Power Cord', type: 'gear', bookPage: 'mat.169', field: 'cost', from: 15, to: 150 },
  // F. Man & Machine pp.14-91
  { name: 'Eye, Optiscan Link', type: 'cyberware', bookPage: 'mm.14', field: 'cost', from: 3000, to: 2500 },
  { name: 'Eye, Optiscan Link', type: 'cyberware', bookPage: 'mm.14', field: 'legalCode', from: '5P-N', to: '3P-N' },
  { name: 'Eye, Optiscan Receiver', type: 'cyberware', bookPage: 'mm.14', field: 'legalCode', from: '5P-N', to: '3P-N' },
  { name: 'Eye, Tool Laser', type: 'cyberware', bookPage: 'mm.14', field: 'availability', from: '8/2 weeks', to: '8/1 week' },
  { name: 'Eyes, Light Systems', type: 'cyberware', bookPage: 'mm.15', field: 'legalCode', from: '1.50', to: 'Legal' },
  { name: 'Eyes, L BrightLight', type: 'cyberware', bookPage: 'mm.15', field: 'essenceCost', from: 0.4, to: 0.2 },
  { name: 'Eyes, L BrightLight', type: 'cyberware', bookPage: 'mm.15', field: 'cost', from: 1200, to: 2200 },
  { name: 'Eyes, L Superflash', type: 'cyberware', bookPage: 'mm.15', field: 'cost', from: 1000, to: 500 },
  { name: 'Internal GPS', type: 'cyberware', bookPage: 'mm.17', field: 'availability', from: '6/8 days', to: '5/6 days' },
  { name: 'Interal Voice Mask', type: 'cyberware', bookPage: 'mm.18', field: 'legalCode', from: 'Legal', to: '6P-Q' },
  { name: 'Data Compactor', type: 'cyberware', bookPage: 'mm.22', field: 'cost', from: 9000, to: 9500 },
  { name: 'Data Compactor', type: 'cyberware', bookPage: 'mm.22', field: 'cost', from: 28000, to: 28500, level: 3 },   // p.20, a rated copy
  { name: 'Data Filter', type: 'cyberware', bookPage: 'mm.21', field: 'legalCode', from: '2P-R', to: 'Legal' },
  { name: 'Invoked Memory Stim', type: 'cyberware', bookPage: 'mm.21', field: 'availability', from: '4/48 hours', to: '10/2 months' },
  { name: 'Chipjack, Multi-slot 2', type: 'cyberware', bookPage: 'mm.22', field: 'streetIndex', from: 1, to: 0.9 },
  { name: 'Chipjack, Multi-slot 4', type: 'cyberware', bookPage: 'mm.22', field: 'streetIndex', from: 1, to: 0.9 },
  { name: 'BattleTac FDDM', type: 'cyberware', bookPage: 'mm.23', field: 'legalCode', from: '4P-R', to: '5P-R' },
  { name: 'BattleTac IVIS', type: 'cyberware', bookPage: 'mm.23', field: 'legalCode', from: '4P-R', to: '5P-R' },
  { name: 'Bone Lace, Kevlar', type: 'cyberware', bookPage: 'mm.27', field: 'legalCode', from: '6P-Q', to: '6P-N' },
  { name: 'Cyberfins', type: 'cyberware', bookPage: 'mm.27', field: 'legalCode', from: 'Legal', to: '3P-N' },
  { name: 'Flex Hands', type: 'cyberware', bookPage: 'mm.28', field: 'cost', from: 0, to: 8000 },
  { name: 'Range Finder', type: 'cyberware', bookPage: 'mm.32', field: 'streetIndex', from: 1, to: 1.5 },
  { name: 'Range Finder (SmrtLnk)', type: 'cyberware', bookPage: 'mm.32', field: 'streetIndex', from: 1, to: 1.5 },
  { name: 'Smartlink Processor', type: 'cyberware', bookPage: 'mm.31', field: 'streetIndex', from: 2, to: 1.5 },
  { name: 'Smartlink Processor II', type: 'cyberware', bookPage: 'mm.31', field: 'streetIndex', from: 1.5, to: 2 },
  { name: 'CyberSquirt(CYB)', type: 'cyberware', bookPage: 'mm.41', field: 'essenceCost', from: 0.3, to: 0.4 },
  { name: 'Nanite Facilitator', type: 'cyberware', bookPage: 'mm.91', field: 'availability', from: '18/2 months', to: '10/1 month' },
  { name: 'Nanite Hive', type: 'cyberware', bookPage: 'mm.91', field: 'availability', from: '10/1 month', to: '18/2 months' },
  { name: 'Nanite Hive', type: 'cyberware', bookPage: 'mm.91', field: 'legalCode', from: 'Legal', to: '4P-R' },
  { name: 'Nano-biomonitor, Guardian', type: 'cyberware', bookPage: 'mm.91', field: 'legalCode', from: 'Legal', to: '4P-R' },
  // G. Spells — MitS pp.141, 166, 168
  { name: 'Nightvision', type: 'spell', bookPage: 'mits.141', field: 'drain', from: '+1(M)', to: '+1(L)' },
  { name: 'Nightvision', type: 'spell', bookPage: 'mits.141', field: 'target', from: '6(R)', to: '6(V)' },
  { name: 'Intoxication', type: 'spell', bookPage: 'mits.142', field: 'target', from: 'B(T)', to: 'B(R)' },
  { name: 'Flame Aura', type: 'spell', bookPage: 'mits.147', field: 'range', from: 'LOS(A)', to: 'LOS' },
  { name: 'Glue', type: 'spell', bookPage: 'mits.147', field: 'range', from: 'LOS(A)', to: 'LOS' },
  // Book pages — the row's own page (0.10.0 rules check)
  ...PAGE_ROWS,
];

const BY_NAME = new Map();
for (const r of ROWS) (BY_NAME.get(r.name) ?? BY_NAME.set(r.name, []).get(r.name)).push(r);

/** The generated texts a document of this type may carry: `[field, text]` pairs for the document's current figures. */
export function generated(doc) {
  switch (doc.type) {
    case 'vehicle':
    case 'cyberdeck': {
      const e = VmDescriptions.entryOf(doc);
      return e ? [[VmDescriptions.fieldOf(doc), VmDescriptions.noteFor(e)]] : [];
    }
    case 'cyberware':
      return [[WareDescriptions.fieldOf(doc), WareDescriptions.noteFor(doc)]];
    case 'spell':
      return ['', ...SHIPPED_NOTES].map(note => ['description', describeSpell(doc, { note })]);
    default: {
      const weapon = WeaponDescriptions.entryOf(doc);
      const gear = GearDescriptions.entryOf(doc);
      return [
        ...(weapon ? [['description', WeaponDescriptions.noteFor(weapon)]] : []),
        ...(gear ? [[gear.field, GearDescriptions.withNote(doc, '')]] : []),
      ];
    }
  }
}

/** The update that corrects an owned copy (item, or vehicle/drone actor), or null. */
export function fixDoc(doc) {
  // A rated copy carries its level in the name ("Data Compactor [1]"), a contact's spell its Force ("Glue (F4)"); the row is for the family, and `from` picks the level.
  const stem = BY_NAME.has(doc?.name) ? doc?.name : String(doc?.name ?? '').replace(/ (\[\d+\]|\(F\d+\))$/, '');
  const out = applyRows(BY_NAME, { name: stem, type: doc?.type, system: doc?.system });
  if (!out) return null;
  const system = structuredClone(doc.system?.toObject?.() ?? doc.system);
  for (const [key, value] of Object.entries(out)) {
    const path = key.split('.').slice(1);
    const last = path.pop();
    path.reduce((o, k) => o[k], system)[last] = value;
  }
  const before = { name: doc.name, type: doc.type, system: doc.system };
  const after = { name: doc.name, type: doc.type, system };
  const now = generated(after);
  generated(before).forEach(([field, old], i) => {
    const next = now[i]?.[1];
    const text = out[`system.${field}`] ?? doc.system?.[field];
    if (old && next && old !== next && typeof text === 'string' && text.includes(old)) {
      out[`system.${field}`] = text.replace(old, () => next);
    }
  });
  return out;
}

export const BookNumbers0100 = { ROWS, fixDoc };

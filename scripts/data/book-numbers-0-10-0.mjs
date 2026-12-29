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
  // Firing modes — the weapon's own row, SR3 pp.278-279, wins over the Firing Mode Table by type (p.117). 0.8.0 had it the other way round;
  // the maintainer turned that ruling over 2026-12-29.
  { name: 'Defiance Super Shock', type: 'firearm', bookPage: 'sr3.278', field: 'mode', from: 'SS', to: 'SA' },
  { name: 'Ares Viper Slivergun', type: 'firearm', bookPage: 'sr3.278', field: 'mode', from: 'SA', to: 'SA/BF' },
  { name: 'AK-97 SMG/Carbine', type: 'firearm', bookPage: 'sr3.278', field: 'mode', from: 'SA/BF', to: 'SA/BF/FA' },
  { name: 'Heckler & Koch HK227', type: 'firearm', bookPage: 'sr3.278', field: 'mode', from: 'SA/BF', to: 'SA/BF/FA' },
  { name: 'Ingram Smartgun Mod. 20t', type: 'firearm', bookPage: 'sr3.278', field: 'mode', from: 'SA/BF', to: 'BF/FA' },
  { name: 'Uzi III', type: 'firearm', bookPage: 'sr3.278', field: 'mode', from: 'SA/BF', to: 'BF' },
  { name: 'Ingram Valiant', type: 'firearm', bookPage: 'sr3.279', field: 'mode', from: 'FA', to: 'BF/FA' },
  // Cyber-melee weapons — the implant's printed price, SR3 p.302 and M&M pp.17, 32, 42-43 (shipped at 0). `other` is the retractable version.
  // Hand Blade is absent: both shipped copies were `other`, so an owned one does not say whether it is the 7,500 or the 10,000 one.
  { name: 'Fangs', type: 'melee', bookPage: 'mm.43', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 5000 },
  { name: 'Fangs', type: 'melee', bookPage: 'mm.43', gate: { category: 'CYB' }, field: 'availability', from: '', to: '4/48hrs' },
  { name: 'Fangs', type: 'melee', bookPage: 'mm.43', gate: { category: 'other' }, field: 'cost', from: 0, to: 8000 },
  { name: 'Fangs', type: 'melee', bookPage: 'mm.43', gate: { category: 'other' }, field: 'availability', from: '', to: '5/48hrs' },
  { name: 'Horn Implants', type: 'melee', bookPage: 'mm.43', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 12000 },
  { name: 'Horn Implants', type: 'melee', bookPage: 'mm.43', gate: { category: 'CYB' }, field: 'availability', from: '', to: '4/48hrs' },
  { name: 'Horn Implants', type: 'melee', bookPage: 'mm.43', gate: { category: 'other' }, field: 'cost', from: 0, to: 16000 },
  { name: 'Horn Implants', type: 'melee', bookPage: 'mm.43', gate: { category: 'other' }, field: 'availability', from: '', to: '5/48hrs' },
  { name: 'Oral Dart', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 3600 },
  { name: 'Oral Dart', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'availability', from: '', to: '6/1wk' },
  { name: 'Oral Dart', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'streetIndex', from: '1', to: '2' },
  { name: 'Oral Gun', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 5600 },
  { name: 'Oral Gun', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'availability', from: '', to: '6/72hrs' },
  { name: 'Oral Gun', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'streetIndex', from: '1', to: '3' },
  { name: 'Oral Slasher', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 10500 },
  { name: 'Oral Slasher', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'availability', from: '', to: '8/1wk' },
  { name: 'Oral Slasher', type: 'melee', bookPage: 'mm.17', gate: { category: 'CYB' }, field: 'streetIndex', from: '1', to: '2.5' },
  { name: 'Retract. Climbing Claws', type: 'melee', bookPage: 'mm.31', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 10000 },
  { name: 'Retract. Climbing Claws', type: 'melee', bookPage: 'mm.31', gate: { category: 'CYB' }, field: 'availability', from: '', to: '5/72hrs' },
  { name: 'Retract. Climbing Claws', type: 'melee', bookPage: 'mm.31', gate: { category: 'CYB' }, field: 'streetIndex', from: '1', to: '1.5' },
  { name: 'Shock Hand', type: 'melee', bookPage: 'mm.43', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 1300 },
  { name: 'Shock Hand', type: 'melee', bookPage: 'mm.43', gate: { category: 'CYB' }, field: 'availability', from: '', to: '6/4days' },
  { name: 'Shock Hand', type: 'melee', bookPage: 'mm.43', gate: { category: 'CYB' }, field: 'streetIndex', from: '1', to: '2' },
  { name: 'Venom Sack', type: 'melee', bookPage: 'mm.42', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 500 },
  { name: 'Venom Sack', type: 'melee', bookPage: 'mm.42', gate: { category: 'CYB' }, field: 'availability', from: '', to: '4/48hrs' },
  { name: 'Venom Sack', type: 'melee', bookPage: 'mm.42', gate: { category: 'CYB' }, field: 'streetIndex', from: '1', to: '2' },
  { name: 'H.Razor', type: 'melee', bookPage: 'sr3.302', gate: { category: 'other' }, field: 'cost', from: 0, to: 9000 },
  { name: 'H.Razor', type: 'melee', bookPage: 'sr3.302', gate: { category: 'other' }, field: 'availability', from: '', to: '5/72hrs' },
  { name: 'Hand Razors', type: 'melee', bookPage: 'sr3.302', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 4500 },
  { name: 'Hand Razors', type: 'melee', bookPage: 'sr3.302', gate: { category: 'CYB' }, field: 'availability', from: '', to: '3/72hrs' },
  { name: 'Razors(CYB)  1', type: 'melee', bookPage: 'sr3.302', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 8500 },
  { name: 'Razors(CYB)  1', type: 'melee', bookPage: 'sr3.302', gate: { category: 'CYB' }, field: 'availability', from: '', to: '6/72hrs' },
  { name: 'Spur', type: 'melee', bookPage: 'sr3.302', gate: { category: 'CYB' }, field: 'cost', from: 0, to: 7000 },
  { name: 'Spur', type: 'melee', bookPage: 'sr3.302', gate: { category: 'CYB' }, field: 'availability', from: '', to: '3/72hrs' },
  { name: 'Spur', type: 'melee', bookPage: 'sr3.302', gate: { category: 'other' }, field: 'cost', from: 0, to: 11500 },
  { name: 'Spur', type: 'melee', bookPage: 'sr3.302', gate: { category: 'other' }, field: 'availability', from: '', to: '5/72hrs' },
  // Cannon Companion pp.38-39 prices these by the ten; a single round is a tenth (it was rounded up).
  { name: 'Flare Rnds (1)', type: 'ammunition', bookPage: 'cc.39', field: 'cost', from: 3, to: 2.5 },
  { name: 'Glazer Rnds (1)', type: 'ammunition', bookPage: 'cc.38', field: 'cost', from: 8, to: 7.5 },
  { name: 'Stun Rnds (1)', type: 'ammunition', bookPage: 'cc.39', field: 'cost', from: 3, to: 2.5 },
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
  // ── The gear read against the printed tables (2026-12-27) ──
  // Rangefinder — CC p.33: top mount
  { name: 'Rangefinder (Weapon)', type: 'gear', bookPage: 'cc.33', field: 'mount', from: 'Top/Under', to: 'Top' },
  // CC p.33: weight 1 each (the maintainer, 2026-12-29); the concealable quick-draw holster stays 0.1
  { name: 'Rangefinder (Weapon)', type: 'gear', bookPage: 'cc.33', field: 'weight', from: 0.1, to: 1 },
  { name: 'Quick Draw Holster (Stand.) (Weapon)', type: 'gear', bookPage: 'cc.33', field: 'weight', from: 0.1, to: 1 },
  // Cannon Companion pp.38-40 — tables priced per 10; one round is a tenth
  { name: 'Net Rnds (Large)', type: 'ammunition', bookPage: 'cc.40', field: 'cost', from: 3000, to: 300 },
  { name: 'Net Rnds (Large)', type: 'ammunition', bookPage: 'cc.40', field: 'weight', from: 7.5, to: 0.75 },
  { name: 'Net Rnds (Normal)', type: 'ammunition', bookPage: 'cc.40', field: 'cost', from: 1500, to: 150 },
  { name: 'Net Rnds (Normal)', type: 'ammunition', bookPage: 'cc.40', field: 'weight', from: 5, to: 0.5 },
  { name: 'Speargun Spears', type: 'ammunition', bookPage: 'cc.40', field: 'cost', from: 500, to: 50 },
  { name: 'Speargun Spears', type: 'ammunition', bookPage: 'cc.40', field: 'weight', from: 10, to: 1 },
  { name: 'Speargun Spears', type: 'ammunition', bookPage: 'cc.40', field: 'concealability', from: '8', to: '3' },
  { name: 'Big D (Cost 200¥)', type: 'ammunition', bookPage: 'cc.39', field: 'weight', from: 1, to: 0.1 },
  { name: 'Anti-Personnel Mine', type: 'ammunition', bookPage: 'cc.42', field: 'cost', from: 10, to: 0 },
  // Man & Machine p.116 (dart .15 per 10), pp.118-120 (toxins)
  { name: 'Dart, Atropine', type: 'ammunition', bookPage: 'mm.116', field: 'weight', from: 0.01, to: 0.015 },
  { name: 'Dart, Atropine', type: 'ammunition', bookPage: 'mm.116', field: 'damage', from: '6D', to: '7D' },
  { name: 'Dart, Cyanide', type: 'ammunition', bookPage: 'mm.116', field: 'weight', from: 0.01, to: 0.015 },
  { name: 'Dart, Empty', type: 'ammunition', bookPage: 'mm.116', field: 'weight', from: 0.01, to: 0.015 },
  { name: 'Dart, Hyper', type: 'ammunition', bookPage: 'mm.119', field: 'weight', from: 0.01, to: 0.015 },
  { name: 'Dart, Insecticide', type: 'ammunition', bookPage: 'mm.113', field: 'weight', from: 0.01, to: 0.015 },
  { name: 'Dart, MAO', type: 'ammunition', bookPage: 'mm.119', field: 'weight', from: 0.01, to: 0.015 },
  { name: 'Dart, MAO', type: 'ammunition', bookPage: 'mm.119', field: 'damage', from: 'Special', to: '12L Stun' },
  { name: 'Dart, MAO', type: 'ammunition', bookPage: 'mm.119', field: 'bookPage', from: 'mm.119', to: 'mm.120' },
  { name: 'Arsenic', type: 'drug', bookPage: 'sr3.250', field: 'vector', from: 'Injection', to: 'Ingestion' },
  { name: 'Arsenic', type: 'drug', bookPage: 'sr3.250', field: 'bookPage', from: 'sr3.250', to: 'mm.118' },
  { name: 'Green Ring 3', type: 'drug', bookPage: 'sr3.250', field: 'damage', from: '8D', to: '8S' },
  { name: 'Green Ring 3', type: 'drug', bookPage: 'sr3.250', field: 'bookPage', from: 'sr3.250', to: 'mm.119' },
  { name: 'Green Ring 8', type: 'drug', bookPage: 'sr3.250', field: 'damage', from: '10D', to: '10S' },
  { name: 'Green Ring 8', type: 'drug', bookPage: 'sr3.250', field: 'bookPage', from: 'sr3.250', to: 'mm.119' },
  { name: 'Ebola Plus (1 dose)', type: 'drug', bookPage: 'sota.30', field: 'vector', from: '', to: 'Air, contact, injection' },
  { name: 'Ebola Plus (1 dose)', type: 'drug', bookPage: 'sota.30', field: 'speed', from: '', to: 'Varies' },
  { name: 'Gamma-Anthrax (1 dose)', type: 'drug', bookPage: 'sota.30', field: 'vector', from: '', to: 'Air, contact, injection' },
  { name: 'Gamma-Anthrax (1 dose)', type: 'drug', bookPage: 'sota.30', field: 'speed', from: '', to: 'Special' },
  // Outfit components — CC pp.46, 49: the printed fractions
  { name: 'Armante "Dallas" Shirt', type: 'armor', bookPage: 'cc.46', field: 'ballistic', from: 1, to: 0.75 },
  { name: 'Armante "Dallas" Shirt', type: 'armor', bookPage: 'cc.46', field: 'weight', from: 0.3, to: 0.1 },
  { name: 'Armante "Dallas" Short Jacket', type: 'armor', bookPage: 'cc.46', field: 'concealability', from: '14', to: '13' },
  { name: 'Armante "Dallas" Short Jacket', type: 'armor', bookPage: 'cc.46', field: 'impact', from: 1, to: 0.5 },
  { name: 'Armante "Dallas" Short Jacket', type: 'armor', bookPage: 'cc.46', field: 'weight', from: 0.3, to: 0.5 },
  { name: 'Armante "Dallas" Slacks', type: 'armor', bookPage: 'cc.46', field: 'ballistic', from: 1, to: 0.75 },
  { name: 'Armante "Dallas" Slacks', type: 'armor', bookPage: 'cc.46', field: 'impact', from: 0, to: 0.25 },
  { name: 'Armante "Dallas" Slacks', type: 'armor', bookPage: 'cc.46', field: 'weight', from: 0.3, to: 0.1 },
  { name: 'Armante "Dallas" Vest', type: 'armor', bookPage: 'cc.46', field: 'ballistic', from: 3, to: 0.5 },
  { name: 'Armante "Dallas" Vest', type: 'armor', bookPage: 'cc.46', field: 'impact', from: 1, to: 0.25 },
  { name: 'Armante "Dallas" Vest', type: 'armor', bookPage: 'cc.46', field: 'weight', from: 0.3, to: 0.5 },
  { name: 'V-Island "Actioneer" Jacket', type: 'armor', bookPage: 'cc.49', field: 'ballistic', from: 2, to: 1.5 },
  { name: 'V-Island "Actioneer" Shirt', type: 'armor', bookPage: 'cc.49', field: 'ballistic', from: 2, to: 1.5 },
  { name: 'V-Island "Actioneer" Shirt', type: 'armor', bookPage: 'cc.49', field: 'impact', from: 1, to: 0.5 },
  { name: 'V-Island "Actioneer" Slacks', type: 'armor', bookPage: 'cc.49', field: 'impact', from: 1, to: 0.5 },
  { name: 'V-Island "Sleeping Tiger" Vest', type: 'armor', bookPage: 'cc.49', field: 'ballistic', from: 1, to: 0.5 },
  { name: 'V-Island "Sleeping Tiger" Jack.8', type: 'armor', bookPage: 'cc.49', field: 'ballistic', from: 1, to: 0.5 },
  { name: 'V-Island "Sleeping Tiger" Jack.8', type: 'armor', bookPage: 'cc.49', field: 'name', from: 'V-Island "Sleeping Tiger" Jack.8', to: 'V-Island "Sleeping Tiger" Shirt' },
  { name: 'V-Island "Sleeping Tiger" Slac.8', type: 'armor', bookPage: 'cc.49', field: 'ballistic', from: 1, to: 0.5 },
  { name: 'V-Island "Sleeping Tiger" Slac.8', type: 'armor', bookPage: 'cc.49', field: 'impact', from: 2, to: 1.5 },
  { name: 'V-Island "Sleeping Tiger" Slac.8', type: 'armor', bookPage: 'cc.49', field: 'name', from: 'V-Island "Sleeping Tiger" Slac.8', to: 'V-Island "Sleeping Tiger" Jacket' },
  { name: 'V-Island "Sleeping Tiger" Shir.8', type: 'armor', bookPage: 'cc.49', field: 'ballistic', from: 1, to: 0.5 },
  { name: 'V-Island "Sleeping Tiger" Shir.8', type: 'armor', bookPage: 'cc.49', field: 'impact', from: 1, to: 0.5 },
  { name: 'V-Island "Sleeping Tiger" Shir.8', type: 'armor', bookPage: 'cc.49', field: 'name', from: 'V-Island "Sleeping Tiger" Shir.8', to: 'V-Island "Sleeping Tiger" Slacks/Skirt' },
  { name: 'V-Island "Sleeping Tiger" Jack', type: 'armor', bookPage: 'cc.49', field: 'ballistic', from: 1, to: 0.5 },
  { name: 'V-Island "Sleeping Tiger" Jack', type: 'armor', bookPage: 'cc.49', field: 'name', from: 'V-Island "Sleeping Tiger" Jack', to: 'V-Island "Sleeping Tiger" Vest' },
  { name: 'V-Island "Sleeping Tiger" Slac', type: 'armor', bookPage: 'cc.49', field: 'name', from: 'V-Island "Sleeping Tiger" Slac', to: 'V-Island "Grand Dame" Gown' },
  // Weight N + the wearer's Body — SR3 p.284, CC p.51
  { name: 'Light Security Armor', type: 'armor', bookPage: 'sr3.284', field: 'weight', from: 0, to: 9 },
  { name: 'Light Security Armor', type: 'armor', bookPage: 'sr3.284', field: 'weightPlusBody', from: false, to: true },
  { name: 'Medium Security Armor', type: 'armor', bookPage: 'sr3.284', field: 'weight', from: 0, to: 11 },
  { name: 'Medium Security Armor', type: 'armor', bookPage: 'sr3.284', field: 'weightPlusBody', from: false, to: true },
  { name: 'Heavy Security Armor', type: 'armor', bookPage: 'sr3.284', field: 'weight', from: 0, to: 13 },
  { name: 'Heavy Security Armor', type: 'armor', bookPage: 'sr3.284', field: 'weightPlusBody', from: false, to: true },
  { name: 'Light Military Armor', type: 'armor', bookPage: 'cc.51', field: 'weight', from: 0, to: 12 },
  { name: 'Light Military Armor', type: 'armor', bookPage: 'cc.51', field: 'weightPlusBody', from: false, to: true },
  { name: 'Medium Military Armor', type: 'armor', bookPage: 'cc.51', field: 'weight', from: 0, to: 14 },
  { name: 'Medium Military Armor', type: 'armor', bookPage: 'cc.51', field: 'weightPlusBody', from: false, to: true },
  { name: 'Heavy Military Armor', type: 'armor', bookPage: 'cc.51', field: 'weight', from: 0, to: 16 },
  { name: 'Heavy Military Armor', type: 'armor', bookPage: 'cc.51', field: 'weightPlusBody', from: false, to: true },
  { name: 'Smart Goggles 2 (Armor)', type: 'armor', bookPage: 'mm.32', field: 'weight', from: 0, to: 0.1 },
  { name: 'Smart Goggles 2 (Armor)', type: 'armor', bookPage: 'mm.32', field: 'availability', from: '-', to: '4/36hrs' },
  // Implants — M&M pp.18-28, 65-77, 92, 154; SR3 pp.296, 302
  { name: 'Chemical Gland template', type: 'bioware', bookPage: 'mm.064', field: 'cost', from: 1000000, to: 30000 },
  { name: 'Chloroplast Skin', type: 'bioware', bookPage: 'mm.075', field: 'bookPage', from: 'mm.075', to: 'mm.076' },
  { name: 'Cultured Tailored Pheromones', type: 'bioware', bookPage: 'mm.070', field: 'availability', from: '12/14 days', to: '14/70 days' },
  { name: '+DS Scanner', type: 'cyberware', bookPage: 'mm.28', field: 'availability', from: '1/1 hours', to: '' },
  { name: '+DS Scanner', type: 'cyberware', bookPage: 'mm.28', field: 'legalCode', from: '4P-N', to: '' },
  { name: '+High Frequency Modification', type: 'cyberware', bookPage: 'mm.18', field: 'legalCode', from: 'Legal', to: '6P-Q' },
  { name: '+Low Frequency Modification', type: 'cyberware', bookPage: 'mm.18', field: 'legalCode', from: 'Legal', to: '6P-Q' },
  { name: 'Chiplack, Multi-slot 3', type: 'cyberware', bookPage: 'mm.22', field: 'streetIndex', from: 1, to: 0.9 },
  { name: 'Dermal Sheath Ruthenium', type: 'cyberware', bookPage: 'mm.28', field: 'essenceCost', from: 0.7, to: 0.9 },
  { name: 'Dermal Sheath Ruthenium', type: 'cyberware', bookPage: 'mm.28', field: 'streetIndex', from: 1.5, to: 1.75 },
  { name: 'Dermal Sheath Ruthenium', type: 'cyberware', bookPage: 'mm.28', field: 'essenceCost', from: 1.4, to: 1.6, level: 2 },
  { name: 'Dermal Sheath Ruthenium', type: 'cyberware', bookPage: 'mm.28', field: 'essenceCost', from: 2.1, to: 2.3, level: 3 },
  { name: 'Induction Datajack', type: 'cyberware', bookPage: 'mm.21', field: 'availability', from: '0/0', to: '5/4 days' },
  { name: 'Router', type: 'cyberware', bookPage: 'mm.22', field: 'availability', from: '0/0', to: 'Always' },
  { name: 'Router Port (Headware)', type: 'cyberware', bookPage: 'mm.22', field: 'availability', from: '0/0', to: 'Always' },
  { name: 'Router Port (Non-Headware)', type: 'cyberware', bookPage: 'mm.22', field: 'availability', from: '0/0', to: 'Always' },
  { name: 'Nano Cyberware Repair Unit-> 1', type: 'cyberware', bookPage: 'mm.92', field: 'cost', from: 10, to: 0 },
  { name: 'Optical Memory Chip (Cyberlimb)', type: 'cyberware', bookPage: 'sr3.296', field: 'cost', from: 750, to: 50 },
  { name: 'Wired Reflexes [2](step)', type: 'cyberware', bookPage: 'sr3.302', field: 'bookPage', from: 'sr3.302', to: 'sr3.302,mm.154' },
  { name: 'Wired Reflexes [3](step)', type: 'cyberware', bookPage: 'sr3.302', field: 'bookPage', from: 'sr3.302', to: 'sr3.302,mm.154' },
  // Firearms — CC pp.19, 23, 78; SotA2064 p.35
  { name: 'Morrissey Elite', type: 'firearm', bookPage: 'cc.19', field: 'ammunition', from: '5(c)', to: '12(c)' },
  { name: 'Mossberg CMDT', type: 'firearm', bookPage: 'cc.23', field: 'concealability', from: '4', to: '2' },
  { name: 'Mossberg CMDT', type: 'firearm', bookPage: 'cc.23', field: 'damage', from: '8S', to: '9S' },
  { name: 'Mossberg SM-CMDT', type: 'firearm', bookPage: 'cc.23', field: 'concealability', from: '4', to: '2' },
  { name: 'Mossberg SM-CMDT', type: 'firearm', bookPage: 'cc.23', field: 'damage', from: '8S', to: '9S' },
  { name: 'Savalette Guardian SL2', type: 'firearm', bookPage: 'cc.19', field: 'cost', from: 2250, to: 900 },
  { name: 'Ares Thunderer', type: 'firearm', bookPage: 'cc.78', field: 'concealability', from: '0', to: '1' },
  { name: 'Briefcase Rocket', type: 'firearm', bookPage: 'sta2.35', field: 'damage', from: '(As Briefcase Rocket)', to: '12D' },
  { name: 'Briefcase Rocket', type: 'firearm', bookPage: 'sta2.35', field: 'availability', from: '8/96hrs', to: '' },
  // Melee — CC p.11 (improvised weapons), M&M pp.17, 32, 42
  { name: 'Chain', type: 'melee', bookPage: 'cc.11', field: 'damage', from: '(STR+2)M Stun', to: '(STR)S' },
  { name: 'Chainsaw', type: 'melee', bookPage: 'cc.11', field: 'damage', from: '(STR+2)S', to: '(STR+2)M' },
  { name: 'Oral Dart', type: 'melee', bookPage: 'mm.17', field: 'damage', from: 'DAM', to: 'Special' },
  { name: 'Oral Dart', type: 'melee', bookPage: 'mm.17', field: 'concealability', from: '', to: '10' },
  { name: 'Oral Gun', type: 'melee', bookPage: 'mm.17', field: 'concealability', from: '', to: '9' },
  { name: 'Oral Slasher', type: 'melee', bookPage: 'mm.17', field: 'concealability', from: '', to: '10' },
  { name: 'Venom Sack', type: 'melee', bookPage: 'mm.42', field: 'damage', from: '(STR)M', to: '' },
  { name: 'Retract. Climbing Claws', type: 'melee', bookPage: 'mm.31', field: 'bookPage', from: 'mm.31', to: 'mm.32' },
  // Gear — Matrix p.169, SR3 pp.282, 290, CC p.53, M&M pp.32, 96, 111, MitS p.170
  { name: 'Broadcast Decryption', type: 'gear', bookPage: 'sr3.290', field: 'availability', from: '1', to: '' },
  { name: 'ECCM [1] (base, free)', type: 'gear', bookPage: 'sr3.290', field: 'availability', from: '+1per', to: '' },
  { name: 'Gel Packs (See Rules) (Armor)', type: 'gear', bookPage: 'cc.53', field: 'cost', from: 5, to: 0 },
  { name: 'Gel Packs (See Rules) (Armor)', type: 'gear', bookPage: 'cc.53', field: 'weight', from: 25, to: 0 },
  { name: 'Monowire (per meter)', type: 'gear', bookPage: 'mm.95', field: 'bookPage', from: 'mm.95', to: 'mm.96' },
  { name: 'Nanoscanner', type: 'gear', bookPage: 'mm.95', field: 'bookPage', from: 'mm.95', to: 'mm.96' },
  { name: 'Savior Adv. Medkit', type: 'gear', bookPage: 'mm.95', field: 'bookPage', from: 'mm.95', to: 'mm.96' },
  { name: 'Supplies 21', type: 'gear', bookPage: 'mm.96', field: 'name', from: 'Supplies 21', to: 'Savior Supplies' },
  { name: 'Biofiber Nutrient Solution per meter', type: 'gear', bookPage: 'mits.170', field: 'name', from: 'Biofiber Nutrient Solution per meter', to: 'Biofiber Nutrient Solution per square meter' },
  { name: 'Dikote TM (100 cm^3)', type: 'medical', bookPage: 'mm.111', field: 'name', from: 'Dikote TM (100 cm^3)', to: 'Dikote TM (100 cm^2)' },
  { name: 'Smartgun, internal (Weapon)', type: 'gear', bookPage: 'sr3.282', field: 'weight', from: 0, to: 0.5 },
  { name: 'Smartlink-2 Modification, Internal (Weapon)', type: 'gear', bookPage: 'mm.32', field: 'weight', from: 0, to: 0.25 },
  // Gunsmithing changes — CC pp.80-83 print an installation test and no Availability
  { name: 'Custom Finish (Weapon)', type: 'gear', bookPage: 'cc.80', field: 'availability', from: '1/24hrs', to: '' },
  { name: 'Embossing (Weapon)', type: 'gear', bookPage: 'cc.80', field: 'availability', from: '1/12hrs', to: '' },
  { name: 'Extended Clip (Weapon)', type: 'gear', bookPage: 'cc.81', field: 'availability', from: '1/8hrs', to: '' },
  { name: 'Full-Auto (Weapon)', type: 'gear', bookPage: 'cc.82', field: 'availability', from: '1/72hrs', to: '' },
  { name: 'Personalized Grip (Weapon)', type: 'gear', bookPage: 'cc.82', field: 'availability', from: '1/24hrs', to: '' },
  { name: 'Remove Safety (Weapon)', type: 'gear', bookPage: 'cc.82', field: 'availability', from: '1/18hrs', to: '' },
  { name: 'Remove Trigger (Weapon)', type: 'gear', bookPage: 'cc.82', field: 'availability', from: '1/24hrs', to: '' },
  { name: 'Sawed-Off Shotgun Barrel (Weapon)', type: 'gear', bookPage: 'cc.83', field: 'availability', from: '1/2hrs', to: '' },
  { name: 'Secondary Weapon (trap) (Weapon)', type: 'gear', bookPage: 'cc.81', field: 'availability', from: '1/48hrs', to: '' },
  { name: 'Voice Activation (Weapon)', type: 'gear', bookPage: 'cc.81', field: 'availability', from: '1/24hrs', to: '' },
  // Vehicle customization — R3R pp.127-153; SR3 p.312
  { name: 'Ablative Armor (Vehicle)', type: 'vehiclemod', bookPage: 'r3.131', field: 'installTime', from: '6 hrs/no test needed', to: '6 hrs/Vehicle B/R(4)' },
  { name: 'Adjusted Controls(Dwarf) (Vehicle)', type: 'vehiclemod', bookPage: 'r3.127', field: 'installEquipment', from: '40 hrs/Vehicle B/R(4)', to: 'Vehicle Facility' },
  { name: 'Adjusted Controls(Dwarf) (Vehicle)', type: 'vehiclemod', bookPage: 'r3.127', field: 'installTime', from: 'Vehicle Facility', to: '40 hrs/Vehicle B/R(4)' },
  { name: 'Adjusted Controls(Other) (Vehicle)', type: 'vehiclemod', bookPage: 'r3.127', field: 'installEquipment', from: '40 hrs/Vehicle B/R(4)', to: 'Vehicle Facility' },
  { name: 'Adjusted Controls(Other) (Vehicle)', type: 'vehiclemod', bookPage: 'r3.127', field: 'installTime', from: 'Vehicle Facility', to: '40 hrs/Vehicle B/R(4)' },
  { name: 'Adjusted Controls(Troll) (Vehicle)', type: 'vehiclemod', bookPage: 'r3.127', field: 'installEquipment', from: '40 hrs/Vehicle B/R(4)', to: 'Vehicle Facility' },
  { name: 'Adjusted Controls(Troll) (Vehicle)', type: 'vehiclemod', bookPage: 'r3.127', field: 'installTime', from: 'Vehicle Facility', to: '40 hrs/Vehicle B/R(4)' },
  { name: 'Bench Seat (Vehicle)', type: 'vehiclemod', bookPage: 'r3.153', field: 'installEquipment', from: 'Vehicle Shop', to: 'Vehicle Facility' },
  { name: 'Bench Seat (Vehicle)', type: 'vehiclemod', bookPage: 'r3.153', field: 'load', from: '100kg', to: '150kg' },
  { name: 'Folding Bench Seat (Vehicle)', type: 'vehiclemod', bookPage: 'r3.153', field: 'installEquipment', from: 'Vehicle Shop', to: 'Vehicle Facility' },
  { name: 'Folding Bench Seat (Vehicle)', type: 'vehiclemod', bookPage: 'r3.153', field: 'load', from: '100kg', to: '150kg' },
  { name: 'Bucket Seat (Vehicle)', type: 'vehiclemod', bookPage: 'r3.153', field: 'installEquipment', from: 'Vehicle Shop', to: 'Vehicle Facility' },
  { name: 'Bike Gyro-Stabilization Gear (Vehicle)', type: 'vehiclemod', bookPage: 'r3.129', field: 'cost', from: 125, to: 0 },
  { name: 'Concealed Armor (Vehicle)', type: 'vehiclemod', bookPage: 'r3.132', field: 'installTime', from: '8 hrs/Vehicle B/R(1)', to: 'Armor*8 hrs/Vehicle B/R(Armor/3)' },
  { name: 'Vehicle Armor (Vehicle)', type: 'vehiclemod', bookPage: 'r3.131', field: 'installTime', from: '8 hrs/Vehicle B/R(1)', to: 'Armor*8 hrs/Vehicle B/R(Armor/3)' },
  { name: 'External Missile Mount (Vehicle)', type: 'vehiclemod', bookPage: 'r3.138', field: 'installEquipment', from: 'Vehicle Facility', to: 'Aircraft Facility' },
  { name: 'Internal Missile Mount (Vehicle)', type: 'vehiclemod', bookPage: 'r3.138', field: 'installEquipment', from: 'Vehicle Facility', to: 'Aircraft Facility' },
  { name: 'Mini-Turret (Vehicle)', type: 'vehiclemod', bookPage: 'sr3.312,r3.139', field: 'availability', from: 'GM', to: '12/30days' },
  { name: 'Small Turret (Vehicle)', type: 'vehiclemod', bookPage: 'sr3.312,r3.139', field: 'availability', from: 'GM', to: '12/30days' },
  { name: 'Power Amplifier (Vehicle)', type: 'vehiclemod', bookPage: 'r3.146', field: 'installEquipment', from: 'Vehicle Shop', to: 'Vehicle Facility' },
  { name: 'Smart Armor System (Vehicle)', type: 'vehiclemod', bookPage: 'r3.133', field: 'installTime', from: 'Body*40 hrs/Dem(4)+Elec(40)+Comp(4)', to: 'Body*40 hrs/Dem(4)+Elec(4)+Comp(4)' },
  { name: 'Medium Naval Gun', type: 'vehicleweapon', bookPage: 'r3.88', field: 'mode', from: 'SA', to: 'SS' },
  { name: 'Medium Naval Gun', type: 'vehicleweapon', bookPage: 'r3.88', field: 'damage', from: '11LN', to: '11MN' },
  { name: 'Piranha Launcher', type: 'vehicleweapon', bookPage: 'r3.88', field: 'ammunition', from: '8', to: 'NA' },
  // Vehicles — SR3 pp.309-310, R3R pp.182-186
  { name: 'MF Akihito-Class Supercarrier', type: 'vehicle', bookPage: 'r3.186', field: 'cost', from: 999999999, to: 9000000000 },
  ...PAGE_ROWS,
];

/** The installation test the gunsmithing changes print (CC pp.80-83), put where the pack's own text has it. An edited text is left alone. */
const INSTALLS = [
  ['Custom Finish (Weapon)', 'cc.80', '4/24 hours'],
  ['Embossing (Weapon)', 'cc.80', '4/12 hours'],
  ['Extended Clip (Weapon)', 'cc.81', '3/8 hours'],
  ['Full-Auto (Weapon)', 'cc.82', '9/72 hours'],
  ['Personalized Grip (Weapon)', 'cc.82', '5/24 hours'],
  ['Remove Safety (Weapon)', 'cc.82', '5/18 hours'],
  ['Remove Trigger (Weapon)', 'cc.82', '5/24 hours'],
  ['Sawed-Off Shotgun Barrel (Weapon)', 'cc.83', '3/2 hours'],
  ['Secondary Weapon (trap) (Weapon)', 'cc.81', '8/48 hours'],
  ['Voice Activation (Weapon)', 'cc.81', '6/24 hours'],
];
export const INSTALL_ROWS = INSTALLS.map(([name, bookPage, test]) => ({ name, type: 'gear', bookPage, field: 'description', op: 'replace',
  find: '</p>\n<div class="sr3e-mod-note">', with: `<br><strong>Installation (TN/base time):</strong> ${test}</p>\n<div class="sr3e-mod-note">` }));

const BY_NAME = new Map();
for (const r of [...ROWS, ...INSTALL_ROWS]) (BY_NAME.get(r.name) ?? BY_NAME.set(r.name, []).get(r.name)).push(r);

/** The generated texts a document of this type may carry: `[field, text]` pairs for the document's current figures. */
export function generated(doc) {
  switch (doc.type) {
    case 'vehicle':
    case 'cyberdeck': {
      const e = VmDescriptions.entryOf(doc);
      return e ? [[VmDescriptions.fieldOf(doc), VmDescriptions.noteFor(e)]] : [];
    }
    case 'cyberware':
    case 'bioware':
    case 'drug':
    case 'medical':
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
    if (key === 'name') continue;
    const path = key.split('.').slice(1);
    const last = path.pop();
    path.reduce((o, k) => o[k], system)[last] = value;
  }
  const before = { name: doc.name, type: doc.type, system: doc.system };
  // A rename keeps the copy's own "[N]" ("Supplies 21 [6]" → "Savior Supplies [6]").
  if (out.name) out.name += String(doc.name).slice(stem.length);
  const after = { name: out.name ?? doc.name, type: doc.type, system };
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

export const BookNumbers0100 = { ROWS, INSTALL_ROWS, fixDoc };

/**
 * APDS against vehicles and drones · SR3 p.116: "APDS halves (round down) the Ballistic Rating of armor … APDS
 * ammunition is not anti-vehicular and is therefore treated as normal ammunition against vehicles and drones."
 */
import { readFileSync } from 'node:fs';
const { Apds } = await import('../scripts/data/apds.mjs');

export const name = 'apds';

export async function run(t) {
  t.eq('APDS halves a person\'s Ballistic, round down: 5 → 2', [Apds.resolve(5, false).ballistic, Apds.resolve(5, false).halved], [2, true]);
  t.is('…8 → 4', Apds.resolve(8, false).ballistic, 4);
  t.eq('against a vehicle or drone the Armor stands: 6 → 6', [Apds.resolve(6, true).ballistic, Apds.resolve(6, true).halved], [6, false]);
  t.ok('…and the card says why', /not anti-vehicular/.test(Apds.resolve(6, true).note));
  /* AV rounds against non-vehicles use the APDS rules (CC p.36); AV blasts do not. */
  t.ok('an AV round at a person acts as APDS', Apds.avActsAsApds('antiVehicle', false, false));
  t.ok('…not at a vehicle', !Apds.avActsAsApds('antiVehicle', true, false));
  t.ok('…not an AV rocket or grenade blast', !Apds.avActsAsApds('antiVehicle', false, true));
  t.ok('…and no other round', !Apds.avActsAsApds('apds', false, false) && !Apds.avActsAsApds(undefined, false, false));
  {
    const s = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
    t.ok('the soak asks it with the payload\'s blast mark', /Apds\.avActsAsApds\(ammoRules\.armorEffect, this\.type === 'vehicle', payload\.areaBlast\)/.test(s));
    t.is('all three blast soak payloads are marked', (s.match(/areaBlast:\s+true/g) ?? []).length, 3);
    t.ok('…and the note names CC p.36', /APDS rules against non-vehicle targets \(CC p\.36\)/.test(s));
  }

  const src = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
  t.ok('the soak card asks Apds.resolve with whether the target is a vehicle', /Apds\.resolve\(ballistic, this\.type === 'vehicle'\)/.test(src));
}

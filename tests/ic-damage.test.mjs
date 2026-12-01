/** IC damage from the stat blocks · MDF pp.40-44, p.26 · TODO 292. Pure rule, the pack, and the wiring. */
import { readFileSync, readdirSync } from 'node:fs';
import { IcDamage, BOOK, OLD_DAMAGE } from '../scripts/data/ic-damage.mjs';
import { AGENT_IC } from '../scripts/data/ic-memory.mjs';

export const name = 'ic-damage';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const ic = (n, system = {}) => ({ type: 'ic', name: n, system: { icType: n, rating: 6, damage: OLD_DAMAGE[n], ...system } });

export async function run(t) {
  t.eq('the book table covers exactly the 15 tabled agents', Object.keys(BOOK).sort(), Object.keys(AGENT_IC).sort());
  t.eq('so does the old-damage table', Object.keys(OLD_DAMAGE).sort(), Object.keys(AGENT_IC).sort());
  t.eq('pages agree with the IC Memory table', Object.keys(BOOK).filter(k => BOOK[k].page !== AGENT_IC[k].page), []);

  // The stat blocks, as printed.
  t.eq('Killer p.42: (Rating)S Overload, no Biofeedback', IcDamage.forType('Killer', 6),
    { damage: '6S', biofeedbackDamage: '', bioName: '', page: 42 });
  t.eq('Ripper p.43: L Overload + Nosebleed L Biofeedback', IcDamage.forType('Ripper', 6),
    { damage: '6L', biofeedbackDamage: '6L', bioName: 'Nosebleed', page: 43 });
  t.eq('Sparky p.44: L Overload + Killjoy S Biofeedback', IcDamage.forType('Sparky', 6),
    { damage: '6L', biofeedbackDamage: '6S', bioName: 'Killjoy', page: 44 });
  t.eq('Crippler p.41 is the one M', IcDamage.forType('Crippler', 6).damage, '6M');
  t.eq('Blaster p.41 is L, not the old S', IcDamage.forType('Blaster', 6).damage, '6L');
  t.eq('Power is the IC\'s Rating', IcDamage.forType('Killer', 4).damage, '4S');
  t.eq('Biofeedback Power is the Rating too', IcDamage.forType('Sparky', 3).biofeedbackDamage, '3S');
  t.eq('"DataWorm" spelling finds Dataworm', IcDamage.forType('DataWorm', 6)?.page, 41);
  t.eq('an IC the book never printed → null', IcDamage.forType('Home-brew', 6), null);
  t.ok('no code says Stun — Overload is not Stun (p.26)', Object.keys(BOOK).every(k => !/stun/i.test(IcDamage.forType(k, 6).damage)));
  t.ok('the summary names the page and the Biofeedback attack', /Killjoy 6S Biofeedback.*MDF p\.44/.test(IcDamage.summary('Sparky', 6)));

  // Biofeedback's track by user mode (p.26-27).
  t.eq('VR-Hot → Physical', IcDamage.biofeedbackTrack('VR-Hot'), 'physical');
  t.eq('VR-Cold → Stun', IcDamage.biofeedbackTrack('VR-Cold'), 'stun');
  t.eq('AR → immune', IcDamage.biofeedbackTrack('AR'), 'immune');
  t.eq('Tortoise (TRM) → immune', IcDamage.biofeedbackTrack('TRM'), 'immune');
  t.eq('no mode → Stun (the GM can change it)', IcDamage.biofeedbackTrack(''), 'stun');

  // The migration: exact old string only, idempotent.
  const wrong = Object.keys(OLD_DAMAGE).filter(n => {
    const d = IcDamage.fixActor(ic(n));
    const want = IcDamage.forType(n, 6);
    return (OLD_DAMAGE[n] !== want.damage && d?.['system.damage'] !== want.damage)
      || (want.biofeedbackDamage && d?.['system.biofeedbackDamage'] !== want.biofeedbackDamage);
  });
  t.eq('every shipped IC copy is brought to the book', wrong, []);
  t.eq('Ripper 6D → 6L + 6L Biofeedback', IcDamage.fixActor(ic('Ripper')), { 'system.damage': '6L', 'system.biofeedbackDamage': '6L' });
  t.eq('an edited damage code is kept', IcDamage.fixActor(ic('Blaster', { damage: '7S' })), null);
  t.eq('a filled Biofeedback is kept', IcDamage.fixActor(ic('Sparky', { damage: '6L', biofeedbackDamage: '9D' })), null);
  t.eq('a Rating 4 copy of the pack entry gets 4, not 6', IcDamage.fixActor(ic('Killer', { rating: 4 }))?.['system.damage'], '4S');
  t.eq('a renamed IC is matched by icType', IcDamage.fixActor({ ...ic('Hydra'), name: 'Mr. Smith' })?.['system.damage'], '6L');
  t.eq('a passive IC copy (no damage) is untouched', IcDamage.fixActor({ type: 'ic', name: 'Scrambler', system: { icType: 'Scrambler', damage: '' } }), null);
  t.eq('a character is untouched', IcDamage.fixActor({ type: 'character', name: 'Killer', system: {} }), null);
  const once = ic('Sparky');
  for (const [k, v] of Object.entries(IcDamage.fixActor(once))) once.system[k.replace('system.', '')] = v;
  t.eq('a second run yields null', IcDamage.fixActor(once), null);

  // The pack says what the book says.
  const dir = new URL('../packs-src/sr3e-mdf-ic/', import.meta.url);
  const off = [];
  for (const f of readdirSync(dir)) {
    const s = JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc.system;
    if (!s.damage) continue;
    const want = IcDamage.forType(s.icType, s.rating);
    if (!want || s.damage !== want.damage || (s.biofeedbackDamage ?? '') !== want.biofeedbackDamage) off.push(s.icType);
  }
  t.eq('every sr3e-mdf-ic agent carries the stat block\'s damage', off, []);

  // Wiring (source level).
  const model = read('scripts/data/ActorDataModels.js');
  t.ok('ICData declares biofeedbackDamage', /biofeedbackDamage:\s+new StringField/.test(model));
  const mig = read('scripts/SR3EMigrations.js');
  t.ok('a migration runs IcDamage.fixActor', mig.includes('IcDamage.fixActor(actor)'));
  const actor = read('scripts/documents/SR3EActor.js');
  const atk = actor.slice(actor.indexOf('async rollICAttack()'), actor.indexOf('async rollICAttack()') + 6000);
  t.ok('the IC attack dialog offers the Biofeedback attack', atk.includes('ic-attack-kind') && atk.includes('atkBiofeedback'));
  t.ok('a Biofeedback hit offers a Willpower soak, no armour', /_biofeedbackSoakHtml[\s\S]{0,1600}resistAttr:\s+'willpower'[\s\S]{0,80}noArmor:\s+true/.test(actor));
  t.ok('a plain cybercombat hit is labelled Overload, not Stun/Physical', actor.includes(": 'Overload';"));
  t.ok('the IC sheet edits biofeedbackDamage', read('scripts/sheets/SR3EICSheet.js').includes('name="system.biofeedbackDamage"'));
}

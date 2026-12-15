/**
 * Foci as items · SR3 pp.189-191, p.305 (TODO 369, part 1). The rules are pure; the sheet block, the dice prompts and
 * the wiring into Sorcery, Drain and Conjuring are checked at source level (they can't be imported without Foundry).
 */
import { readFileSync } from 'node:fs';

const { Foci } = await import('../scripts/data/foci.mjs');

export const name = 'foci';

const item = (nm, system = {}, type = 'gear') => ({ id: nm, name: nm, type, system });
const focus = (nm, system, flags = {}) => Foci.read(item(nm, system), { bonded: true, ...flags });
const live = (nm, kind, force, target = '', extra = {}) =>
  Foci.read(item(nm, { focusKind: kind, focusForce: force, focusFor: target, focusActive: true, ...extra }), { bonded: true });

export async function run(t) {
  /* ── What a focus is ───────────────────────────────────────────────────────── */
  t.is('a stored kind wins', Foci.kindOf(item('Trinket', { focusKind: 'power' })), 'power');
  t.is('a focus bought as plain gear is read from its name', Foci.kindOf(item('Power Focus (Rating 2)')), 'power');
  t.is('…and a Specific Spell Focus', Foci.kindOf(item('Specific Spell Focus (Invisibility)')), 'specific');
  t.ok('an ordinary item is no focus', Foci.kindOf(item('Medkit')) === null);
  t.is('Force: stored first', Foci.forceOf(item('Power Focus (Rating 2)', { focusForce: 4 })), 4);
  t.is('…else the number in the name', Foci.forceOf(item('Power Focus (Rating 2)')), 2);
  t.is('…else the item rating', Foci.forceOf(item('Power Focus'), 3), 3);

  /* ── Bonded AND active (p.189-190) ─────────────────────────────────────────── */
  const idle = Foci.read(item('X', { focusKind: 'power', focusForce: 3 }), { bonded: true });
  t.ok('bonded but not activated is idle', !Foci.working(idle) && /not active/.test(Foci.idleReason(idle)));
  const unbonded = Foci.read(item('X', { focusKind: 'power', focusForce: 3, focusActive: true }), { bonded: false });
  t.ok('active but not bonded is idle', !Foci.working(unbonded) && /not bonded/.test(Foci.idleReason(unbonded)));
  t.ok('bonded and active works', Foci.working(live('P', 'power', 3)));
  t.is('active limit is Intelligence', Foci.activeLimit(5), 5);
  t.ok('more active than INT is over, never refused',
    Foci.overLimit([live('a', 'power', 1), live('b', 'sustaining', 1), live('c', 'spirit', 1)], 2)
    && !Foci.overLimit([live('a', 'power', 1)], 2));
  t.is('a weapon focus does not count toward the limit', Foci.activeCount([live('w', 'weapon', 2), live('a', 'power', 1)]), 1);

  /* ── Spell foci (p.190) ────────────────────────────────────────────────────── */
  const fireball = { name: 'Fireball', category: 'Elemental' };
  const heal = { name: 'Heal', category: 'Health' };
  const spec = live('Fireball focus', 'specific', 3, 'Fireball');
  t.is('a specific focus adds its Force to its own spell’s Sorcery Test', Foci.eligible([spec], { kind: 'sorcery', spell: fireball }).usable[0]?.dice, 3);
  t.is('…and to its Drain Test', Foci.eligible([spec], { kind: 'drain', spell: fireball }).usable[0]?.dice, 3);
  t.is('…but not to another spell', Foci.eligible([spec], { kind: 'sorcery', spell: heal }).usable.length, 0);
  t.is('…and never to Spell Defense', Foci.eligible([spec], { kind: 'defense', spell: fireball }).usable.length, 0);
  t.is('…nor Dispelling', Foci.eligible([spec], { kind: 'dispel', spell: fireball }).usable.length, 0);
  const cat = live('Health focus', 'category', 2, 'Health');
  t.is('a category focus covers its category', Foci.eligible([cat], { kind: 'sorcery', spell: heal }).usable.length, 1);
  t.is('…including Spell Defense', Foci.eligible([cat], { kind: 'defense', spell: heal }).usable.length, 1);
  t.is('…and Dispelling', Foci.eligible([cat], { kind: 'dispel', spell: heal }).usable.length, 1);
  t.is('…not another category', Foci.eligible([cat], { kind: 'sorcery', spell: fireball }).usable.length, 0);
  const manip = live('Manipulation focus', 'category', 2, 'Manipulation');
  t.is('Manipulation covers its subtypes (Elemental)', Foci.eligible([manip], { kind: 'sorcery', spell: fireball }).usable.length, 1);
  const trans = live('Archetype focus', 'expendable', 4, 'Transformation Manipulation');
  t.is('an archetype’s “Transformation Manipulation” covers Transformation', Foci.eligible([trans], { kind: 'sorcery', spell: { name: 'Shapechange', category: 'Transformation' } }).usable.length, 1);

  /* ── Power, spirit, sustaining ─────────────────────────────────────────────── */
  const power = live('Power Focus', 'power', 3);
  t.is('a power focus adds to Sorcery, Conjuring, Drain and Spell Defense',
    ['sorcery', 'conjuring', 'drain', 'defense'].map(k => Foci.eligible([power], { kind: k, spell: fireball, spirit: { typeKey: 'fire_elemental' } }).usable.length).join(), '1,1,1,1');
  t.is('…not to Dispelling', Foci.eligible([power], { kind: 'dispel', spell: fireball }).usable.length, 0);
  const spirit = live('Fire spirit focus', 'spirit', 2, 'fire elemental');
  t.is('a spirit focus adds to Conjuring a spirit of its type', Foci.eligible([spirit], { kind: 'conjuring', spirit: { typeKey: 'fire_elemental', label: 'Fire Elemental' } }).usable[0]?.dice, 2);
  t.is('…and to the Drain of it', Foci.eligible([spirit], { kind: 'drain', spirit: { typeKey: 'fire_elemental' } }).usable.length, 1);
  t.is('…not to another type', Foci.eligible([spirit], { kind: 'conjuring', spirit: { typeKey: 'earth_elemental', label: 'Earth Elemental' } }).usable.length, 0);
  t.is('a sustaining focus adds no dice', Foci.eligible([live('S', 'sustaining', 3, 'Armor')], { kind: 'sorcery', spell: { name: 'Armor', category: 'Health' } }).usable.length, 0);
  t.is('a weapon focus adds no dice', Foci.eligible([live('W', 'weapon', 3)], { kind: 'sorcery', spell: fireball }).usable.length, 0);

  /* ── Dice are used once, then lost until the next turn (p.190) ─────────────── */
  const spent = live('Fireball focus', 'specific', 3, 'Fireball', { focusSpent: 2 });
  t.is('spent dice come off what is available', Foci.available(spent), 1);
  t.is('a fully spent focus drops out of the list', Foci.eligible([live('F', 'specific', 3, 'Fireball', { focusSpent: 3 })], { kind: 'sorcery', spell: fireball }).usable.length, 0);
  t.is('an idle focus is listed with its reason', Foci.eligible([idle], { kind: 'sorcery', spell: fireball }).idle.length, 1);
  const idleSpec = Foci.read(item('Idle', { focusKind: 'specific', focusForce: 2, focusFor: 'Fireball' }), { bonded: true });
  const el = Foci.eligible([idleSpec], { kind: 'sorcery', spell: fireball });
  t.ok('an unactivated spell focus adds nothing but says why', el.usable.length === 0 && /not active/.test(el.idle[0]?.why));
  t.is('refresh clears a spent specific focus', Foci.toRefresh([spent]).join(), 'Fireball focus');
  t.is('an expendable focus never refreshes', Foci.toRefresh([live('E', 'expendable', 3, 'Combat', { focusSpent: 3 })]).length, 0);
  const picked = Foci.clamp([{ id: 'a', dice: 3 }, { id: 'b', dice: 2 }], { a: 9, b: -1 });
  t.ok('a typed 9 is clamped to what the focus has', picked.alloc.a === 3 && picked.total === 3 && !('b' in picked.alloc));

  /* ── Power focus Magic: Drain Stun/Physical and the spirit ceiling only ───── */
  t.is('only working power foci add Magic', Foci.powerMagic([power, idle, live('S', 'spirit', 4)]), 3);
  t.is('two power foci add up', Foci.powerMagic([power, live('P2', 'power', 2)]), 5);
  t.is('a typed power-focus number wins (the GM override)', Foci.powerFocusFor(2, [power]), 2);
  t.is('no typed number: the bonded, active power foci feed it (TODO 418)', Foci.powerFocusFor(0, [power, idle]), 3);
  t.is('neither: nothing', Foci.powerFocusFor(0, []), 0);
  t.ok('an adept\'s skillValue is not counted twice', /skillValue != null\) return 0/.test(readFileSync(new URL('../scripts/SR3EFoci.js', import.meta.url), 'utf8')));
  t.ok('prepareDerivedData feeds the adept from the foci', /Foci\.powerFocusFor\(sys\.powerFocusMagic/.test(readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8')));
  t.is('Drain Magic counts the power focus', Foci.drainMagic(4, 3), 7);
  t.is('the ceiling is twice Magic including the power focus', Foci.maxSpiritForce(4, 2), 12);
  t.is('…and twice Magic with none', Foci.maxSpiritForce(4), 8);

  /* ── Sustaining (p.190): one named spell, its Force or lower ──────────────── */
  const sus = live('Armor lock', 'sustaining', 4, 'Armor');
  t.ok('a matching active focus holds a spell of its Force', Foci.sustainCheck([sus], { name: 'Armor', force: 4 }).ok);
  t.ok('a spell above its Force is not held', !Foci.sustainCheck([sus], { name: 'Armor', force: 5 }).ok);
  t.ok('…and says why', /Force 4.*Force 5/.test(Foci.sustainCheck([sus], { name: 'Armor', force: 5 }).reasons[0]));
  t.ok('another spell is not held', !Foci.sustainCheck([sus], { name: 'Heal', force: 2 }).ok);
  t.ok('an inactive one is not held', !Foci.sustainCheck([Foci.read(item('s', { focusKind: 'sustaining', focusForce: 4, focusFor: 'Armor' }), { bonded: true })], { name: 'Armor', force: 2 }).ok);
  t.ok('no sustaining focus at all says so', /no sustaining focus/.test(Foci.sustainCheck([], { name: 'Armor', force: 1 }).reasons[0]));

  /* ── Prices (p.305) and bonding (p.190) ───────────────────────────────────── */
  t.is('a Force 3 power focus: 315,000¥, 6/72 hrs, illegal (5P-T)', JSON.stringify(Foci.price('power', 3)), JSON.stringify({ nuyen: 315000, avail: '6/72 hrs', index: 2, legality: '5P-T' }));
  t.is('an expendable focus Force 2: 3,000¥ and a Force under 3 is legal', Foci.price('expendable', 2).nuyen + '/' + Foci.price('expendable', 2).legality, '3000/Legal');
  t.is('a weapon focus adds (Reach+1) × 100,000¥', Foci.price('weapon', 2, 1).nuyen, 2 * 100000 + 2 * 90000);
  t.is('the Karma to bond is the one Focus Bonding Table', Foci.bondingCost('power', 4) + '/' + Foci.bondingCost('sustaining', 3), '20/3');

  /* ── The wiring, at source level ──────────────────────────────────────────── */
  const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  const foci = read('../scripts/SR3EFoci.js');
  const item_ = read('../scripts/documents/SR3EItem.js');
  const actor = read('../scripts/documents/SR3EActor.js');
  const summon = read('../scripts/documents/SR3ESpiritSummoning.js');
  const combat = read('../scripts/documents/SR3ECombat.js');
  const models = read('../scripts/data/ItemDataModels.js');
  const sheet = read('../scripts/sheets/SR3EActorSheet.js');
  t.ok('gear carries the focus fields (a model drops undeclared keys)', ['focusKind', 'focusForce', 'focusFor', 'focusActive', 'focusSpent'].every(k => new RegExp(`\\b${k}:`).test(models.slice(models.indexOf('class GearData')))));
  t.ok('the Sorcery cast offers focus dice after the Spell Pool', /promptDice\(actor, \{ test: \{ kind: 'sorcery'/.test(item_));
  t.ok('Drain asks for focus dice when it rolls', /promptDice\(actor, \{ test: game\.sr3e\.SR3EFoci\.drainTest\(payload\) \}\)/.test(actor));
  t.ok('Conjuring asks for focus dice', /promptDice\(conjurer, \{ test: \{ kind: 'conjuring'/.test(summon));
  t.ok('spent focus dice refresh with the pools', /refreshFoci/.test(combat));
  t.ok('the Drain level reads Magic with the power focus', /drainMagic|powerMagic/.test(item_) && /powerMagic|drainMagic/.test(summon));
  t.ok('the dialog is wired through wait()’s render option, not a hook', !/Hooks\.on\('renderDialogV2'/.test(foci));
  t.ok('the sheet lists foci', /SR3EFoci\.blockHtml/.test(sheet));
  t.ok('a spent die goes through the item, never an actor write on a player', /system\.focusSpent/.test(foci));
}

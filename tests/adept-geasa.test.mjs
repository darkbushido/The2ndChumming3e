/**
 * Geasa on adept powers, and the magician adept's Power Point rules · MitS p.33, p.24, p.60; SR3 p.168 (TODO 380).
 * Rules are pure; the sheet and dialogs are checked at source level (they can't be imported without Foundry).
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E, adeptPowerKind, attributeBoostTarget } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E: { ...SR3E, adeptPowerKind, attributeBoostTarget } } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { AdeptGeasa } = await import('../scripts/data/adept-geasa.mjs');
const { Initiation } = await import('../scripts/data/initiation.mjs');
const { mundaneSenses } = await import('../scripts/data/token-senses.mjs');

export const name = 'adept-geasa';

const geas = (id, source = 'voluntary', broken = false) => ({ id, kind: 'time', note: '', broken, source });
const power = (label, system) => ({ id: label, name: label, type: 'adeptpower', system });

function adept(items, powerGeasa = [], magic = 5) {
  const a = { body: 3, quickness: 4, intelligence: 5, willpower: 4, charisma: 3, strength: 3, magic };
  const actor = Object.create(SR3EActor.prototype);
  actor.system = {
    attributes: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, { base: v, value: v }])),
    wounds: { physical: { value: 0, max: 10 }, stun: { value: 0, max: 10 } },
    magicType: 'Adept', powerGeasa, combatPoolSpent: 0, spellPoolSpent: 0,
  };
  actor.items = items; actor.type = 'character'; actor.getFlag = () => undefined;
  actor.prepareDerivedData();
  return actor;
}

export async function run(t) {
  /* ── Cost: the book's two examples (MitS p.33) ── */
  t.is('Astral Perception, 2 points, geased: 1.5', AdeptGeasa.geasedCost(2), 1.5);
  const bodyControl = { powerCost: 0.5, hasLevels: true, level: 3, geasId: 'v' };
  t.is('Body Control 3: 75 % of the TOTAL 1.5, rounded up to 1.25', AdeptGeasa.powerCost(bodyControl, [geas('v')]), 1.25);
  t.is('minimum 0.25', AdeptGeasa.geasedCost(0.25), 0.25);
  t.is('a free power stays free', AdeptGeasa.geasedCost(0), 0);
  t.is('no geas: full cost', AdeptGeasa.powerCost({ ...bodyControl, geasId: '' }, [geas('v')]), 1.5);
  t.is('a lost-Magic geas gives no discount', AdeptGeasa.powerCost(bodyControl, [geas('v', 'loss')]), 1.5);
  t.is('an ordeal geas gives no discount (p.60)', AdeptGeasa.powerCost(bodyControl, [geas('v', 'ordeal')]), 1.5);
  t.is('a dead geas id is no geas', AdeptGeasa.powerCost(bodyControl, []), 1.5);

  /* ── Breaking: only its own powers ── */
  const two = [geas('a', 'voluntary', true), geas('b')];
  t.ok('the broken geas shuts its power', AdeptGeasa.powerOff({ geasId: 'a' }, two));
  t.ok('…and not another geas\'s', !AdeptGeasa.powerOff({ geasId: 'b' }, two));
  t.ok('…nor a power with none', !AdeptGeasa.powerOff({}, two));
  t.is('one geas over two powers shuts both', AdeptGeasa.liveItems(
    [power('x', { geasId: 'a' }), power('y', { geasId: 'a' }), power('z', { geasId: 'b' }), { type: 'gear', system: {} }], two).length, 2);

  /* ── Magic and the budget ── */
  const loss = [geas('l', 'loss'), geas('o', 'ordeal'), geas('v')];
  t.is('lost-point and ordeal geasa each put a point back, voluntary none', AdeptGeasa.magicBonus(loss, 4), 2);
  t.is('a broken one does not, the others still do', AdeptGeasa.magicBonus([geas('l', 'loss', true), geas('o', 'ordeal')], 4), 1);
  t.is('Magic 0: nothing helps', AdeptGeasa.magicBonus(loss, 0), 0);
  t.is('a broken point still counts in the Power Point budget', AdeptGeasa.brokenPoints([geas('l', 'loss', true), geas('v', 'voluntary', true)], 4), 1);
  t.is('budget: Magic + bought + broken − traded', AdeptGeasa.powerPoints({ magic: 5, bought: 2, forgone: 1, broken: 1 }), 7);

  /* ── Limits and shedding ── */
  t.is('every distinct geas counts toward Willpower, voluntary ones too',
    AdeptGeasa.held({ geasa: [{ id: 'm' }], powerGeasa: loss }), 4);
  t.ok('room below Willpower', AdeptGeasa.room({ powerGeasa: loss }, 4));
  t.ok('none at Willpower', !AdeptGeasa.room({ powerGeasa: loss }, 3));
  t.is('a lost-point geas can be shed', AdeptGeasa.shed(loss, 'l')?.length, 2);
  t.is('an ordeal geas cannot', AdeptGeasa.shed(loss, 'o'), null);
  t.is('a voluntary geas cannot', AdeptGeasa.shed(loss, 'v'), null);
  t.ok('no full shaman\'s geas for an adept', !AdeptGeasa.kinds().some(k => k.key === 'shamans'));
  t.ok('Exclusive is offered', AdeptGeasa.kinds().some(k => k.key === 'exclusive'));

  /* ── Magician adept (p.24) ── */
  const mp = power('Magical Power(Path:Magician)*', {});
  t.ok('an adept with Magical Power is a magician adept', AdeptGeasa.isMagicianAdept('Adept', [mp]));
  t.ok('a plain adept is not', !AdeptGeasa.isMagicianAdept('Adept', [power('Killing Hands', {})]));
  t.ok('a magician is not', !AdeptGeasa.isMagicianAdept('Full Magician', [mp]));
  t.ok('learns any technique', Initiation.canLearn('quickening', 'magicianAdept'));
  t.ok('is offered the Power Point option', Initiation.optionsFor('magicianAdept').some(o => o.key === 'powerPoint'));
  t.ok('a plain adept is not offered it', !Initiation.optionsFor('adept').some(o => o.key === 'powerPoint'));
  t.is('a technique forgoes the grade\'s Power Point', Initiation.powerPointsForgone('magicianAdept', 'technique'), 1);
  t.is('the Power Point option forgoes none', Initiation.powerPointsForgone('magicianAdept', 'powerPoint'), 0);
  t.is('a plain adept gets both', Initiation.powerPointsForgone('adept', 'technique'), 0);
  t.is('Magic still rises on the Power Point option', Initiation.plan({ magicBase: 5, option: 'powerPoint' }).magic, 6);

  /* ── Derivation ── */
  const str = (broken) => adept([
    power('Imp. Physical Attr.(STR)*', { powerCost: 0.5, hasLevels: true, level: 2, bonusStr: 1, geasId: 'a' }),
    power('Mystic Armor', { powerCost: 0.5, hasLevels: true, level: 1 }),
  ], [geas('a', 'voluntary', broken)]);
  t.is('kept geas: the power applies', str(false).system.attributes.strength.value, 5);
  t.is('broken geas: it does not', str(true).system.attributes.strength.value, 3);
  t.ok('…and the sheet says why', str(true).system.derived.adeptNotes.some(n => /Geas broken/.test(n.note)));

  const lost = adept([power('Killing Hands', { powerCost: 1, geasId: 'l' })], [geas('l', 'loss')], 4);
  t.is('derived Magic = base 4 + the lost point\'s geas', lost.system.attributes.magic.value, 5);
  const lostBroken = adept([], [geas('l', 'loss', true)], 4);
  t.is('broken: Magic 4', lostBroken.system.attributes.magic.value, 4);

  const five = [power('Great Leap', { powerCost: 0.25, hasLevels: true, level: 5 })];
  t.is('kept geas: level 5 is within Magic 4 + 1', adept(five, [geas('l', 'loss')], 4).system.derived.overLevelledPowers.length, 0);
  t.is('broken: non-geased powers may be over (p.33)', adept(five, [geas('l', 'loss', true)], 4).system.derived.overLevelledPowers.length, 1);

  const sense = [power('Imp. Sense: Low-Light Vision', { geasId: 'a' })];
  t.ok('a broken geas takes the sense with it', !mundaneSenses({ items: sense, system: { powerGeasa: [geas('a', 'voluntary', true)] } }).modes.includes('lowLight'));
  t.ok('kept, it is there', mundaneSenses({ items: sense, system: { powerGeasa: [geas('a')] } }).modes.includes('lowLight'));

  /* ── Source-level: the wiring ── */
  const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
  const actorSrc = read('../scripts/documents/SR3EActor.js');
  t.ok('a broken geas stops the Attribute Boost button and the running boost',
    /AdeptGeasa\.powerOff\(item\.system, actor\.system\.powerGeasa\)/.test(actorSrc) && /boostsOff\.has\(key\) && !boostsOn\.has\(key\)/.test(actorSrc));
  t.ok('Quick Strike reads live powers', /AdeptGeasa\.liveItems\(actor\.items, actor\.system\?\.powerGeasa\)/.test(read('../scripts/documents/SR3ECombat.js')));
  t.ok('astral access reads live powers', /items: AdeptGeasa\.liveItems\(actor\.items/.test(read('../scripts/SR3ESenses.js')));
  const sheet = read('../scripts/sheets/SR3EActorSheet.js');
  t.ok('the sheet totals the geased cost', /AdeptGeasa\.powerCost\(p\.system, geasa\)/.test(sheet));
  t.ok('each power has a ⛓ button', /data-sr-init="geasPower"/.test(sheet));
  t.ok('the magician adept Power Point purchase warns and confirms, never refuses',
    /isMagicianAdept\(sys\.magicType, actor\.items\) && !await foundry\.applications\.api\.DialogV2\.confirm/.test(sheet));
  const ui = read('../scripts/SR3EInitiation.js');
  for (const a of ['geasPower', 'removePowerGeas', 'togglePowerGeas']) t.ok(`the block wires ${a}`, ui.includes(`data-sr-init="${a}"`) || ui.includes(`[data-sr-init="${a}"]`));
  t.ok('an adept\'s lost point goes to the powers dialog', /magicType \?\? ''\) === 'Adept'\) return SR3EInitiation\.loseAdeptPoint\(actor\)/.test(ui));
  t.ok('initiation undo restores power geasa and traded points', /'system\.powerGeasa': sys\.powerGeasa \?\? \[\], 'system\.powerPointsForgone'/.test(ui));
  t.is('power geasa are on character and NPC', (read('../scripts/data/ActorDataModels.js').match(/powerGeasa: powerGeasaField\(\)/g) ?? []).length, 2);
  t.ok('the power declares geasId', /geasId:\s+new StringField/.test(read('../scripts/data/ItemDataModels.js')));
}

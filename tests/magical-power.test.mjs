/**
 * Giving up a geas for good (MitS p.33, TODO 396) and the magician adept's Magical Power (MitS pp.22, 24, TODO 397).
 * Rules are pure; the sheet and dialogs are checked at source level (they can't be imported without Foundry).
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { readSource } from './helpers/source.mjs';
installGlobals();
const { SR3E, adeptPowerKind, attributeBoostTarget } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E: { ...SR3E, adeptPowerKind, attributeBoostTarget } } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { AdeptGeasa } = await import('../scripts/data/adept-geasa.mjs');
const { MagicalPower } = await import('../scripts/data/magical-power.mjs');
const { GeasSurrender } = await import('../scripts/data/geas-surrender.mjs');

export const name = 'magical-power';

const geas = (id, source = 'loss', extra = {}) => ({ id, kind: 'time', note: '', broken: false, source, ...extra });
const power = (label, system) => ({ id: label, name: label, type: 'adeptpower', system });
const MP = (level, geasId = '') => power('Magical Power(Path:Magician)*', { powerCost: 1, hasLevels: true, level, geasId });

function adept(items, { powerGeasa = [], magic = 5, focus = 0, lost = false } = {}) {
  const a = { body: 3, quickness: 4, intelligence: 5, willpower: 4, charisma: 3, strength: 3, magic };
  const actor = Object.create(SR3EActor.prototype);
  actor.system = {
    attributes: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, { base: v, value: v }])),
    wounds: { physical: { value: 0, max: 10 }, stun: { value: 0, max: 10 } },
    magicType: 'Adept', powerGeasa, powerFocusMagic: focus, magicalPowerLost: lost, combatPoolSpent: 0, spellPoolSpent: 0,
  };
  actor.items = items; actor.type = 'character'; actor.getFlag = () => undefined;
  actor.prepareDerivedData();
  return actor;
}

export async function run(t) {
  /* ── 396: who may give up what (MitS p.33) ── */
  t.ok('a lost-Magic geas can be given up', GeasSurrender.canGiveUp(geas('l', 'loss')));
  t.ok('a voluntary geas never can', !GeasSurrender.canGiveUp(geas('v', 'voluntary')));
  t.ok('nor an ordeal geas (p.60: cannot be removed)', !GeasSurrender.canGiveUp(geas('o', 'ordeal')));
  t.ok('the reason is given', /voluntary/i.test(GeasSurrender.whyNot(geas('v', 'voluntary'))) && /ordeal/i.test(GeasSurrender.whyNot(geas('o', 'ordeal'))));
  t.is('a magician gives up every geas that can go, at once',
    GeasSurrender.allAtOnce([geas('a'), geas('b'), geas('o', 'ordeal')]).map(g => g.id).join(), 'a,b');
  t.is('nothing to give up: none', GeasSurrender.allAtOnce([]).length, 0);

  const rec = GeasSurrender.record(geas('a', 'loss', { note: 'night' }), 'adept', ['Combat Sense'], '2026-12-15');
  t.ok('the record keeps the geas, the scope, the powers and the date',
    rec.id === 'a' && rec.note === 'night' && rec.scope === 'adept' && rec.powers[0] === 'Combat Sense' && rec.when === '2026-12-15');

  t.ok('a fresh character is not closed', !GeasSurrender.closed({}));
  t.ok('the flag closes it', GeasSurrender.closed({ geasClosed: true }));
  t.ok('a record alone closes it', GeasSurrender.closed({ geasaGivenUp: [rec] }));
  t.is('no warning before', GeasSurrender.warning({}, 'geas'), '');
  t.ok('warns on a new geas after', /another geas/.test(GeasSurrender.warning({ geasClosed: true }, 'geas')));
  t.ok('warns on an initiation after', /initiate/.test(GeasSurrender.warning({ geasClosed: true }, 'initiate')));

  /* ── 396: an adept's given-up geas turns its powers off for good ── */
  const given = [geas('a', 'loss', { givenUp: true }), geas('b', 'loss')];
  t.ok('powers under a given-up geas are off', AdeptGeasa.powerOff({ geasId: 'a' }, given));
  t.ok('…the other geas\'s are not', !AdeptGeasa.powerOff({ geasId: 'b' }, given));
  t.is('a given-up point no longer puts Magic back', AdeptGeasa.magicBonus(given, 4), 1);
  t.is('…but still counts in the budget (the powers are still owned)', AdeptGeasa.brokenPoints(given, 4), 1);
  t.is('a given-up geas cannot be shed at initiation', AdeptGeasa.shed(given, 'a'), null);
  const gone = adept([power('Combat Sense', { geasId: 'a', hasLevels: true, level: 2, powerCost: 0.5 })], { powerGeasa: [geas('a', 'loss', { givenUp: true })], magic: 4 });
  t.is('derived Magic: the point is gone for good', gone.system.attributes.magic.value, 4);

  /* ── 397: Magical Power is the Magic for the Magical Skills (p.22) ── */
  t.ok('finds Magical Power', MagicalPower.isPower(MP(2)) && !MagicalPower.isPower(power('Killing Hands', {})));
  t.is('its level', MagicalPower.level(MP(3)), 3);
  t.is('effective Magic = its level', MagicalPower.skillMagic({ level: 2 }), 2);
  t.is('the book\'s example: She Who Knows The Night, level 2', MagicalPower.skillMagic({ level: 2, focus: 0 }), 2);
  t.is('a power focus adds', MagicalPower.skillMagic({ level: 2, focus: 3 }), 5);
  t.is('a broken geas on it bars every Magical Skill: 0 (focus too)', MagicalPower.skillMagic({ level: 2, focus: 3, off: true }), 0);
  t.is('lost for good: 0', MagicalPower.skillMagic({ level: 0, focus: 3, lost: true }), 0);
  t.ok('barred says why', /broken/.test(MagicalPower.barredWhy({ off: true })) && /gone for good/.test(MagicalPower.barredWhy({ lost: true })) && MagicalPower.barredWhy({}) === '');

  /* ── 397: loss comes off Magical Power first (p.22) ── */
  const l1 = MagicalPower.loss(3, 1);
  t.ok('3 → 2, not lost', l1.level === 2 && l1.taken === 1 && l1.spill === 0 && !l1.lost);
  const l0 = MagicalPower.loss(1, 1);
  t.ok('1 → 0: the Magical Skills are lost for good', l0.level === 0 && l0.lost);
  const lm = MagicalPower.loss(1, 3);
  t.ok('more loss than level: the rest spills to other powers', lm.taken === 1 && lm.spill === 2 && lm.lost);
  t.ok('already 0: nothing taken, not "lost" again', !MagicalPower.loss(0, 1).lost && MagicalPower.loss(0, 1).spill === 1);
  t.ok('buying it back warns', /never be regained/.test(MagicalPower.regainWarning(true)) && MagicalPower.regainWarning(false) === '');

  /* ── 397: through the actor ── */
  const mage = adept([MP(2)], { magic: 6 });
  t.is('the adept\'s own Magic is untouched', mage.system.attributes.magic.value, 6);
  t.is('Magic for the skills is Magical Power\'s level', mage.system.attributes.magic.skillValue, 2);
  t.is('skillMagic reads it', SR3EActor.skillMagic(mage.system.attributes), 2);
  t.is('magicAttribute (powers, senses) still reads the adept\'s', SR3EActor.magicAttribute(mage.system.attributes), 6);
  t.ok('Force 3 over Magic 2 is Physical Drain', SR3EActor.drainIsPhysical(3, mage.system.attributes));
  t.ok('Force 2 is Stun', !SR3EActor.drainIsPhysical(2, mage.system.attributes));
  t.is('Spell Pool runs on it: (5 + 4 + 2) / 3', SR3EActor.spellPoolFor(mage.system.attributes), 3);
  t.is('a power focus adds to the skills only', adept([MP(2)], { magic: 6, focus: 2 }).system.attributes.magic.skillValue, 4);
  t.is('…never to the adept\'s Magic', adept([MP(2)], { magic: 6, focus: 2 }).system.attributes.magic.value, 6);
  const broke = adept([MP(2, 'g')], { magic: 6, powerGeasa: [geas('g', 'voluntary', { broken: true })], focus: 2 });
  t.is('a broken geas on Magical Power: skills at 0', broke.system.attributes.magic.skillValue, 0);
  t.is('…the adept\'s Magic stands', broke.system.attributes.magic.value, 6);
  t.is('lost for good: 0 with no item', adept([], { magic: 6, lost: true }).system.attributes.magic.skillValue, 0);
  t.is('a plain adept has none: reads Magic', SR3EActor.skillMagic(adept([power('Killing Hands', {})], { magic: 5 }).system.attributes), 5);
  t.is('a non-adept is untouched', SR3EActor.skillMagic({ magic: { base: 4, value: 4 } }), 4);

  /* ── The Magic tab: a magician adept has the Sorcery and Conjuring blocks (they were hidden from every adept) ── */
  t.ok('a magician adept sees them', MagicalPower.showsSkills('Adept', [MP(2)]));
  t.ok('a plain adept does not', !MagicalPower.showsSkills('Adept', [power('Killing Hands', {})]));
  t.ok('…unless a spell on the sheet would be hidden', MagicalPower.showsSkills('Adept', [{ type: 'spell', name: 'Heal' }]));
  t.ok('a magician always does', MagicalPower.showsSkills('Full Magician', []) && MagicalPower.showsSkills('', []));
  t.ok('an adept may pick the tradition a magician adept must (p.22)', ['Shamanic', 'Hermetic', 'Somatic'].every(x => SR3E.magicTypes.find(m => m.name === 'Adept').traditions.includes(x)));
  const tabSrc = readSource('scripts/sheets/SR3EActorSheet.js');
  t.ok('the tab asks the rule', tabSrc.includes("${MagicalPower.showsSkills(magicType, actor.items) ? `"));
  t.ok('the over-limit line names the limit in force', tabSrc.includes('Sustaining more spells than ${A.sustainLimitSaid(actor)}'));

  const resist = readSource('scripts/documents/SR3EActor.js').split('async _postSpellSoakCard(')[1].split('static async handleSpellResistRoll')[0];
  t.ok('the Resist Spell card says the sustaining +2 is added at the roll, so nobody adds it twice (SR3 p.178)', /standingNote\(this\)\} — added when you roll/.test(resist));

  /* ── Source-level: the wiring ── */
  const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
  const ui = read('../scripts/SR3EInitiation.js');
  for (const a of ['giveUpAll', 'giveUpPowerGeas', 'powerFocusMagic']) t.ok(`the block wires ${a}`, ui.includes(`[data-sr-init="${a}"]`));
  t.ok('both give-ups confirm first', (ui.match(/title: 'Give up (all geasa|this geas)'/g) ?? []).length === 2);
  t.ok('giving up records geasClosed and the record', /'system\.geasClosed': true/.test(ui) && /GeasSurrender\.record\(/.test(ui));
  t.ok('an adept\'s geas is marked given up, not deleted', /givenUp: true, broken: true/.test(ui));
  t.ok('initiation, a new geas and a lost-point geas all warn', (ui.match(/SR3EInitiation\.warnClosed\(actor, '(geas|initiate)'\)/g) ?? []).length >= 4);
  t.ok('warnClosed asks, it does not refuse', /DialogV2\.confirm\(\{ window: \{ title: 'Geas given up'/.test(ui));
  t.ok('a lost point takes Magical Power down first', /MagicalPower\.loss\(mpLevel, 1\)/.test(ui) && /system\.magicalPowerLost/.test(ui));
  const actorSrc = read('../scripts/documents/SR3EActor.js');
  t.ok('derived data sets skillValue', /attr\.magic\.skillValue = MagicalPower\.skillMagic\(/.test(actorSrc));
  t.ok('a Magical Skill roll says the bar', /MagicalPower\.barredWhy\(/.test(actorSrc));
  t.ok('conjuring reads the skill Magic', /SR3EActor\.skillMagic\(conjurer/.test(read('../scripts/documents/SR3ESpiritSummoning.js')) || /skillMagic\(conjurer\.system/.test(read('../scripts/documents/SR3ESpiritSummoning.js')));
  t.ok('re-buying Magical Power warns', /MagicalPower\.regainWarning\(true\)/.test(read('../scripts/sr3e.js')));
  const models = read('../scripts/data/ActorDataModels.js');
  t.is('the fields are on character and NPC', (models.match(/\.\.\.geasSurrenderFields\(\)/g) ?? []).length, 2);
  t.ok('powerGeasa declares givenUp', /givenUp: new BooleanField/.test(models));
}

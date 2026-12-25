/**
 * Anchoring and anchor foci · MitS pp.70-73, 45, 169 (TODO 392). Rules are pure; the wiring is checked at source level.
 */
import { readSource } from './helpers/source.mjs';
const { Anchoring: A } = await import('../scripts/data/anchoring.mjs');
const { Foci } = await import('../scripts/data/foci.mjs');
const { GoodKarma } = await import('../scripts/data/karma-uses.mjs');

export const name = 'anchoring';

export async function run(t) {
  /* Bonding Karma: 1 × expendable, 3 × reusable (pp.45, 71, 169) — and the table's contradicting 2 × / 5 × is recorded, not used */
  t.is('expendable Force 4 = 4 Karma (p.71 healing elixir)', A.bondKarma('anchorexp', 4), 4);
  t.is('reusable Force 10 = 30 Karma (p.71 executive protection)', A.bondKarma('anchorre', 10), 30);
  t.is('reusable Force 4 = 12 Karma (p.71)', A.bondKarma('anchorre', 4), 12);
  t.is('Magic Bomb Force 8 expendable = 8 Karma (p.71)', A.bondKarma('anchorexp', 8), 8);
  t.is('the printed table says 2 and 5', JSON.stringify(A.TABLE_KARMA), '{"anchorexp":2,"anchorre":5}');
  t.is('not an anchor → no cost', A.bondKarma('power', 4), null);
  t.is('the focus bonding table agrees', GoodKarma.bondingCost('anchorre', 6), 18);
  t.is('an Expendable Anchoring Focus is read as the expendable row, not the Expendable Spell Focus', GoodKarma.focusType({ name: 'Expendable Anchoring Focus (Rating 3)', type: 'gear' }).key, 'anchorexp');
  t.is('a plain Anchoring Focus is the reusable row', GoodKarma.focusType({ name: 'Anchoring Focus', type: 'gear' }).key, 'anchorre');
  t.is('an Expendable Spell Focus is still its own row', GoodKarma.focusType({ name: 'Expendable Spell Focus', type: 'gear' }).key, 'expendable');

  /* Capacity: the stored spell plus any detection spell, at most the anchor's Force (p.70-71) */
  t.is('Force 4 + Force 2 in a Force 6 anchor fits (p.71 example)', A.capacity(6, 4, 2).ok, true);
  t.is('over by one', A.capacity(5, 4, 2).over, 1);
  t.is('a lone spell is its own total', A.capacity(6, 6).total, 6);
  t.is('executive protection: Force 5 + 5 in Force 10', A.capacity(10, 5, 5).ok, true);

  /* The Linking Test */
  t.is('dice are the Sorcery left plus the pool left', A.linkDice(4, 3), 7);
  t.is('TN = the spell\'s Force', A.linkTN(5, 1), 5);
  t.is('the retry is +2', A.linkTN(5, 2), 7);
  t.is('never under 2', A.linkTN(1, 1), 2);
  t.is('a success links it', A.linkOutcome({ successes: 1, attempt: 1 }).linked, true);
  t.is('a first failure retries at once', A.linkOutcome({ successes: 0, attempt: 1 }).retry, true);
  t.is('a second failure leaves it unlinked, owing both Drains', A.linkOutcome({ successes: 0, attempt: 2 }).owesSpellDrain, true);
  t.is('…and does not retry', A.linkOutcome({ successes: 0, attempt: 2 }).retry, false);
  t.is('all 1s destroys the anchor', A.linkOutcome({ successes: 0, allOnes: true, attempt: 1 }).destroyed, true);
  t.is('a success on the retry still links', A.linkOutcome({ successes: 2, attempt: 2 }).linked, true);

  /* Linking Drain (p.72) */
  t.is('no detection: Power = anchor Force ÷ 2, round down', A.linkingDrain({ anchorForce: 7 }).tn, 3);
  t.is('no detection: Moderate', A.linkingDrain({ anchorForce: 7 }).level, 'M');
  t.is('no detection: never under 2', A.linkingDrain({ anchorForce: 2 }).tn, 2);
  const d = A.linkingDrain({ anchorForce: 7, detection: { tn: 2, level: 'L' } });
  t.is('with detection: its Power + half the anchor Force (round down)', d.tn, 5);
  t.is('with detection: +2 Drain Levels (L → S)', d.level, 'S');
  t.is('levels stop at Deadly', A.linkingDrain({ anchorForce: 4, detection: { tn: 3, level: 'S' } }).level, 'D');
  t.is('raiseLevel by 1', A.raiseLevel('L', 1), 'M');
  t.is('the stored spell\'s own Drain is not taken at linking', A.spellDrainOwedAtLinking(), false);

  /* Triggering and what happens next */
  t.is('it casts with the dice noted at linking', A.triggerDice({ dice: 9 }), 9);
  t.is('no detection spell: itself or the holder', A.targeting({ spellName: 'X' }), 'itself or the holder of the anchor');
  t.ok('a detection spell lets it aim at what it detects', /detects/.test(A.targeting({ detection: { name: 'Detect Bullet' } })));
  t.is('detection range is Force × Magic', A.detectionRange(3, 6), 18);
  const spent = A.afterUse({ reusable: false });
  t.is('an expendable anchor burns out', spent.burnedOut, true);
  t.is('…and keeps nothing', spent.keepsSpell, false);
  const reuse = A.afterUse({ reusable: true });
  t.is('a reusable anchor must be re-linked', reuse.relink, true);
  t.is('…and is not burnt out', reuse.burnedOut, false);
  t.is('still on: keeps the spell', A.afterUse({ reusable: false, deactivated: false }).keepsSpell, true);
  t.is('active only with a spell linked', A.isActive({ spellName: 'Armor' }), true);
  t.is('empty is not active', A.isActive({}), false);
  t.is('a destroyed anchor is not active', A.isActive({ spellName: 'Armor', destroyed: true }), false);

  /* Astral combat (p.73) */
  t.is('defeated: an instant spell goes off', A.whenDefeated({ duration: 'I' }).triggers, true);
  t.is('defeated: a sustained one is lost', A.whenDefeated({ duration: 'S' }).lost, true);
  t.is('defeated: an instant one is not lost', A.whenDefeated({ duration: 'I' }).lost, false);
  t.is('killed: the enchantment is gone', A.whenDefeated({ duration: 'I', killed: true }).destroyed, true);
  t.is('killed: an instant spell does not go off', A.whenDefeated({ duration: 'I', killed: true }).triggers, false);

  /* Prices (p.169) */
  t.is('expendable Force 4 = 12,000¥', A.price('anchorexp', 4).nuyen, 12000);
  t.is('reusable Force 10 = 300,000¥', A.price('anchorre', 10).nuyen, 300000);
  const b = A.bondedPrice('anchorre', 10, 10);
  t.is('bonded: base × 5 + 1,000¥ per Force of linked spells', b.nuyen, 1_510_000);
  t.is('bonded: +2 hours of Availability', b.avail, '5/50 hrs');
  t.is('bonded: double the Street Index', b.index, 4);
  t.is('Foci prices include the anchors', Foci.price('anchorre', 2).nuyen, 60000);

  /* Anchors are foci that add no dice */
  const f = Foci.read({ id: 'a', name: 'Ring', system: { focusKind: 'anchorre', focusForce: 6, anchor: { spellName: 'Armor', force: 5, dice: 8 } } }, { bonded: true });
  t.is('read as an anchor', f.kind, 'anchorre');
  t.is('its stored spell rides along', f.anchor.dice, 8);
  t.is('describe says what is in it', A.describe(f.anchor).startsWith('Armor [F5], 8 dice'), true);
  t.is('an empty anchor says so', A.describe({}), 'empty — no spell linked');
  t.is('it adds no dice to any test', Foci.eligible([{ ...f, active: true }], { kind: 'sorcery', spell: { name: 'Armor', category: 'Manipulation' } }).usable.length, 0);

  /* ── Wiring (source level) ─────────────────────────────────────────────── */
  const ui = readSource('scripts/SR3EAnchoring.js'), main = readSource('scripts/sr3e.js'), actor = readSource('scripts/documents/SR3EActor.js'),
    sheet = readSource('scripts/sheets/SR3EActorSheet.js'), model = readSource('scripts/data/ItemDataModels.js'), fociUi = readSource('scripts/SR3EFoci.js');
  t.ok('the Linking Test is a follow-up', /anchorLink:\s+\['SR3EAnchoring', '_linkRolled'\]/.test(actor));
  t.eq('turned off or destroyed unused, the stored spell\'s Drain is still owed (MitS p.71)',
    [{ spellName: 'Armor' }, { spellName: 'Armor', triggered: true }, {}].map(A.owesDrainUnused), [true, false, false]);
  t.ok('…turned off, lost or killed alike', (ui.match(/SR3EAnchoring\._drainStillOwed\(actor, /g) ?? []).length === 2);
  t.ok('giving up on the retry owes both Drains, as its button says', /_linkFailed\(actor, \{ \.\.\.ctx, attempt: 2 \}, \{ destroyed: false \}\);/.test(ui));
  t.ok('an anchor is emptied by replacement: Foundry merges a bare {} away', !/'system\.anchor': \{\}/.test(ui) && /const emptied = \(\) => foundry\.data\.operators\.ForcedReplacement\.create\(\{\}\);/.test(ui));
  t.ok('the anchor stores its spell on the item', /system\.anchor': \{ \.\.\.p/.test(ui) && /anchor:\s+new ObjectField/.test(model));
  t.ok('the owner resists the stored spell\'s Drain: the card names the owner as caster', /attackerActorId: actorRef\(actor\)/.test(ui));
  t.ok('the trigger rolls the NOTED dice', /Anchoring\.triggerDice\(a\)/.test(ui));
  t.ok('the owner\'s wounds do not touch the anchor\'s cast', /skipWoundMod: true/.test(ui));
  t.ok('a second failure posts both Drains', /Resist the spell's Drain/.test(ui) && /Resist Linking Drain/.test(ui));
  t.ok('the Foci block shows the anchor row', /SR3EAnchoring\.rowHtml\(\{ \.\.\.f, id: f\.itemId \}\)/.test(fociUi));
  t.ok('the sheet wires link, trigger, off and defeat', ['anchorLink', 'anchorTrigger', 'anchorOff', 'anchorDefeated'].every(k => new RegExp(`${k}:\\s+SR3EActorSheet`).test(sheet)));
  t.ok('an anchored cast is offered as already sustained by a focus', /focus: !!sc\.anchor/.test(actor));
  t.ok('Spell Pool is paid on the grant, not the request', /spent < wantPool/.test(ui) && /Math\.min\(out\.castPool, spent\)/.test(ui));
  t.ok('nothing is refused: the capacity and bonding warnings only warn', /ui\.notifications\.warn\(`\$\{item\.name\} holds Force/.test(ui) && !/return;\s*\/\/ over capacity/.test(ui));
}

/**
 * Invisibility → the core `invisible` status · SR3 p.195. The shipped bug: an Invisibility spell put only
 * `sr3e-sustaining` on the caster; the subject's token never went invisible.
 */
import { readFileSync } from 'node:fs';
import { InvisibilityRules as IR, IMPROVED_INVISIBLE, SILENCED, SILENCED_PHYSICAL, BLIND_FIRE, BLIND_FIRE_ULTRASOUND } from '../scripts/data/invisibility.mjs';

export const name = 'invisibility';

const viewer = f => IR.viewerFacts(f);

export async function run(t) {
  t.eq('Invisibility is plain', IR.invisibilityKind('Invisibility'), 'plain');
  t.eq('Improved Invisibility is improved', IR.invisibilityKind('Improved Invisibility'), 'improved');
  t.eq('case-insensitive', IR.invisibilityKind('improved invisibility'), 'improved');
  t.eq('another spell is not', IR.invisibilityKind('Physical Mask'), null);
  t.eq('no name', IR.invisibilityKind(undefined), null);

  const sp = (nm, target = '') => ({ name: nm, target, force: 4 });
  t.eq('no target → the caster', IR.coveredNames(sp('Invisibility'), 'Mage'), ['Mage']);
  t.eq('"—" → the caster', IR.coveredNames(sp('Invisibility', '—'), 'Mage'), ['Mage']);
  t.eq('targets split on commas', IR.coveredNames(sp('Invisibility', 'Sam, Troll'), 'Mage'), ['Sam', 'Troll']);

  const mage = { name: 'Mage', sustainedSpells: [sp('Invisibility', 'Sam')] };
  t.eq('cast on another: the target is invisible', IR.invisibilityOn('Sam', [mage]), 'plain');
  t.eq('cast on another: the caster is not', IR.invisibilityOn('Mage', [mage]), null);
  t.eq('cast on self', IR.invisibilityOn('Mage', [{ name: 'Mage', sustainedSpells: [sp('Invisibility')] }]), 'plain');
  t.eq('no spells → not invisible', IR.invisibilityOn('Sam', [{ name: 'Mage', sustainedSpells: [] }]), null);
  t.eq('other spells do not count', IR.invisibilityOn('Sam', [{ name: 'Mage', sustainedSpells: [sp('Armor', 'Sam')] }]), null);
  const both = [mage, { name: 'Shaman', sustainedSpells: [sp('Improved Invisibility', 'Sam')] }];
  t.eq('improved wins over plain', IR.invisibilityOn('Sam', both), 'improved');
  t.eq('names touched', IR.namesTouched([sp('Invisibility', 'Sam'), sp('Armor', 'Joe')], 'Mage'), ['Sam']);

  const src = readFileSync(new URL('../scripts/sr3e.js', import.meta.url), 'utf8');
  t.ok('the updateActor hook syncs invisibility on a sustainedSpells change',
    /'sustainedSpells' in sys\)[\s\S]{0,200}_syncInvisibility\(actor\)/.test(src));
  t.ok('a GM-set status (no flag) is never removed', /if \(!ours && !names\.has/.test(src));
  /* ── Technological viewers see through PLAIN Invisibility (SR3 p.195; the maintainer, 2026-11-18) ── */
  const T = IR.techSight;
  t.eq('a drone/vehicle is a sensor', T({ actorType: 'vehicle' }), { all: true, thermo: true });
  t.eq('a camera-flagged token is a sensor', T({ actorType: 'npc', camera: true }).all, true);
  t.eq('cybereyes make all sight technological', T({ actorType: 'character', replacedBy: 'Cybereyes' }).all, true);
  t.eq("Cat's Eyes are living eyes", T({ actorType: 'character', replacedBy: "Cat's Eyes" }), { all: false, thermo: false });
  t.eq('a thermographic implant is tech thermo only', T({ cyberThermo: true }), { all: false, thermo: true });
  t.eq('thermographic goggles are tech thermo', T({ gearThermo: true }).thermo, true);
  t.eq('a troll\'s own eyes are not', T({ actorType: 'character' }), { all: false, thermo: false });
  t.eq('plain + tech viewer → sees', IR.seesThrough('plain', true), true);
  t.eq('improved + tech viewer → fooled', IR.seesThrough('improved', true), false);
  t.eq('plain + living eyes → fooled', IR.seesThrough('plain', false), false);
  t.eq('GM-set status (no spell) → fooled', IR.seesThrough(null, true), false);

  const senses = readFileSync(new URL('../scripts/SR3ESenses.js', import.meta.url), 'utf8');
  t.ok('thermographic detection lets tech thermo through', /techSeesInvisible\(visionSource, target, true\)/.test(senses));
  t.ok('core sight lets a tech viewer through', /techSeesInvisible\(visionSource, target\)\)/.test(senses));
  t.ok('plan() stores the viewer\'s techSight on the token', /flags\.\$\{SYS\}\.techSight/.test(senses));
  /* ── The Improved Invisibility status on the token (the maintainer, 2026-11-18) ── */
  t.eq('core invisible alone is plain', IR.kindOnToken(new Set(['invisible'])), 'plain');
  t.eq('with the Improved status it is improved', IR.kindOnToken(new Set(['invisible', IMPROVED_INVISIBLE])), 'improved');
  t.eq('the Improved status alone hides nothing', IR.kindOnToken(new Set([IMPROVED_INVISIBLE])), null);
  t.eq('no statuses', IR.kindOnToken(undefined), null);
  const sys = readFileSync(new URL('../scripts/sr3e.js', import.meta.url), 'utf8');
  t.ok('the Improved status is declared', sys.includes(`id: '${IMPROVED_INVISIBLE}'`));
  t.ok('the spell sync sets it only for Improved', /active: improved \}/.test(sys));
  t.ok('dropping the spell clears it', /toggleStatusEffect\(IMPROVED_INVISIBLE, \{ active: false \}\)/.test(sys));
  t.ok('vision reads the kind from the token statuses', /InvisibilityRules\.kindOnToken\(/.test(readFileSync(new URL('../scripts/SR3ESenses.js', import.meta.url), 'utf8')));

  /* ── Every sense against both spells (TODO 357 — SR3 p.195, M&M p.18, p.75, p.79) ── */
  const SS = IR.senseSees;
  t.eq('natural eyes are fooled by Invisibility', [SS('living', 'plain'), SS('living', 'improved')], [false, false]);
  t.eq('technological sight sees plain, is fooled by Improved', [SS('tech', 'plain'), SS('tech', 'improved')], [true, false]);
  t.eq('ultrasound sees both (M&M p.18)', [SS('ultrasound', 'plain'), SS('ultrasound', 'improved')], [true, true]);
  t.eq('astral perception sees both — the aura (p.195)', [SS('astral', 'plain'), SS('astral', 'improved')], [true, true]);
  t.eq('a Thermosense Organ is not vision — sees both (M&M p.79)', [SS('thermosense', 'plain'), SS('thermosense', 'improved')], [true, true]);
  t.eq('nothing is invisible: nothing to see through', SS('ultrasound', null), false);
  t.eq('an unknown sense sees nothing', SS('smell', 'plain'), false);

  const BF = IR.blindFireAgainst;
  t.eq('not invisible: no Blind Fire', BF(null, {}), { tn: 0, via: null });
  t.eq('natural eyes cannot see it: +8 (p.111)', BF('plain', viewer({})), { tn: 8, via: null });
  t.eq('a camera sees plain: no Blind Fire', BF('plain', viewer({ techSight: { all: true } })), { tn: 0, via: 'tech' });
  t.eq('a camera is fooled by Improved: +8', BF('improved', viewer({ techSight: { all: true } })), { tn: 8, via: null });
  t.eq('astral perception sees the aura: none, plain or improved', [BF('plain', viewer({ astralMode: 'dual' })).tn, BF('improved', viewer({ astralMode: 'dual' })).tn], [0, 0]);
  t.eq('a dual-natured critter perceives astrally', BF('improved', viewer({ dualNatured: true })).via, 'astral');
  t.eq('ultrasound halves it to +4 (p.282), plain or improved', [BF('plain', viewer({ ultrasound: true })).tn, BF('improved', viewer({ ultrasound: true })).tn], [4, 4]);
  t.eq('an Ultrasound Sight on the gun halves it too', BF('improved', viewer({ weaponUltrasound: true })), { tn: 4, via: 'ultrasound' });
  t.eq('thermosense alone is still +8 (M&M p.75)', BF('plain', viewer({ thermosense: true })), { tn: 8, via: 'thermosense' });
  t.eq('ultrasound beats thermosense', BF('plain', viewer({ ultrasound: true, thermosense: true })).tn, 4);
  t.eq('seeing it outright beats ultrasound', BF('plain', viewer({ ultrasound: true, techSight: { thermo: true } })).tn, 0);
  t.eq('the halving of +8 is +4', [BLIND_FIRE, BLIND_FIRE_ULTRASOUND], [8, 4]);

  const V = IR.viewerFacts;
  t.eq('thermographic tech is technological', V({ techSight: { thermo: true } }).tech, true);
  t.eq('perceiving and projecting are astral', [V({ astralMode: 'dual' }).astral, V({ astralMode: 'astral' }).astral, V({ astralMode: 'physical' }).astral], [true, true, false]);

  const W = IR.weaponHasUltrasoundSight;
  t.eq('an installed Ultrasound Sight', W({ system: { installed: [{ name: 'Ultrasound Sight' }] } }), true);
  t.eq('named in the accessories', W({ system: { accessories: 'Laser Sight, Ultrasound Sight' } }), true);
  t.eq('goggles cabled to it count', W({ system: { installed: [{ name: 'Ultrasound Goggles' }] } }), true);
  t.eq('a laser sight alone does not', W({ system: { accessories: 'Laser Sight' } }), false);
  t.eq('no weapon', W(null), false);

  t.ok('the note names ultrasound and the halving', /\+4/.test(IR.blindFireNote('plain', 'Sam', { tn: 4, via: 'ultrasound' })));
  t.eq('no note when it is not invisible', IR.blindFireNote(null, 'Sam', { tn: 0, via: null }), '');
  t.ok('the note says no Blind Fire for technological sight', /no Blind Fire/.test(IR.blindFireNote('plain', 'Sam', { tn: 0, via: 'tech' })));

  /* The window: pre-tick, carry the figure, sum it */
  const item = readFileSync(new URL('../scripts/documents/SR3EItem.js', import.meta.url), 'utf8');
  t.ok('the ranged window pre-ticks Blind Fire for an invisible target', /unseen[\s\S]{0,120}\? 'checked'|declared \|\| unseen/.test(item));
  t.ok('the checkbox carries the offered figure', /data-tn="\$\{m\.mod\}"/.test(item));
  t.ok('the state reader passes it on as blindFireTN', /state\.blindFireTN = Number\(bf\.dataset\.tn\)/.test(item));
  t.ok('a spell window is left alone', /opts\.groups \? null : \(ctx\.sight\?\.invisible/.test(item));
  t.ok('the ranged attack passes the weapon to attackSight', /attackSight\?\.\(actor, targetActor, this\)/.test(item));
  const { sumModifiers, BlindFireRow, mvpModifiers } = await import('../scripts/SR3ECombatModifiers.js');
  t.is('Blind Fire is +8 ticked on its own', sumModifiers({ blindFire: true }), 8);
  t.is('with the ultrasound figure it is +4', sumModifiers({ blindFire: true, blindFireTN: 4 }), 4);
  t.is('with none offered, +8 stands', BlindFireRow.figure(undefined, 8), 8);
  t.is('the offered 0 is honoured', BlindFireRow.figure(0, 8), 0);
  t.ok('Blind Fire is in the GM window now', mvpModifiers().some(m => m.key === 'blindFire'));

  /* Senses on the map (SR3ESenses.js) */
  t.ok('a Thermosense detection mode is registered', /\[DETECTION\.thermosense\]: new SR3EThermosense/.test(senses));
  t.ok('it ignores invisibility — no INVISIBLE check', !/class SR3EThermosense[\s\S]{0,600}INVISIBLE/.test(senses));
  t.ok('astral sight ignores invisibility', !/class SR3EAstralSight[\s\S]{0,500}INVISIBLE/.test(senses));
  t.ok('ultrasound ignores invisibility', !/class SR3EUltrasound[\s\S]{0,500}INVISIBLE/.test(senses));
  t.ok('thermographic checks it', /class SR3EThermographic[\s\S]{0,900}SE\.INVISIBLE/.test(senses));
  t.ok('attackSight carries the invisible target', /invisible: SR3ESenses\.invisibleTo\(attacker, tt, weapon\)/.test(senses));

  /* ── Silence against ultrasound (M&M p.18; the maintainer, 2026-12-16) ── */
  t.eq('Silence is the physical spell (SR3 p.196)', IR.silenceKind('Silence'), 'physical');
  t.eq('Physical Silence', IR.silenceKind('Physical Silence'), 'physical');
  t.eq('Mana Silence', IR.silenceKind('Mana Silence'), 'mana');
  t.eq('Stealth is not Silence', IR.silenceKind('Stealth'), null);
  const quiet = (nm, tg = '') => ({ name: nm, target: tg, force: 4 });
  t.eq('Silence on a target', IR.silenceOn('Sam', [{ name: 'Mage', sustainedSpells: [quiet('Silence', 'Sam')] }]), 'physical');
  t.eq('a mana one', IR.silenceOn('Sam', [{ name: 'Mage', sustainedSpells: [quiet('Mana Silence', 'Sam')] }]), 'mana');
  t.eq('physical beats mana', IR.silenceOn('Sam', [{ name: 'M', sustainedSpells: [quiet('Mana Silence', 'Sam'), quiet('Silence', 'Sam')] }]), 'physical');
  t.eq('not the caster when cast on another', IR.silenceOn('Mage', [{ name: 'Mage', sustainedSpells: [quiet('Silence', 'Sam')] }]), null);
  t.eq('statuses: alone is mana', IR.silenceOnToken(new Set([SILENCED])), 'mana');
  t.eq('statuses: with the physical marker', IR.silenceOnToken(new Set([SILENCED, SILENCED_PHYSICAL])), 'physical');
  t.eq('the physical marker alone hides nothing', IR.silenceOnToken(new Set([SILENCED_PHYSICAL])), null);
  const US = IR.ultrasoundSeesSilenced;
  t.eq('no silence: ultrasound sees', [US(null, true), US(null, false)], [true, true]);
  t.eq('physical Silence fools every ultrasound', [US('physical', true), US('physical', false)], [false, false]);
  t.eq('mana Silence fools only Essence-bought ultrasound', [US('mana', true), US('mana', false)], [false, true]);
  const VF = IR.viewerFacts;
  t.eq('cyber ultrasound loses a mana-silenced target', VF({ ultrasoundEssence: true, silence: 'mana' }).ultrasound, false);
  t.eq('goggles still see a mana-silenced target', VF({ ultrasoundTech: true, silence: 'mana' }).ultrasound, true);
  t.eq('a gun\'s Ultrasound Sight sees a mana-silenced target', VF({ weaponUltrasound: true, silence: 'mana' }).ultrasound, true);
  t.eq('nothing sees a physically silenced one', VF({ ultrasoundEssence: true, ultrasoundTech: true, weaponUltrasound: true, silence: 'physical' }).ultrasound, false);
  t.eq('a silenced invisible target is full Blind Fire for cyber ultrasound',
    BF('plain', VF({ ultrasoundEssence: true, silence: 'physical' })).tn, 8);
  t.eq('melee halves Blind Fire: +8 → +4, ultrasound +4 → +2', [IR.meleeBlindFire(8), IR.meleeBlindFire(4), IR.meleeBlindFire(0)], [4, 2, 0]);
  const { sumMeleeModifiers, meleeModifierGroups } = await import('../scripts/SR3ECombatModifiers.js');
  t.eq('melee: the attacker who cannot see the defender', sumMeleeModifiers({ blindFireAtk: 4 }), { atk: 4, def: 0 });
  t.eq('melee: each fighter has their own figure', sumMeleeModifiers({ blindFireAtk: 2, blindFireDef: 4 }), { atk: 2, def: 4 });
  t.ok('the melee window has a Blind Fire row', meleeModifierGroups().some(g => g.rows.some(r => r.key === 'blindFire')));
  t.ok('the melee window fills it at half value from both directions', /meleeBlindFire\(info\.tn\)/.test(item) && /bf\(defName, ctx\.sight\?\.invisibleRev\)/.test(item));
  t.ok('attackSight carries the reverse look for melee', /invisibleRev: SR3ESenses\.invisibleTo\(target, at, null\)/.test(senses));
  t.ok('ultrasound detection reads the target\'s Silence', /class SR3EUltrasound[\s\S]{0,900}silenceOnToken/.test(senses));
  t.ok('plan() records which ultrasound it is', /ultrasoundEssence`\] = !!senses\.ultrasoundEssence/.test(senses));
  const sr = readFileSync(new URL('../scripts/sr3e.js', import.meta.url), 'utf8');
  t.ok('the Silence statuses are declared', sr.includes(`id: '${SILENCED}'`) && sr.includes(`id: '${SILENCED_PHYSICAL}'`));
  t.ok('the spell sync sets physical only for the physical spell', /phys = quiet === 'physical'/.test(sr));
  t.ok('dropping the spell clears both', /toggleStatusEffect\(SILENCED, \{ active: false \}\)[\s\S]{0,80}SILENCED_PHYSICAL/.test(sr));
}

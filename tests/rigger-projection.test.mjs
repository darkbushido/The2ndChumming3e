/** TODO 426 — projecting while jacked in (MitS p.31): the Willpower (10) Test is offered, never rolled for the player; no Magic Loss check. */
import { readFileSync } from 'node:fs';
import { RiggerProjection } from '../scripts/data/rigger-projection.mjs';

export const name = 'rigger-projection';
const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');

export async function run(t) {
  t.is('the test is Willpower (10)', RiggerProjection.TN, 10);
  t.ok('a VR user is jacked in; AR and a terminal are not', RiggerProjection.deckerJacked('VR-Hot') && RiggerProjection.deckerJacked('VR-Cold') && !RiggerProjection.deckerJacked('AR') && !RiggerProjection.deckerJacked('TRM') && !RiggerProjection.deckerJacked(''));
  const go = o => RiggerProjection.situation({ from: '', to: 'astral', ...o });
  t.ok('going astral in VR offers the test', go({ matrixUserMode: 'VR-Hot' })?.decking === true);
  t.ok('going astral as a jacked-in rigger offers it', go({ riggedVehicles: ['Dodge Scoot'] })?.rigging === true);
  t.is('going astral with no jack offers nothing', go({ matrixUserMode: 'AR' }), null);
  t.is('perceiving (dual) is not projecting', RiggerProjection.situation({ from: '', to: 'dual', matrixUserMode: 'VR-Hot' }), null);
  t.is('returning from astral offers nothing', RiggerProjection.situation({ from: 'astral', to: '', matrixUserMode: 'VR-Hot' }), null);
  t.is('already astral and still astral offers nothing', RiggerProjection.situation({ from: 'astral', to: 'astral', matrixUserMode: 'VR-Hot' }), null);
  const rig = go({ riggedVehicles: ['Dodge Scoot'] }), deck = go({ matrixUserMode: 'VR-Cold' });
  t.ok('the rigger loses the interface when the projection happens (the book)', RiggerProjection.losesInterface(rig, 1) && !RiggerProjection.losesInterface(rig, 0));
  t.ok('a decker has no interface to lose', !RiggerProjection.losesInterface(deck, 3));
  t.ok('the rigger offer names the lost interface; no Magic Loss', /loses control of the rigger interface/.test(RiggerProjection.offerText(rig)) && /No Magic Loss check/.test(RiggerProjection.offerText(rig)));
  t.ok('the result line announces the lost interface', /loses control of the vehicle interface/.test(RiggerProjection.resultText(rig, 2)));

  t.ok('a jacked-in rigger is warned about spells through sensors', /spells cannot be targeted through a vehicle's sensors/.test(RiggerProjection.interfaceWarning(['Scoot'], 'spell')));
  t.ok('…and about astral perception through the interface', /astral perception does not work through a rigger interface/.test(RiggerProjection.interfaceWarning(['Scoot'], 'perception')));
  t.is('no vehicle, no warning', RiggerProjection.interfaceWarning([], 'spell'), '');
  t.ok('the warning is wired into casting and Assensing, and refuses nothing', /warnInterface\(actor, 'spell'\)/.test(src('documents/SR3EItem.js')) && /warnInterface\(actor, 'perception'\)/.test(src('sheets/SR3EActorSheet.js')) && /rolled anyway/.test(src('SR3EAstralDomains.js')));

  const dom = src('SR3EAstralDomains.js'), sr = src('sr3e.js'), actor = src('documents/SR3EActor.js');
  t.ok('the offer is read in preUpdateActor from matrixUserMode and the rigged vehicles', /RiggerProjection\.situation\(\{ from, to: sys\.astralMode, matrixUserMode: actor\.system\.matrixUserMode/.test(dom) && /VehicleSpell\.isJackedRigger/.test(dom));
  t.ok('it is a button, rolled only by the click (rollThen), no Magic Loss', /sr-jacked-project-btn/.test(dom) && /rollThen/.test(dom) && !/MagicLoss/.test(dom));
  t.ok('the button is decider-gated', /sr-jacked-project-btn[\s\S]{0,300}_isDecider\(p\)/.test(sr));
  t.ok('the follow-up is registered', /riggerProjection:\s*\['SR3EAstralDomains', 'projectionRolled'\]/.test(actor));
}

/**
 * Ritual sorcery · MitS pp.34-38, p.169 (TODO 369, part 2). Rules are pure; the window, rolls and cards are checked at
 * source level (they can't be imported without Foundry).
 */
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';

const { RitualSorcery: R } = await import('../scripts/data/ritual-sorcery.mjs');

export const name = 'ritual-sorcery';

const m = (n, sorcery, extra = {}) => ({ name: n, sorcery, knowsForce: 4, tradition: 'Hermetic', ...extra });

export async function run(t) {
  /* ── What can be ritual (p.34) ─────────────────────────────────────────────── */
  t.ok('elemental manipulation cannot be a ritual', !R.allowed('Elemental') && R.allowed('Combat') && R.allowed('Transformation'));

  /* ── The team (p.34) ───────────────────────────────────────────────────────── */
  t.is('the team is as big as the smallest Sorcery — Sorcery 4 means three others', R.maxTeam([m('a', 4), m('b', 6), m('c', 5), m('d', 6)]), 4);
  t.ok('five members under a Sorcery 4 is oversize', R.overSize([m('a', 4), m('b', 6), m('c', 6), m('d', 6), m('e', 6)]) && !R.overSize([m('a', 4), m('b', 6)]));
  t.is('the Ritual Pool is the members’ Sorcery combined', R.pool([m('a', 5), m('b', 4), m('c', 6)]), 15);
  t.is('a lone caster’s pool is their Sorcery', R.pool([m('a', 5)]), 5);
  t.is('the spotter adds none (p.37)', R.pool([m('a', 5), m('b', 4, { spotter: true })]), 5);
  t.is('the Ritual Sorcery specialisation adds 2', R.pool([m('a', 5, { spec: true })]), 7);
  t.is('a member leaving takes their Sorcery off the pool', R.lose(15, m('b', 4)).pool, 11);
  t.ok('an emptied pool aborts the spell', R.lose(4, m('b', 4)).aborted && !R.lose(15, m('b', 4)).aborted);

  /* ── Requirements, said and never refused (p.34) ───────────────────────────── */
  const ok = { spell: { name: 'Fireball', category: 'Combat' }, force: 4, members: [m('a', 5), m('b', 4)], place: { kind: 'circle', rating: 4 } };
  t.is('a complete ritual has no warnings', R.warnings(ok).length, 0);
  t.ok('a member who does not know the spell is named', R.warnings({ ...ok, members: [m('a', 5), m('b', 4, { knowsForce: null })] }).some(w => /b does not know/.test(w)));
  t.ok('knowing it below the ritual’s Force is named', R.warnings({ ...ok, members: [m('a', 5), m('b', 4, { knowsForce: 3 })] }).some(w => /only at Force 3/.test(w)));
  t.ok('a circle below the Force is named', R.warnings({ ...ok, place: { kind: 'circle', rating: 3 } }).some(w => /circle is rating 3/.test(w)));
  t.ok('no lodge or circle is named', R.warnings({ ...ok, place: null }).some(w => /No lodge or circle/.test(w)));
  t.ok('mixed traditions are named', R.warnings({ ...ok, sameTradition: false }).some(w => /same magical tradition/.test(w)));
  t.ok('an elemental manipulation spell is named', R.warnings({ ...ok, spell: { name: 'Flamethrower', category: 'Elemental' } }).some(w => /cannot be cast as ritual/.test(w)));

  /* ── Materials (p.169) ─────────────────────────────────────────────────────── */
  t.is('Combat materials are 1,000¥ × Force and 8P-T', JSON.stringify(R.materials('Combat', 5)), JSON.stringify({ nuyen: 5000, perForce: 1000, avail: '3/24 hrs', legality: '8P-T' }));
  t.is('Detection 100, Health 500, Illusion 100', [R.materials('Detection', 4).nuyen, R.materials('Health', 4).nuyen, R.materials('Illusion', 4).nuyen].join('/'), '400/2000/400');
  t.is('a Manipulation subtype is priced as Manipulation', R.materials('Telekinetic', 3).nuyen, 3000);
  t.ok('an unknown category prices nothing', R.materials('Weird', 3) === null);

  /* ── The tests (p.37) ──────────────────────────────────────────────────────── */
  t.is('Sending: a place or a person is 6, an object or astral form 8',
    ['place', 'person', 'object', 'astral'].map(k => R.sendingTN({ target: k })).join(), '6,6,8,8');
  t.is('…a fast target +2, an area spell −1', R.sendingTN({ target: 'person', fast: true, area: true }), 7);
  t.is('Linking: county 5, province 7, continent 9, unknown 11', ['county', 'province', 'continent', 'unknown'].map(k => R.linkTN({ location: k })).join(), '5,7,9,11');
  t.is('…astrally active −2, a barrier adds its Force, a concealment power its Essence', R.linkTN({ location: 'province', astralActive: true, barrier: 3, concealment: 2 }), 10);
  t.is('the link and the sending take Force hours ÷ successes, rounded up', R.hours(6, 4), 2);
  t.is('…with one success, the whole Force in hours', R.hours(6, 1), 6);
  t.ok('no successes gives no time — the spell aborts', R.hours(6, 0) === null);
  t.is('a target notices the sending at 10, or 8 if Awakened', R.noticeTN(false) + '/' + R.noticeTN(true), '10/8');
  t.is('an observer: 10 − Force + the hours left', R.observerTN(4, 3), 9);
  t.is('naming a member by signature: 5 + half the team, rounded up', R.signatureSuccesses(5), 8);

  /* ── After the test (p.38) ─────────────────────────────────────────────────── */
  t.is('the area radius is the leader’s Magic', R.radius(6), 6);
  t.is('a Detection ritual’s own range is Force × the leader’s Magic', R.detectionRange(4, 6), 24);
  t.is('leftover dice sustain for the leader’s Magic × the dice, in hours', R.sustainHours(6, 3), 18);
  t.is('a focus adds its dice once over the whole ritual', R.focusOnce(false, 3) + '/' + R.focusOnce(true, 3), '3/0');
  t.eq('one who left owes no second Drain, nor a share of the pool', R.drainTeam([{ ref: 'L' }, { ref: 'M', out: true }, { ref: 'S' }]).map(x => x.ref), ['L', 'S']);
  t.eq('only a sustained spell is offered to be held', ['Sustained', 'S', '', 'Instant', 'I', 'Permanent'].map(R.holdable), [true, true, true, false, false, false]);
  t.eq('a Sorcery Test with no successes, or all ones, brings no spell off', [R.sorceryWorks(1), R.sorceryWorks(0), R.sorceryWorks(2, true)], [true, false, false]);
  t.ok('…so its card offers neither a resistance test nor holding', /extra = \(works \? /.test(readSource('scripts/SR3ERitual.js')) && /\(works && clean\.pool > 0 && R\.holdable/.test(readSource('scripts/SR3ERitual.js')));
  t.ok('the Drain buttons are for those still in', /const team = R\.drainTeam\(ctx\.team\)/.test(readFileSync(new URL('../scripts/SR3ERitual.js', import.meta.url), 'utf8')));
  t.ok('a cancelled ritual window gives the button back', /await _runOrRevive\(btn, mid, 'ritual', i, \(\) => SR3ERitual\[pl\.action\]\?\.\(pl\)\);/.test(readSource('scripts/sr3e.js'))
    && (readSource('scripts/SR3ERitual.js').match(/return false;/g) ?? []).length >= 8);
  const meta = readSource('scripts/SR3EMetamagic.js');
  t.ok('a cancelled Quickening window gives the ritual its button back', readSource('scripts/SR3ERitual.js').includes('return game.sr3e.SR3EMetamagic.openQuicken(leader, entry.id);') && /if \(!out\) return false;/.test(meta));
  t.ok('quickening\'s second Drain is Physical when the Force is above Magic (MitS p.77, SR3 p.183)', meta.includes('drainIsPhysical: game.sr3e.SR3EActor.drainIsPhysical(e.force, actor.system.attributes,'));
  t.is('the leftover pool is shared out among the members', R.drainShares(7, 3).join(), '3,2,2');

  /* ── TODO 420: Spell Resistance and Effect, an elemental's aid, a broken ritual, a held spell (MitS pp.36-38) ── */
  const sc = R.resistContext({ leaderRef: 'L', targetRefs: ['A', 'B'], willingRefs: ['B'], spell: { id: 's', name: 'Powerbolt', category: 'Combat', type: 'Physical', target: 'B' }, force: 6, level: 'S', isStun: false });
  t.is('the Resist context names leader and targets', sc.attackerActorId + sc.targetActorIds.join(), 'LA,B');
  t.is('Power is Force at the chosen Level', JSON.stringify(sc.damageBase) + sc.rawDamage, JSON.stringify({ power: 6, level: 'S', isStun: false }) + '6S');
  t.ok('a Combat spell is flagged and stages damage', sc.isCombatSpell && !sc.noDamage && !sc.isElemental);
  t.ok('a willing target is carried', sc.willingTargetIds.join() === 'B');
  const illu = R.resistContext({ leaderRef: 'L', targetRefs: ['A'], spell: { name: 'Confusion', category: 'Illusion' }, force: 4 });
  t.ok('an Illusion spell states a result, never damage', illu.noDamage && !illu.isCombatSpell && illu.damageBase.level === 'M');
  t.is('a bad Level falls back to Moderate', R.resistContext({ spell: {}, force: 3, level: 'X' }).damageBase.level, 'M');
  const held = [{ spiritId: 'f', element: 'fire', force: 5 }, { spiritId: 'a', element: 'air', force: 4 }, { spiritId: 'w', element: 'water', force: 0 }, { spiritId: 'e', element: 'earth', force: 3 }];
  t.is('only an elemental of the spell’s category with Force left can aid', R.aidCandidates(held, 'Combat').map(h => h.spiritId).join(), 'f');
  t.is('earth aids a Manipulation subtype', R.aidCandidates(held, 'Telekinetic').map(h => h.spiritId).join(), 'e');
  t.is('no elemental aids Health', R.aidCandidates(held, 'Health').length, 0);
  t.is('each die costs it a point of Force', JSON.stringify(R.aid(held[0], 3)), JSON.stringify({ dice: 3, left: 2, vanished: false }));
  t.is('it cannot give more than its Force, and then vanishes', JSON.stringify(R.aid(held[0], 9)), JSON.stringify({ dice: 5, left: 0, vanished: true }));
  t.ok('a ritual aborts when the leader falls or the spotter is lost or outlasted', ['leaderDown', 'spotterLost', 'spotterOutlasted'].every(R.aborts) && !R.aborts('coffee'));
  t.is('a hold: Magic × dice hours, and never more dice than are left', JSON.stringify(R.hold(5, 4, 2)) + '|' + R.hold(5, 4, 9).dice, JSON.stringify({ dice: 2, hours: 10, left: 2 }) + '|4');

  /* ── TODO 640: table modifiers, Centering, the lodge's totem, noticing, the dual-natured team (MitS pp.34-38) ── */
  t.is('a table modifier moves the TN and the dice, TN never under 2, dice never under 0', JSON.stringify(R.adjust(5, 8, { tnMod: -2, diceMod: -3 })) + JSON.stringify(R.adjust(3, 1, { tnMod: -9, diceMod: -9 })), JSON.stringify({ tn: 3, dice: 5 }) + JSON.stringify({ tn: 2, dice: 0 }));
  t.is('the leader centers for successes and for Drain, a member only for Drain', R.centersFor('leader').join() + '|' + R.centersFor('member').join(), 'success,drain|drain');
  t.is('half the Centering successes, only if the test rolled any', R.leaderBonus(5, 3) + '/' + R.leaderBonus(5, 0), '2/0');
  t.is('Centering on Drain: half the successes', R.drainBonus(4, 2), 2);
  t.ok('a lodge of another totem is warned; the leader’s own is not', R.lodgeWarning('Wolf', 'Bear') !== '' && R.lodgeWarning('Wolf', 'Wolf') === '' && R.lodgeWarning('', 'Bear') === '' && R.lodgeWarning('Wolf', '') === '');
  t.ok('a circle is never compared with a totem', R.lodgeWarning('Wolf', 'Bear', 'circle') === '');
  t.ok('the lodge warning reaches the warnings list', R.warnings({ spell: { name: 'X', category: 'Combat' }, force: 3, members: [], place: { kind: 'lodge', rating: 3, forWhat: 'Wolf' }, totem: 'Bear' }).some(w => /Wolf/.test(w)));
  t.ok('one success notices the sending; none does not', R.noticed(1) && !R.noticed(0));
  t.ok('a magician recognises it for a sending and may assense', /sending/.test(R.noticeLine({ successes: 1, magician: true })) && /Assensing/.test(R.noticeLine({ successes: 1, magician: true })) && R.noticeLine({ successes: 0 }) === 'nothing');
  t.is('the team goes dual, the spotter projects; those who left are not touched', JSON.stringify(R.dualPlan([{ ref: 'L' }, { ref: 'M' }, { ref: 'S', spotter: true }, { ref: 'X', out: true }])), JSON.stringify({ dual: ['L', 'M'], spotter: 'S' }));
  t.ok('a reflected ritual spell names the whole team', R.resistContext({ leaderRef: 'L', targetRefs: ['A'], team: ['L', 'M'], spell: {}, force: 3 }).ritualTeam.join() === 'L,M');

  /* ── The flow, at source level ─────────────────────────────────────────────── */
  const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  const ritual = read('../scripts/SR3ERitual.js');
  const actor = read('../scripts/documents/SR3EActor.js');
  const main = read('../scripts/sr3e.js');
  const sheet = read('../scripts/sheets/SR3EActorSheet.js');
  t.ok('every test rolls through rollThen (explosions are clicks)', (ritual.match(/rollThen\(/g) ?? []).length >= 1 && !/_rollWave\(/.test(ritual));
  t.ok('the follow-up is registered', /ritualStep:\s+\['SR3ERitual', 'rolled'\]/.test(actor));
  t.ok('the card buttons are permission-gated to the named character', /sr-ritual-btn[^]{0,400}_mineId\(pl\.who\)/.test(main));
  t.ok('the dialog is wired through wait()’s render option', /render: \(_e, d\) =>/.test(ritual) && !/Hooks\.on\('renderDialogV2'/.test(ritual));
  t.ok('Drain reuses the ordinary Drain card', /actor\._postDrainCard\(/.test(ritual));
  t.ok('the sheet offers it', /data-action="ritualSorcery"/.test(sheet));
  t.ok('a withdrawal empties into a Drain for everyone', /R\.lose\(ctx\.pool, m\)/.test(ritual) && /out\.aborted/.test(ritual));
  t.ok('a focus is asked for once over the ritual', /ctx\.focusUsed/.test(ritual));
  const ritual2 = read('../scripts/SR3ERitual.js');
  t.ok('the Sorcery card offers the Resist cards through the ordinary buttons', /_spellResistButtons\(sc, ctx\.hits\)/.test(ritual2) && /action: 'resist'/.test(ritual2));
  t.ok('an aiding elemental is asked once, at the start, and its dice join the pool', /promptRitualAid\(/.test(ritual2) && /pool: R\.pool\(members\) \+ aid\.dice/.test(ritual2));
  t.ok('a broken ritual and a hold are buttons', /action: 'abort'|btn\('abort'/.test(ritual2) && /action: 'hold'/.test(ritual2) && /leader\.sustainSpell\(/.test(ritual2));
  t.ok('the chosen Level reaches the Drain card', /drainLevel: ctx\.spell\.level/.test(ritual2));
  t.ok('the Sorcery Test is centered first by the leader, and the bonus rides to the result', /promptCentering\(leader/.test(ritual2) && /centerS/.test(ritual2) && /R\.leaderBonus\(ctx\.centerS/.test(ritual2));
  t.ok('a member may center to resist Drain', /uses: \['drain'\]/.test(ritual2) && /centeringDrain: Math\.max\(0, int\(pl\.centeringDrain\)\)/.test(ritual2));
  t.ok('the table modifier is typed, never read from a totem list', /rt-tnmod/.test(ritual2) && /R\.adjust\(/.test(ritual2));
  t.ok('allies’ Spell Defense is offered before the Resist cards', /_spellDefenders\(sc\)\.length[^]{0,200}postSpellDefenseCard/.test(ritual2));
  t.ok('the ritual’s own Drain buttons replace the cast card’s', /!sc\.reflected && !sc\.ritual/.test(actor));
  t.ok('a reflected ritual spell is aimed at the team', /sc\.ritualTeam/.test(read('../scripts/SR3EMetamagic.js')));
  t.ok('quickening opens the ordinary window on the leader', /openQuicken\(leader, entry\.id\)/.test(ritual2));
  t.ok('noticing rolls through rollThen and its follow-up is registered', /ritualNoticed:\s+\['SR3ERitual', 'noticed'\]/.test(actor) && /ritualCentered:\s+\['SR3ERitual', 'centered'\]/.test(actor));
  t.ok('the dual-natured state is restored from a stored prior mode', /ritualPrevMode/.test(ritual2) && /action: 'undual'/.test(ritual2));
}

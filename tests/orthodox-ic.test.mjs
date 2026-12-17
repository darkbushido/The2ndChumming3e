/** Orthodox IC that does not fight like killer IC · SR3 pp.227-231, Matrix pp.104-109 · TODO 404. Pure rules, plus the wiring. */
import { OrthodoxIC as IC } from '../scripts/data/orthodox-ic.mjs';
import { readSource as read } from './helpers/source.mjs';

export const name = 'orthodox-ic';

export async function run(t) {
  /* ── What a type does ── */
  t.eq('every type on the IC sheet names its behaviour',
    ['Probe', 'Trace', 'Blaster', 'Crippler', 'Tar Baby', 'Tar Pit', 'Scramble', 'Killer', 'Ripper', 'Marker', 'Sparky', 'Black IC (Lethal)', 'Black IC (Non-lethal)']
      .map(x => IC.kind(x)),
    ['probe', 'trace', 'blaster', 'crippler', 'tar', 'tar', 'scramble', 'killer', 'ripper', 'crippler', 'sparky', 'black', 'black']);
  t.eq('"Crippler" is not a ripper though it contains "rip"; the book\'s ripper nicknames are', ['Crippler', 'Acid-Rip', 'mark-rip', 'Bind-Rip'].map(x => IC.kind(x)),
    ['crippler', 'ripper', 'ripper', 'ripper']);
  t.is('an unknown type reads null (the GM edits)', IC.kind('Pavlov'), null);
  t.eq('probe, scramble and tar are reactive; the attackers are not', ['probe', 'scramble', 'tar', 'killer', 'crippler', 'trace'].map(k => IC.isReactive(k)),
    [true, true, true, false, false, false]);
  t.eq('the five that do not attack like killer IC', ['probe', 'scramble', 'crippler', 'ripper', 'trace', 'killer', 'blaster', 'sparky', 'black'].map(k => IC.specialAttack(k)),
    [true, true, true, true, true, false, false, false, false]);
  t.eq('acid / binder / jammer / marker pick the attribute (p.227); the rip names too (p.229)',
    ['Acid Crippler', 'Binder', 'Jammer', 'Marker', 'Gluefoot', 'Blinder', 'Screamer', 'Sizzler', 'Crippler'].map(x => IC.attributeOf(x)),
    ['bod', 'evasion', 'sensor', 'masking', 'evasion', 'sensor', 'masking', 'bod', '']);

  /* ── Probe (p.228) ── */
  t.is('Detection Factor with Sleaze: ⌈(Masking + Sleaze) ÷ 2⌉; without, half Masking up', [IC.detectionFactor(5, 3), IC.detectionFactor(5, 0), IC.detectionFactor(4)].join(), '4,3,2');
  t.eq('the Probe Test: the IC\'s Rating in dice against the Detection Factor', IC.probeTest(5, 3), { dice: 5, tn: 3 });
  t.is('…a TN never falls below 2', IC.probeTest(5, 1).tn, 2);
  t.is('every success goes on the tally', IC.tallyAfter(4, 3), 7);

  /* ── Scramble (p.228) ── */
  t.eq('the Scramble Test: its Rating against the decker\'s Computer skill', IC.scrambleTest(6, 4), { dice: 6, tn: 4 });
  t.eq('one success destroys the data; none suppresses the code', [IC.scrambleDestroys(1), IC.scrambleDestroys(0)], [true, false]);

  /* ── Crippler and ripper (p.227, p.229) — Selena's example: acid-4, 4 successes against her 2 on Bod 6 → 5 ── */
  t.eq('Selena: the IC scores 4, she scores 2 → 2 net → Bod 6 drops to 5',
    IC.cripple({ icHits: 4, deckerHits: 2, current: 6 }), { net: 2, loss: 1, value: 5, floor: 1, atZero: false });
  t.is('"1 net success does no damage" (p.227)', IC.cripple({ icHits: 3, deckerHits: 2, current: 6 }).loss, 0);
  t.is('four net successes: 2 points', IC.cripple({ icHits: 5, deckerHits: 1, current: 6 }).loss, 2);
  t.is('equal or more successes for the decker: nothing', IC.cripple({ icHits: 3, deckerHits: 3, current: 6 }).loss + IC.cripple({ icHits: 1, deckerHits: 4, current: 6 }).loss, 0);
  t.is('a crippler cannot take an attribute below 1', IC.cripple({ icHits: 10, deckerHits: 0, current: 2 }).value, 1);
  t.eq('a ripper may take it to 0 — and that is what triggers its MPCP test',
    (r => [r.value, r.atZero])(IC.cripple({ icHits: 10, deckerHits: 0, current: 2, ripper: true })), [0, true]);
  t.is('a ripper that leaves the attribute above 0 does not trigger it', IC.cripple({ icHits: 4, deckerHits: 0, current: 6, ripper: true }).atZero, false);
  t.eq('the IC attacks with the Security Value; the decker tests the attribute against the IC\'s Rating',
    [IC.crippleAttack(6, 5), IC.crippleResist(6, 4)], [{ dice: 6, tn: 5 }, { dice: 6, tn: 4 }]);

  /* ── The MPCP shots (p.228-230) ── */
  t.eq('Selena\'s Blaster-6 against MPCP 6, Hardening 2: a Blaster (8) Test (p.228-229)', IC.mpcpShot('blaster', { rating: 6, mpcp: 6, hardening: 2 }), { dice: 6, tn: 8 });
  t.is('…two successes take 1 point off the MPCP', IC.mpcpLoss(6, 2).value, 5);
  t.is('ripper: Rating against MPCP, Hardening added', IC.mpcpShot('ripper', { rating: 5, mpcp: 6, hardening: 1 }).tn, 7);
  t.eq('Sparky-8 against MPCP 6, Hardening 1: TN is MPCP + 2 + Hardening', IC.mpcpShot('sparky', { rating: 8, mpcp: 6, hardening: 1 }), { dice: 8, tn: 9 });
  t.eq('black IC shoots "as if blaster IC, with double its rating" (p.230)', IC.mpcpShot('black', { rating: 10, mpcp: 7, hardening: 1 }), { dice: 20, tn: 8 });
  t.eq('1 point per 2 successes, never below 0, and a wiped MPCP says so',
    [IC.mpcpLoss(6, 3).loss, IC.mpcpLoss(2, 9), IC.mpcpLoss(0, 4).destroyed], [1, { loss: 2, value: 0, destroyed: true }, false]);
  t.eq('HeadCrash: Sparky-8, 2 successes — 8M becomes 8S, and Hardening-1 takes the Power to 7 (p.229)',
    IC.sparkyDamage({ rating: 8, successes: 2, hardening: 1 }), { power: 7, level: 'S', isStun: true });
  t.is('…no successes: the base (Rating)M', IC.sparkyDamage({ rating: 8, successes: 1 }).level, 'M');
  t.is('…four successes stage up two levels', IC.sparkyDamage({ rating: 8, successes: 4 }).level, 'D');
  t.eq('blaster and sparky shoot when they crash a persona; killer does not', ['blaster', 'sparky', 'killer', 'black', 'probe'].map(k => IC.shootsOnCrash(k)), [true, true, false, false, false]);

  /* ── Black IC (p.230, Matrix p.109) ── */
  t.eq('Cybersushi: black IC-10 with the icon down counts 12 (p.230)', [IC.blackRating(10, true), IC.blackRating(10, false)], [12, 10]);
  t.eq('lethal black IC acts as non-lethal against a cold ASIST; a hot one and non-lethal are unchanged (Matrix p.109)',
    [IC.effectiveBlack('lethal', 'VR-Cold'), IC.effectiveBlack('lethal', 'VR-Hot'), IC.effectiveBlack('nonlethal', 'VR-Cold')], ['nonlethal', 'lethal', 'nonlethal']);

  /* ── Trace (Matrix pp.104-105) — Gremlin's example ── */
  t.is('Gremlin: Red host, intruding TN 3, two Redirect Datatrails → TN 5', IC.traceHuntTN(3, 2), 5);
  t.eq('Gremlin evades with her Evasion 6 against the trace\'s 8', IC.traceEvade(6, 8), { dice: 6, tn: 8 });
  t.is('4 successes against her 1 → 3 net', IC.traceNet(4, 1), 3);
  t.is('Gremlin: (10 − 2 + camo 4) ÷ 3 net = 4 Combat Turns', IC.locationTurns({ jackpointTrace: -2, carom: 4, net: 3 }), 4);
  t.is('the turns round down, at least 1', [IC.locationTurns({ jackpointTrace: 0, carom: 0, net: 4 }), IC.locationTurns({ jackpointTrace: -9, carom: 0, net: 5 })].join(), '2,1');
  t.is('no net success: no location cycle', IC.locationTurns({ net: 0 }), null);
  t.eq('a traced intruder: −1 TN on proactive IC attacks, +1 on every tally increase (never below 2, never from nothing)',
    [IC.tracedAttackTN(5, true), IC.tracedAttackTN(2, true), IC.tracedAttackTN(5, false), IC.tracedTally(2, true), IC.tracedTally(0, true), IC.tracedTally(2, false)], [4, 2, 5, 3, 0, 2]);

  /* ── The wiring ── */
  const actor = read('scripts/documents/SR3EActor.js');
  const flow = read('scripts/SR3EOrthoIC.js');
  const main = read('scripts/sr3e.js');
  t.ok('the IC attack goes to the type\'s own flow before the killer-style dialog',
    /OrthodoxTarIC\.kind\(sys\.orthodoxIcType\)\) return game\.sr3e\.SR3ETarIC\.start\(this\);[\s\S]{0,260}if \(await game\.sr3e\.SR3EOrthoIC\.start\(this\)\) return;/.test(actor));
  t.ok('probe, scramble, crippler, ripper and trace each have a flow', ["kind === 'probe'", "kind === 'scramble'", "kind === 'crippler'", "kind === 'trace'"].every(s => flow.includes(s)));
  t.ok('the contest waits for explosions on both sides (rollOpposedPair); single tests use rollThen',
    flow.includes("rollOpposedPair('ortho-cripple'") && flow.includes("rollOpposedPair('ortho-trace'") && (flow.match(/rollThen\(/g) ?? []).length >= 3);
  t.ok('every card kind is registered', ["'ortho-cripple':", "'ortho-trace':", 'orthoProbe:', 'orthoScramble:', 'orthoMpcp:'].every(s => actor.includes(s)));
  t.ok('the Hacking Pool on an attribute test is spent through the pool helper and capped', (flow.match(/HackingPool\.cap\(/g) ?? []).length >= 2 && flow.includes('decker.spendHackingPool(cap)'));
  t.ok('nothing on a decker is written except from an apply click', !/\.update\(/.test(flow.replace(/setActor\s*=[\s\S]*?\n\n/, '')) && /static async apply\(pl\)/.test(flow));
  t.ok('the apply button is the decker\'s owner (or GM); the IC\'s own tests are the GM\'s',
    /'sr-orthoic-roll-btn',\s+\(\) => game\.user\.isGM/.test(main) && /'sr-orthoic-opt-btn',\s+\(\) => game\.user\.isGM/.test(main) && /'sr-orthoic-apply-btn',\s+pl => _mineId\(pl\.actorId\)/.test(main));
  t.ok('the owed MPCP test is a step the ⏳ panel sees; the optional parting shot is not', read('scripts/data/open-steps.mjs').includes("'sr-orthoic-roll-btn'") && !read('scripts/data/open-steps.mjs').includes("'sr-orthoic-opt-btn'"));
  t.ok('a crash card carries the IC\'s extras, and black IC keeps the connection', actor.includes('SR3EOrthoIC.crashExtras(ctx)') && actor.includes("${extras.iconDown ? '☠ Icon Down' : '⚡ Cyberdeck Crashed'}"));
  t.ok('the assign button carries the IC\'s identity, so a crash can know its type', /icActorId:\s+ctx\.icActorId, icName: ctx\.icName, icType: ctx\.icType, icRating: ctx\.icRating/.test(actor));
  t.ok('a decker\'s own Black Hammer does not shoot the MPCP (p.221)', /if \(ctx\.attackerIsDecker \|\| !ctx\.icActorId\) return/.test(flow));
  t.ok('black IC offers the parting shot on its hit card', actor.includes('SR3EOrthoIC.blackPartingShot(ctx)'));
  t.ok('lethal black IC reads the ASIST', actor.includes('OrthodoxIC.effectiveBlack(listed, decker?.system?.matrixUserMode)'));
  t.ok('a traced decker is attacked at −1 TN and the black IC counts +2 against a downed icon',
    actor.includes('OrthodoxIC.tracedAttackTN(atkTN + modsOf(a).tn, tracedOf(a))') && actor.includes('OrthodoxIC.blackRating(rating, downOf(a))'));
  t.ok('the System Test adds the trace\'s extra tally point and reminds the GM of a probe',
    actor.includes('OrthodoxIC.tracedTally(hHits') && actor.includes('SR3EOrthoIC.probeReminder(deckerActor, hostForProbe)'));
  t.ok('a new run clears the trace flag', read('scripts/sheets/SR3EActorSheet.js').includes("'flags.The2ndChumming3e.-=traced': null"));
  t.ok('the IC sheet offers the attribute and explains what each type does',
    read('scripts/sheets/SR3EICSheetOrthodox.js').includes('system.orthodoxIcAttribute') && read('scripts/sheets/SR3EICSheetOrthodox.js').includes('_buildTypeNote'));
  t.ok('the IC model has the attribute field', /orthodoxIcAttribute:\s*new StringField/.test(read('scripts/data/ActorDataModels.js')));
}

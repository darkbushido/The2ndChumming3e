/**
 * Spell durations in plain words · SR3 p.178 (Permanent Spell Base Time), p.193-194 (Heal, Treat).
 * Played 2026-11-22: the players read Heal as a one-shot, dropped it early and healed nothing — nothing said why.
 */
import { readFileSync } from 'node:fs';
import { SpellDuration } from '../scripts/data/sustaining.mjs';
const { PERMANENT_BASE_TURNS, drainLetter, permanentTurns, durationKind } = SpellDuration;
const durationExplain = (...a) => SpellDuration.durationExplain(...a);

export const name = 'spell-duration';

export async function run(t) {
  t.eq('base time by Drain Level — L 5, M 10, S 15, D 20 (SR3 p.178)', { ...PERMANENT_BASE_TURNS }, { L: 5, M: 10, S: 15, D: 20 });
  t.is('Serious: 15 turns', permanentTurns('S'), 15);
  t.is('…3 successes on time divide it', permanentTurns('S', { successesOnTime: 3 }), 5);
  t.is('…4 successes on 10 turns → 3 (the turn it finishes in)', permanentTurns('M', { successesOnTime: 4 }), 3);
  t.is('Treat halves it (round down)', permanentTurns('L', { treat: true }), 2);
  t.is('an unknown level gives no number', permanentTurns(null), null);

  t.eq('drain letters read from the pack codes', ['+1(M)', '(S)', '+2(D)', '(L)', '(F/2)+1S', '(DL)', '-1(DL)'].map(drainLetter), ['M', 'S', 'D', 'L', 'S', null, null]);
  t.eq('duration kinds', ['Instant', 'I', 'Sustained', 'S', 'Permanent', 'P', ''].map(durationKind),
    ['instant', 'instant', 'sustained', 'sustained', 'permanent', 'permanent', '']);

  const heal = durationExplain('Permanent', { drain: '(DL)', name: 'Heal' });
  t.ok('Heal: not a one-shot', /NOT a one-shot/.test(heal));
  t.ok('Heal: dropping early heals nothing', /heals nothing/.test(heal));
  t.ok('Heal: the hold time is the patient’s wound level', /wound level/.test(heal) && /Serious 15/.test(heal));
  t.ok('a permanent spell with a fixed Drain Level names its turns', /15 turns \(Drain Level S\)/.test(durationExplain('P', { drain: '+1(S)', name: 'Increase Reflexes' })));
  t.ok('sustained: the +2 per spell and the drop', /\+2 TN per spell/.test(durationExplain('Sustained')) && /ends at once/.test(durationExplain('S')));
  t.ok('instant: nothing to hold', /Nothing to hold/.test(durationExplain('Instant')));
  t.is('an unknown duration says nothing', durationExplain('?'), '');

  const actor = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
  t.ok('the cast card explains the duration under 🔒 Sustain', /sustainButton\(sc\.attackerActorId[\s\S]{0,400}Sustaining\.SpellDuration\.durationExplain\(sc\.duration/.test(actor));
  const sheet = readFileSync(new URL('../scripts/sheets/SR3EItemSheet.js', import.meta.url), 'utf8');
  t.ok('the spell sheet explains it too', /durationExplain\(s\.duration/.test(sheet));
  const guide = readFileSync(new URL('../guides/magic/spellcasting.md', import.meta.url), 'utf8');
  t.ok('the guide has the Permanent section', /#permanent-spells/.test(guide) && /healed \*\*nothing\*\*/.test(guide));
}

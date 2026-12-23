/**
 * Melee combat modifiers — SR3ECombatModifiers.sumMeleeModifiers (SR3 p.123).
 *
 * Melee is not ranged with different numbers, and two structural differences are what
 * these assertions exist to protect:
 *
 *   1. There are TWO target numbers. Every modifier resolves to a {atk, def} pair, and
 *      several land on both sides at once in OPPOSITE directions. A sign error here is
 *      invisible in play — the fight just feels swingy — so the directions are pinned
 *      individually rather than via a total.
 *
 *   2. Visibility applies at HALF value, except Full Darkness. Reusing the ranged
 *      number unhalved would roughly double every environmental penalty in melee.
 *
 * Deliberately absent, because they are applied elsewhere and would double-count:
 * Reach (differential, baked into the base TNs), Called Shot (+4, declared by the
 * attacker) and Wounded (folded in by rollPool).
 */
const {
  SR3E_MELEE_MODIFIERS, sumMeleeModifiers, meleeVisibilityModifier, visibilityModifier,
} = await import('../scripts/SR3ECombatModifiers.js');

export const name = 'melee-modifiers';

export async function run(t) {
  const sum = s => sumMeleeModifiers(s);
  const pair = s => { const r = sum(s); return `${r.atk}/${r.def}`; };

  /* ---- nothing set changes nothing ---- */
  t.is('an empty state is neutral', pair({}), '0/0');
  t.is('and so is an explicitly zeroed one',
    pair({ friends: 0, multiTargetAtk: 0, superiorPosition: null, prone: null }), '0/0');

  /* ---- Interception (p.108): the interceptor's TN takes movement and nothing else of this window ---- */
  const murk = { interception: true, visibilityCondition: 'Full Darkness', friends: 2, superiorPosition: 'attacker', prone: 'defender', multiTargetAtk: 1, blindFireAtk: 4 };
  t.is('Interception: darkness, friends, position, a prone or further opponent leave the interceptor alone', sum(murk).atk, 0);
  t.is('…movement does not', sum({ ...murk, moveAtk: 'run' }).atk, 4);
  t.is('…rough ground with it', sum({ ...murk, moveAtk: 'walk', moveRough: true }).atk, 2);
  t.is('…nor what the GM typed for them', [sum({ ...murk, situational: 2 }).atk, sum({ ...murk, situational: 2, situationalSide: 'both' }).atk, sum({ ...murk, situational: 2, situationalSide: 'def' }).atk].join(), '2,2,0');
  t.is('…and the passer defends as usual', sum(murk).def, sum({ ...murk, interception: false }).def);
  const { readFileSync } = await import('node:fs');
  const src = f => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');
  t.ok('the flow tells the window it is an Interception', /interception: intercept === true,\n\s+multiPrefill/.test(src('documents/SR3EItem.js')) && /interception:\s+ctx\.interception === true/.test(src('documents/SR3EItem.js')));
  t.ok('…and with no window skips the extra-target and prone modifiers', /_mExtra\s+= intercept \? 0 :/.test(src('documents/SR3EItem.js')) && /\(intercept \? 0 : d\.atk\)/.test(src('documents/SR3EItem.js')));
  t.ok('…and the card does not offer an interceptor more opponents', /\$\{ctx\.interception \? '' : SR3EActor\.multiOpponentLine\(/.test(src('documents/SR3EActor.js')));
  t.ok('a scene without token vision offers no light condition', /tokenVision === false\) return '';/.test(src('SR3ESenses.js')));

  /* ---- friends in melee: ONE fact, BOTH sides, opposite signs ----
   * "The side with the greater number of friends gets a -1 target number modifier for
   *  each friend more than their opponents have, to a maximum of -4. The side with the
   *  lesser number of friends suffers a +1 target number modifier for each additional
   *  friend their opponents have, to a maximum of +4."
   */
  t.is('attacker outnumbers by 2: -2 to them, +2 to the defender', pair({ friends: 2 }), '-2/2');
  t.is('defender outnumbers by 3: +3 to the attacker, -3 to them', pair({ friends: -3 }), '3/-3');
  t.is('one friend of advantage is one point',  pair({ friends: 1 }), '-1/1');

  // The cap is 4 EACH WAY, not 4 across the pair — a 10-friend advantage is still ±4.
  t.is('the advantage caps at 4',        pair({ friends: 10 }), '-4/4');
  t.is('and caps the same way reversed', pair({ friends: -10 }), '4/-4');
  t.is('exactly at the cap is unchanged', pair({ friends: 4 }), '-4/4');

  // The swing between the two target numbers is what makes this the heaviest row on
  // the table: a 4-friend advantage separates the two TNs by 8.
  {
    const r = sum({ friends: 4 });
    t.is('a maxed advantage separates the two TNs by 8', r.def - r.atk, 8);
  }

  t.is('a fractional friend count is truncated, not rounded', pair({ friends: 2.9 }), '-2/2');

  /* ---- superior position: -1, to whoever has it, and only them ---- */
  t.is('the attacker holding it gets -1', pair({ superiorPosition: 'attacker' }), '-1/0');
  t.is('the defender holding it gets -1', pair({ superiorPosition: 'defender' }), '0/-1');
  t.is('nobody holding it is neutral',    pair({ superiorPosition: null }), '0/0');

  /* ---- prone: the bonus goes to the one still STANDING ----
   * The table reads "Opponent prone -2", which is easy to invert: it is a bonus to the
   * character whose opponent is down, not a penalty on the one who fell.
   */
  t.is('a prone defender gives the ATTACKER -2', pair({ prone: 'defender' }), '-2/0');
  t.is('a prone attacker gives the DEFENDER -2', pair({ prone: 'attacker' }), '0/-2');

  /* ---- multiple targets: attacker only, and it is a PENALTY ---- */
  t.is('one extra target is +2 on the attacker',  pair({ multiTargetAtk: 1 }), '2/0');
  t.is('three extra targets is +6',               pair({ multiTargetAtk: 3 }), '6/0');
  t.is('a negative target count is ignored',      pair({ multiTargetAtk: -2 }), '0/0');
  t.ok('and it never touches the defender',       sum({ multiTargetAtk: 5 }).def === 0);

  /* ---- visibility: HALVED, rounding down, except Full Darkness (p.123) ---- */
  t.is('Full Darkness applies in FULL',
    meleeVisibilityModifier('Full Darkness', 'normal'), visibilityModifier('Full Darkness', 'normal'));
  t.is('and that full value is 8', meleeVisibilityModifier('Full Darkness', 'normal'), 8);

  t.is('Minimal Light halves 6 to 3',   meleeVisibilityModifier('Minimal Light', 'normal'), 3);
  t.is('Partial Light halves 2 to 1',   meleeVisibilityModifier('Partial Light', 'normal'), 1);
  // Rounds DOWN: natural low-light in Partial Light is +1 ranged, which halves to 0.
  t.is('an odd value rounds down to 0', meleeVisibilityModifier('Partial Light', 'lowLightNat'), 0);
  t.is('Heavy Smoke halves 6 to 3',     meleeVisibilityModifier('Heavy Smoke/Fog/Rain', 'normal'), 3);
  t.is('a genuine zero stays zero',     meleeVisibilityModifier('Mist', 'thermoNat'), 0);
  t.is('no condition is no modifier',   meleeVisibilityModifier('', 'normal'), 0);

  // Environmental, so it lands on BOTH sides equally — it does not favour anyone.
  t.is('visibility penalises both sides alike',
    pair({ visibilityCondition: 'Minimal Light', visibilityVision: 'normal' }), '3/3');
  t.is('Full Darkness penalises both in full',
    pair({ visibilityCondition: 'Full Darkness', visibilityVision: 'normal' }), '8/8');

  // …but each fighter sees it through their OWN eyes (p.123 → Visibility Table, TODO 36).
  // Troll (natural thermo) vs human in Full Darkness: +2 against +8.
  t.is('each side reads its own vision',
    pair({ visibilityCondition: 'Full Darkness',
           visibilityVisionAtk: 'thermoNat', visibilityVisionDef: 'normal' }), '2/8');
  t.is('the per-side key wins over the shared one',
    pair({ visibilityCondition: 'Full Darkness', visibilityVision: 'normal',
           visibilityVisionAtk: 'thermoNat' }), '2/8');

  /* ---- everything at once, since these compose ---- */
  {
    // Attacker: 2 friends up, on higher ground, opponent prone, striking 2 targets,
    // in minimal light. Defender: outnumbered, upright, same murk.
    const r = sum({
      friends: 2, superiorPosition: 'attacker', prone: 'defender',
      multiTargetAtk: 1, visibilityCondition: 'Minimal Light', visibilityVision: 'normal',
    });
    // atk: -2 friends, -1 position, -2 prone, +2 target, +3 visibility = 0
    // def: +2 friends, +3 visibility = +5
    t.is('a full house composes on the attacker', r.atk, 0);
    t.is('and on the defender',                   r.def, 5);
  }

  /* ---- the table itself ---- */
  t.is('every row declares a kind',
    SR3E_MELEE_MODIFIERS.filter(m => !m.kind).length, 0);
  t.is('every row declares a group',
    SR3E_MELEE_MODIFIERS.filter(m => !m.group).length, 0);
  // Reach, called shot and wounds are applied elsewhere; listing them here would
  // double-count them the moment the window is wired.
  t.ok('reach, called shot and wounds are NOT in this table',
    !SR3E_MELEE_MODIFIERS.some(m => /reach|called|wound/i.test(m.key)));

  /* ==== The GM's free situational modifier ====
   *
   * ⚠ MELEE'S VERSION IS NOT THE RANGED ONE. `sumMeleeModifiers` returns a PAIR of deltas,
   * and most p.123 rows move both target numbers at once in opposite directions, so a bare
   * number has no defined meaning here — it has to say whom it lands on. The ranged window's
   * row is a single signed number because ranged resolves ONE target number.
   */
  t.is('a situational modifier defaults to the attacker',
    pair({ situational: 2 }), '2/0');
  t.is('…explicitly, too',
    pair({ situational: 2, situationalSide: 'atk' }), '2/0');
  t.is('it can be put on the DEFENDER instead',
    pair({ situational: 2, situationalSide: 'def' }), '0/2');
  t.is('or on both — a condition neither fighter benefits from',
    pair({ situational: 2, situationalSide: 'both' }), '2/2');

  // Signed, unlike every table row, because the GM may be granting an advantage.
  t.is('a negative lands on the attacker as a bonus',
    pair({ situational: -3 }), '-3/0');
  t.is('and on the defender when so directed',
    pair({ situational: -3, situationalSide: 'def' }), '0/-3');

  // ⚠ An unrecognised side lands on the ATTACKER rather than being dropped. A number the GM
  // deliberately typed going nowhere is worse than one landing on the likelier side, and a
  // silently ignored modifier is invisible on screen.
  t.is('an unknown side falls back to the attacker rather than vanishing',
    pair({ situational: 4, situationalSide: 'nonsense' }), '4/0');
  t.is('a null side likewise', pair({ situational: 4, situationalSide: null }), '4/0');

  t.is('zero contributes nothing to either side', pair({ situational: 0 }), '0/0');
  t.is('junk reads as nothing rather than NaN',   pair({ situational: 'x' }), '0/0');

  // It stacks with the table rows rather than replacing them: friends in the melee is +1 per
  // friend to the side outnumbered, and the GM's judgement rides on top.
  t.is('it stacks with a real row', pair({ multiTargetAtk: 1, situational: 1 }), '3/0');
}

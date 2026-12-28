/**
 * Which vision a character has — SR3ECombatModifiers.detectVision / visionReminder · TODO 99.
 *
 * A REMINDER for the GM's TN windows, not a selection: the GM still picks the Visibility row.
 * The rules it must get right are the ones that make naive detection wrong:
 *
 *   · replaced eyes LOSE racial vision (SR3 p.299), and so do Cat's Eyes (M&M p.64);
 *   · a low-light/thermo implant alone does NOT mean replaced eyes — p.299 offers retinal
 *     modification instead — so racial vision is kept unless the replacement is on the sheet;
 *   · Cat's Eyes are NATURAL on the table (M&M p.64), cybereyes are cybernetic;
 *   · Thermosense Organs are a heat sense, not vision (M&M p.75), despite the name.
 *
 * No Foundry stubs: this module is pure data and pure functions.
 */
const { detectVision, visionReminder, escapeHTML, SR3E_RACIAL_VISION,
        visionOptions, bestVisionKey, modeVisionKey, modeVisionNote, preVisionKey, lightCondition, preCondition } =
  await import('../scripts/SR3ECombatModifiers.js');

export const name = 'vision';

export async function run(t) {
  const actor = (metatype, ...items) => ({
    name: 'Kestrel', system: { metatype },
    items: items.map(([type, name]) => ({ type, name })),
  });
  const cols = list => list.map(v => v.column).join(',');

  const inBox = { system: { metatype: 'elf' }, items: [{ type: 'cyberware', name: 'Eyes, Cyber Replacement', flags: { The2ndChumming3e: { stored: true } } }, { type: 'cyberware', name: 'Eyes, Thermographic', flags: { The2ndChumming3e: { stored: true } } }] };
  t.eq('cybereyes in Storage see nothing and replace nothing', [cols(detectVision(inBox).cyber), detectVision(inBox).replacedBy, cols(detectVision(inBox).natural)], ['', null, 'lowLight']);

  /* ── Racial vision · SR3 p.56 ─────────────────────────────────────────────────────── */
  t.is('elf: natural low-light',          cols(detectVision(actor('elf')).natural),   'lowLight');
  t.is('ork: natural low-light',          cols(detectVision(actor('ork')).natural),   'lowLight');
  t.is('dwarf: natural thermographic',    cols(detectVision(actor('dwarf')).natural), 'thermo');
  t.is('troll: natural thermographic',    cols(detectVision(actor('troll')).natural), 'thermo');
  t.is('human: nothing',                  cols(detectVision(actor('human')).natural), '');
  t.is('free-text metatype is matched',   cols(detectVision(actor(' Troll ')).natural), 'thermo');
  t.is('table has exactly the four metahumans',
    Object.keys(SR3E_RACIAL_VISION).sort().join(), 'dwarf,elf,ork,troll');

  /* ── Cyber vision, as the packs spell it ──────────────────────────────────────────── */
  for (const n of ['Eyes, Low-Light', 'Low Light', 'Low Light Vision', 'Low-light']) {
    t.is(`"${n}" reads as cyber low-light`, cols(detectVision(actor('human', ['cyberware', n])).cyber), 'lowLight');
  }
  for (const n of ['Eyes, Thermographic', 'Thermographic', 'Thermographic Vision']) {
    t.is(`"${n}" reads as cyber thermographic`, cols(detectVision(actor('human', ['cyberware', n])).cyber), 'thermo');
  }
  /* Names that look close and are not vision. */
  for (const n of ['Eyes, Light Systems', 'Eyes, L BrightLight', 'Ear Low Freq', 'Eye Laser (Low Power)',
                   'Eyes, Flare Compensation']) {
    t.is(`"${n}" is not vision`, cols(detectVision(actor('human', ['cyberware', n])).cyber), '');
  }
  t.is('Thermosense Organ (bioware, M&M p.75) is not vision',
    cols([...detectVision(actor('human', ['bioware', 'Thermosense Organ'])).natural,
          ...detectVision(actor('human', ['bioware', 'Thermosense Organ'])).cyber]), '');
  t.is('a gear item named low-light is out of scope',
    cols(detectVision(actor('human', ['gear', 'Goggles (low-light)'])).cyber), '');

  /* ── ⚠ Replaced eyes lose racial vision · SR3 p.299 ───────────────────────────────── */
  const replaced = detectVision(actor('elf', ['cyberware', 'Eyes, Cyber Replacement'], ['cyberware', 'Eyes, Low-Light']));
  t.is('elf with cybereyes: racial low-light is gone', cols(replaced.natural), '');
  t.is('…the cyber low-light remains',                 cols(replaced.cyber),   'lowLight');
  t.is('…and says what replaced them',                 replaced.replacedBy,    'Eyes, Cyber Replacement');
  t.is('a "Cybereyes …" item counts as replacement',
    detectVision(actor('dwarf', ['cyberware', 'Cybereyes Zeiss [2]'])).natural.length, 0);

  /* ⚠ An implant alone is not a replacement — retinal modification exists (p.299). */
  const retinal = detectVision(actor('elf', ['cyberware', 'Eyes, Low-Light']));
  t.is('elf with only a low-light implant keeps natural low-light', cols(retinal.natural), 'lowLight');
  t.is('…and has the cyber one too',                                cols(retinal.cyber),   'lowLight');

  /* ── ⚠ Cat's Eyes · M&M p.64 — natural, and they cost the racial vision ───────────── */
  const cat = detectVision(actor('dwarf', ['bioware', "Cat's Eyes"]));
  t.is("dwarf with Cat's Eyes: thermographic lost, low-light (NATURAL) gained", cols(cat.natural), 'lowLight');
  t.is("…the natural entry names Cat's Eyes", cat.natural[0].source, "Cat's Eyes");
  t.is("…and no cyber vision",                cols(cat.cyber), '');

  /* ── The line the GM reads ────────────────────────────────────────────────────────── */
  t.is('troll',
    visionReminder('Tor', detectVision(actor('troll'))), 'Tor (troll): Thermographic (natural)');
  t.is('human with nothing',
    visionReminder('Joe', detectVision(actor('human'))), 'Joe: normal vision only');
  t.ok('elf with cybereyes names the loss and the page',
    /Low-Light \(cybernetic\) — Eyes, Low-Light · racial low-light lost to Eyes, Cyber Replacement \(SR3 p\.299\)/
      .test(visionReminder('Kestrel', replaced)));
  t.ok('elf with an implant only explains why natural is kept',
    /Low-Light \(natural\); Low-Light \(cybernetic\).*retinal modification/.test(visionReminder('Kestrel', retinal)));
  t.ok("Cat's Eyes are reported as natural, with the loss",
    /Low-Light \(natural\) — Cat's Eyes · racial thermographic lost to Cat's Eyes/
      .test(visionReminder('Brokk', cat)));

  /* ⚠ The retinal question (TODO 36) is surfaced, not settled. */
  t.ok('a lone implant says the column is the GM\'s call',
    /GM's call \(p\.111\)/.test(visionReminder('Joe', detectVision(actor('human', ['cyberware', 'Eyes, Low-Light'])))));
  t.ok('…but not once the eyes are replaced — then it IS cybernetic',
    !/GM's call/.test(visionReminder('Kestrel', replaced)));

  /* ════════════════════════════════════════════════════════════════════════════
   *  Pre-selection · TODO 36 — the best row the character actually has
   * ════════════════════════════════════════════════════════════════════════════ */
  const troll = detectVision(actor('troll'));
  t.is('options always include Normal', visionOptions(detectVision(actor('human'))).join(), 'normal');
  t.is('troll options', visionOptions(troll).join(), 'normal,thermoNat');

  t.is('no condition: the headline vision is selected',      bestVisionKey(troll, ''), 'thermoNat');
  t.is('human, no condition: Normal',                        bestVisionKey(detectVision(actor('human')), ''), 'normal');
  t.is('troll in Full Darkness: thermographic (+2 vs +8)',    bestVisionKey(troll, 'Full Darkness'), 'thermoNat');
  /* ⚠ Thermal Smoke exists to blind thermo: +6 natural against +4 normal. */
  t.is('troll in Thermal Smoke: Normal beats thermographic',  bestVisionKey(troll, 'Thermal Smoke'), 'normal');

  /* A character with both kinds uses whichever sees better. */
  const both = detectVision(actor('troll', ['cyberware', 'Eyes, Low-Light']));
  // Thermal Smoke: low-light +4 (single value, all vision), Normal +4, natural thermo +6.
  // The tie goes to the enhanced row over Normal — the headline order.
  t.is('troll + low-light implant in Thermal Smoke: low-light, not thermographic',
    bestVisionKey(both, 'Thermal Smoke'), 'lowLightCyb');
  // Partial Light: natural thermo +1, cyber low-light +1 (the slash's first half), Normal +2.
  t.is('…in Partial Light: a +1 tie goes to the natural eyes',
    bestVisionKey(both, 'Partial Light'), 'thermoNat');
  t.is('…in Mist: thermographic 0', bestVisionKey(both, 'Mist'), 'thermoNat');

  /* ⚠ Natural beats cyber of the same kind — the slash's second half. */
  t.is('elf with a retinal low-light implant: the natural row',
    bestVisionKey(retinal, 'Minimal Light'), 'lowLightNat');
  t.is('elf with cybereyes: the cybernetic row (natural is gone)',
    bestVisionKey(replaced, 'Minimal Light'), 'lowLightCyb');
  t.is("Cat's Eyes: natural low-light", bestVisionKey(cat, 'Minimal Light'), 'lowLightNat');

  t.is('nothing detected: Normal', bestVisionKey(null, 'Full Darkness'), 'normal');

  /* An actor with no system/items at all (a vehicle, a stub) must not throw. */
  t.is('no actor data: normal vision', visionReminder('Drone', detectVision({})), 'Drone: normal vision only');

  /* Names are free text and go into window markup. */
  t.is('escapeHTML escapes markup', escapeHTML(`<b>"O'Neil" & co</b>`),
    '&lt;b&gt;&quot;O&#39;Neil&quot; &amp; co&lt;/b&gt;');

  // Installed mods reach the actor (TODO 276): the cybereye holds the option, the actor gets the vision.
  const eyes = { type: 'cyberware', name: 'Cybereyes', system: { installed: [{ _id: 'a', name: 'Thermographic Vision', system: { modifiers: [{ target: 'thermo', value: 1 }] } }] } };
  const withEyes = { system: { metatype: 'human' }, items: [eyes] };
  t.eq('a cybereye holding Thermographic gives cyber thermo, named for both', detectVision(withEyes).cyber, [{ column: 'thermo', source: 'Cybereyes (Thermographic Vision)' }]);
  t.ok('…and still counts as replaced eyes', detectVision(withEyes).replacedBy === 'Cybereyes');
  const named = { type: 'cyberware', name: 'Eyes, Thermographic', system: { modifiers: [{ target: 'thermo', value: 1 }] } };
  t.is('an implant found by its name AND its modifier is listed once', detectVision({ system: { metatype: 'human' }, items: [named] }).cyber.length, 1);
  const helmet = { type: 'armor', name: 'Helmet', system: { worn: false, installed: [{ _id: 'b', name: 'Thermo Vision (Armor)', system: { modifiers: [{ target: 'thermo', value: 1 }] } }] } };
  t.is('a helmet\'s thermo counts only while it is worn', detectVision({ system: { metatype: 'human' }, items: [helmet] }).cyber.length, 0);
  const worn = detectVision({ system: { metatype: 'human' }, items: [{ ...helmet, flags: { The2ndChumming3e: { worn: true } } }] });
  t.eq('…worn, it is CYBERNETIC/ELECTRONIC vision (the maintainer, 2026-10-27, SR3 p.111) — never natural',
    [worn.cyber, worn.natural.filter(n => n.column === 'thermo')], [[{ column: 'thermo', source: 'Helmet (Thermo Vision (Armor))' }], []]);
  t.is('…and worn goggles do not replace the eyes (racial vision stays)', detectVision({ system: { metatype: 'elf' }, items: [{ ...helmet, flags: { The2ndChumming3e: { worn: true } } }] }).replacedBy, null);

  /* ── TODO 325: the token's map mode and the light on the target ── */
  const trollV = detectVision(actor('troll'));
  const humanV = detectVision(actor('human'));
  const cyberV = detectVision(actor('human', ['cyberware', 'Cybereyes'], ['cyberware', 'Eyes, Thermographic']));
  t.is('troll on normal sight: Normal, not his thermo', preVisionKey(trollV, 'Full Darkness', 'basic'), 'normal');
  t.is('troll on thermo: natural thermographic', modeVisionKey('sr3eThermographic', trollV), 'thermoNat');
  t.is('cybereyes on thermo: the cybernetic column (p.111)', modeVisionKey('sr3eThermographic', cyberV), 'thermoCyb');
  t.is('goggles (no natural source) on low-light: cybernetic', modeVisionKey('sr3eLowLight', humanV), 'lowLightCyb');
  t.is('ultrasound: Normal', modeVisionKey('sr3eUltrasoundVision', humanV), 'normal');
  t.ok('…with a note that it is the GM call', /GM's call/.test(modeVisionNote('sr3eUltrasoundVision')) && /GM's call/.test(modeVisionNote('sr3eAstral')));
  t.is('normal sight: no note', modeVisionNote('basic'), '');
  t.is('no token: the best eyes, as before', preVisionKey(trollV, 'Full Darkness', ''), bestVisionKey(trollV, 'Full Darkness'));
  t.is('no light → Full Darkness', lightCondition('dark'), 'Full Darkness');
  t.is('dim → Partial Light', lightCondition('dim'), 'Partial Light');
  t.is('bright → not impaired', lightCondition('bright'), '');
  t.is('smoke and darkness, normal eyes: the darkness (+8 vs +6)', preCondition('Full Darkness', 'Heavy Smoke/Fog/Rain', 'normal'), 'Full Darkness');
  t.is('smoke and darkness, natural thermo: the darkness (+2 vs 0)', preCondition('Full Darkness', 'Heavy Smoke/Fog/Rain', 'thermoNat'), 'Full Darkness');
  t.is('thermal smoke and dim, natural thermo: the smoke (+6 vs +1)', preCondition('Partial Light', 'Thermal Smoke', 'thermoNat'), 'Thermal Smoke');
  t.is('a tie keeps the smoke', preCondition('Partial Light', 'Mist', 'normal'), 'Mist');
  t.is('light only', preCondition('Partial Light', '', 'normal'), 'Partial Light');
}

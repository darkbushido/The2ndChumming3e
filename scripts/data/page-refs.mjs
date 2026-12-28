/**
 * Book-page tooltips on the sheets' rules buttons and headings · TODO 438.
 *
 * `PAGE_REFS` maps a `data-action` to the book and printed page(s) of the rule that control runs.
 * `HEADING_REFS` does the same for section headings, matched by the start of their text.
 * Every page here was read in the PDF. A control that is not a printed rule (edit, delete, open,
 * tabs, GM bookkeeping) has no entry.
 *
 * A reference is `[bookCode, pages]`, or a list of them; `pages` is `'38'`, `'109-114'` or
 * `'143,147-148'`. An entry may instead be keyed by sheet kind (`character`, `vehicle`, …) or by
 * Matrix ruleset (`defragged`, `orthodox`); a kind or ruleset it does not name shows nothing.
 *
 * Pure — no imports from Foundry — so it can be unit-tested.
 */

import { BOOK_ABBREVIATIONS } from './book-page.mjs';

/** The last printed page of each book cited here. */
export const BOOK_LAST_PAGE = { sr3: 345, mm: 161, mits: 177, r3: 209, 'matrix-defragged': 48, mat: 174 };

const sr3 = p => ['sr3', p];
const mm = p => ['mm', p];
const mits = p => ['mits', p];
const r3 = p => ['r3', p];
const mat = p => ['mat', p];
const mdf = p => ['matrix-defragged', p];
const rules = (defragged, orthodox) => ({ defragged, orthodox });

export const PAGE_REFS = {
  // ── Tests ───────────────────────────────────────────────────────────────────
  rollAttr:          sr3('38-39'),
  rollSkill:         sr3('84-85,91'),
  rollSuccessTest:   sr3('38-39'),
  rollContested:     sr3('39'),

  // ── Combat ──────────────────────────────────────────────────────────────────
  rollInitiative:    sr3('100-102'),
  rollWeapon:        { character: sr3('109-114'), vehicle: sr3('151-153') },
  rollMelee:         { character: sr3('120-123'), vehicle: sr3('120-123') },
  rollUnarmed:       sr3('120-123'),
  rollResistDamage:  sr3('113'),
  toggleFullDefense: sr3('123'),
  changePosition:    sr3('106'),
  sprintRun:         sr3('108'),
  interceptPasser:   sr3('108'),
  takeAim:           sr3('107'),
  toggleReady:       sr3('107'),
  reloadWeapon:      sr3('107,280'),
  resetRecoil:       sr3('110-111'),
  equipArmor:        sr3('283-285'),
  equipMelee:        sr3('120-123'),
  buyAmmo:           sr3('279'),
  shockRecharge:     [sr3('124,276'), mm('42')],

  // ── Damage ──────────────────────────────────────────────────────────────────
  woundBox: {
    character: sr3('125-126'),
    ic:        mdf('12'),
    agent:     mdf('12,36'),
  },
  applyDamage:       { character: sr3('125-126'), vehicle: sr3('145,149') },
  healDamage:        { character: sr3('126-129'), vehicle: sr3('149') },
  resetAllPools:     sr3('104'),

  // ── Magic ───────────────────────────────────────────────────────────────────
  rollSpell:         sr3('181-182'),
  dispelSpell:       sr3('184'),
  sustainAdd:        sr3('178'),
  sustainDrop:       sr3('178'),
  sustainFocus:      sr3('191'),
  summonSpirit:      sr3('184-188'),
  banishSpirit:      sr3('189'),
  toggleFocus:       sr3('189-190'),
  toggleFocusActive: sr3('189-190'),
  setAstralMode:     sr3('171-173'),
  astralHour:        sr3('173-174'),
  rollAssensing:     sr3('171-172'),
  rollAstralCombat:  sr3('174-176'),
  castWard:          sr3('174'),
  attackWard:        sr3('176'),
  foolWard:          mits('88'),
  damageBox:         { ward: sr3('176'), vehicle: sr3('145') },

  // ── Karma ───────────────────────────────────────────────────────────────────
  awardKarma:              sr3('242-244'),
  spendKarmaCalculator:    sr3('244-245'),
  refreshKarmaPool:        sr3('246'),
  commitKarmaPool:         sr3('248'),
  completeKarmaCommitment: sr3('248'),
  handOfGod:               sr3('248'),

  // ── Cyberware, stress ───────────────────────────────────────────────────────
  applyStress:       mm('124-131'),
  woundEffects:      mm('126-129'),
  cyberRemove:       mm('147'),
  cdsCheck:          mm('59'),
  toggleCds:         mm('59'),
  toggleTlex:        mm('30'),

  // ── Vehicles and rigging ────────────────────────────────────────────────────
  drivingTest:         sr3('134'),
  droneComprehension:  sr3('157'),
  toggleVehicleMode:   sr3('154'),
  crash:               sr3('147-148'),
  collision:           sr3('143,147-148'),
  ivisTest:            r3('43'),
  ivisSpend:           r3('43'),
  ivisClear:           r3('43'),
  signalBox:           r3('37-38'),
  signalDamage:        r3('37-38'),
  signalInfil:         r3('36'),
  infiltrate:          r3('36'),
  detectInfiltration:  r3('36'),
  advanceInfiltration: r3('36'),
  mijiAttack:          r3('37-40'),
  eccmRepair:          r3('40'),
  recalcFootprint:     r3('83'),
  reduceFootprint:     r3('83'),

  // ── Matrix, character sheet ─────────────────────────────────────────────────
  setMatrixMode:       rules(mdf('10'), sr3('200')),
  equipCyberdeck:      rules(mdf('13'), sr3('206-207')),
  refreshHackingPool:  rules(mdf('11'), sr3('207')),
  rollDumpshock:       rules(mdf('27'), sr3('227')),
  rollCybercombat:     rules(mdf('26'), null),
  rollHackingAction:   rules(mdf('23'), null),
  rollSlotProgram:     rules(mdf('28-29'), null),
  ejectSlot:           rules(mdf('28-29'), null),
  toggleBurnSlot:      rules(mdf('14'), null),
  useNodePrompt:       rules(mdf('16-22'), null),
  addMatrixMark:       rules(mdf('7'), null),
  removeMatrixMark:    rules(mdf('7'), null),
  setOrthoAlertLevel:      rules(null, sr3('211-212')),
  clearOrthoHost:          rules(null, sr3('217')),
  rollOrthodoxSystemTest:  rules(null, sr3('209-210')),
  rollOrthodoxCybercombat: rules(null, sr3('222-226')),
  rollOrthodoxManeuver:    rules(null, sr3('224-225')),
  openOrthoWorms:          rules(null, mat('92-94')),
  reloadProgram:           rules(null, sr3('228-230')),
  toggleOrthoMatrixCM:     rules(null, sr3('226-227')),
  addOrthodoxCyberdeck:    rules(null, sr3('206-207')),
  addOrthodoxProgram:      rules(null, sr3('220-222')),

  // ── IC and agent sheets ─────────────────────────────────────────────────────
  rollInit:          { ic: mdf('23,36'), agent: mdf('36'), 'ic-orthodox': sr3('223') },
  rollAttack:        { ic: mdf('26'), agent: mdf('26'), 'ic-orthodox': sr3('223-224') },
  rollManeuver:      sr3('224-225'),
  toggleICMatrixCM:  sr3('226-227'),
  toggleProactive:   sr3('212'),

  // ── Host sheets (Defragged) ─────────────────────────────────────────────────
  initTopology:        mdf('6-8'),
  addNode:             mdf('8'),
  addPathway:          mdf('8'),
  togglePathwayBlock:  mdf('8'),
  addIOPort:           mdf('7'),
  addMark:             mdf('7'),
  removeMark:          mdf('7'),
  seedPrompts:         mdf('16-22'),
  initSheaf:           mdf('23'),
  toggleTriggered:     mdf('23'),
  overwatchBox:        mdf('23'),
  alertInc:            mdf('25'),
  alertDec:            mdf('25'),
  assignIC:            mdf('24'),
  addStockedIC:        mdf('24'),
  deployStepIC:        mdf('24'),
  deployICToEncounter: mdf('24'),
  addAgent:            mdf('36'),

  // ── Host sheet (Orthodox) ───────────────────────────────────────────────────
  setSecCode:        sr3('205'),
  setAlertLevel:     sr3('211-212'),
  addTriggerStep:    sr3('210-211'),
  addIC:             sr3('212'),
  deployIC:          sr3('212'),
};

/** Section headings, by the start of their text. Keyed like PAGE_REFS. */
export const HEADING_REFS = {
  'Derived Pools':            sr3('43-44'),
  'Recoil':                   sr3('110-111'),
  'Firearms':                 sr3('114-117'),
  'Ammunition':               sr3('116,279'),
  'Adept Powers':             sr3('168-170'),
  'Sorcery':                  sr3('178-184'),
  'Conjuring':                sr3('184-189'),
  'Matrix Condition Monitor': rules(mdf('12'), sr3('226-227')),
  'Signal Monitor':           r3('37-38'),
  'Infiltration':             r3('36'),
};

/** Text that already cites a page: "p.38", "pp. 124-125". */
const CITED = /\bpp?\.\s*\d/;

export const PageRefs = {
  /** The entry's `[book, pages]` list for this sheet kind and ruleset; `[]` for none. */
  resolve(entry, { kind = 'character', ruleset = 'defragged' } = {}) {
    let e = entry;
    while (e && !Array.isArray(e)) {
      if ('defragged' in e || 'orthodox' in e) e = e[ruleset === 'orthodox' ? 'orthodox' : 'defragged'];
      else e = e[kind];
    }
    if (!e) return [];
    return Array.isArray(e[0]) ? e : [e];
  },

  /** "SR3 p.38", "SR3 pp.124,276 · M&M p.42"; '' for none. Book first, then page. */
  text(entry, context) {
    return PageRefs.resolve(entry, context)
      .map(([book, pages]) => `${BOOK_ABBREVIATIONS[book] ?? book} ${/[,-]/.test(pages) ? 'pp.' : 'p.'}${pages}`)
      .join(' · ');
  },

  /**
   * Add a reference to a control's hover text. Appends to an existing `data-tooltip` or `title`,
   * sets `data-tooltip` when there is neither, and does nothing when either already cites a page —
   * which also makes a second render harmless.
   */
  merge(el, ref) {
    if (!ref) return;
    const tip = el.getAttribute('data-tooltip');
    const title = el.getAttribute('title');
    if (CITED.test(tip ?? '') || CITED.test(title ?? '')) return;
    if (tip) el.setAttribute('data-tooltip', `${tip} — ${ref}`);
    else if (title) el.setAttribute('title', `${title} — ${ref}`);
    else el.setAttribute('data-tooltip', ref);
  },

  /** The HEADING_REFS key a heading's text starts with, past a drag handle (⋮⋮) or icon in front of it; undefined for none. */
  headingKey(text) {
    const heading = String(text ?? '').replace(/^[^\p{L}]+/u, '');
    return Object.keys(HEADING_REFS).find(k => heading.startsWith(k));
  },

  /** Called from each sheet's `_onRender` with its rendered element and its kind. */
  apply(root, kind, ruleset = PageRefs.ruleset()) {
    if (!root) return;
    const context = { kind, ruleset };
    for (const el of root.querySelectorAll('[data-action]')) {
      const entry = PAGE_REFS[el.getAttribute('data-action')];
      if (entry) PageRefs.merge(el, PageRefs.text(entry, context));
    }
    for (const el of root.querySelectorAll('.section-hdr')) {
      const key = PageRefs.headingKey(el.textContent);
      if (key) PageRefs.merge(el, PageRefs.text(HEADING_REFS[key], context));
    }
  },

  ruleset() {
    try { return globalThis.game.settings.get('The2ndChumming3e', 'matrixRuleset'); }
    catch { return 'defragged'; }
  },
};

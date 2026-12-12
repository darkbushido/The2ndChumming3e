/**
 * What each vehicle, drone, cyberdeck, program, agent, IC and host is — at the table, and in this system · TODO NNN. Pure.
 *
 * The maintainer, 2026-11-24: descriptions on ALL gear, shipping in 0.9.2. Same pattern as `mod-descriptions.mjs` and
 * `spell-descriptions.mjs`: one `<div class="sr3e-vm-note">` APPENDED to the document's free-text field — the existing text
 * stays above it. Nothing is overwritten; a note already there (even a GM-edited one) is left alone by `fillDelta`.
 *
 * ⚠ **Where the text lives.** Vehicles, drones, agents, IC and hosts are ACTORS; cyberdecks are ITEMS. None of them has a
 * `description` field — all five carry `system.notes` (an HTMLField), so that is where the note goes. Programs (items) have
 * `system.description`. No schema field was added.
 *
 * ⚠ **The two Matrix rulesets are never mixed.** A deck or program is Orthodox (`sr3.` book page, `modules[0]._odmType`) or
 * Matrix Defragged (`matrix-defragged.`); each note names its ruleset and quotes only that ruleset's formulas
 * (Hacking Pool ⌊(INT+MPCP)/3⌋ SR3 p.207 vs INT+⌊MPCP/3⌋ MDF p.11; program size Rating² × multiplier — SR3 p.223 vs MDF p.33).
 * Agents, IC and hosts are Defragged only.
 *
 * Vehicles and drones are 263 documents, so their "at the table" line is built from each one's own stats (and its printed
 * book + page from `system.bookPage`) rather than hand-written; the Orthodox programs, the 8 stock decks' shared line and
 * the per-IC role lines are curated. Book pages checked against SR3 (Core Rules) pp.207, 220-223, 304; MDF pages are the ones
 * `.claude/rules/matrix.md` records (MDF pp.11, 22-27, 33, 35, 40-44).
 */
import { BookPage } from './book-page.mjs';

export const NOTE_CLASS = 'sr3e-vm-note';
const NOTE_RE = new RegExp(`<div class="${NOTE_CLASS}">[\\s\\S]*?</div>`);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const nuyen = n => `${num(n).toLocaleString('en-US')}¥`;
const names = list => (Array.isArray(list) ? list : []).map(x => (typeof x === 'string' ? x : x?.name)).filter(Boolean);

/* ── Vehicles and drones ────────────────────────────────────────────────────────────────────────────────────────── */
const KIND = {
  car:        'A wheeled road vehicle (car, truck or van)',
  military:   'A military or heavy armoured vehicle',
  motorcycle: 'A motorcycle or other two-wheeler',
  hovercraft: 'A hovercraft (air-cushion vehicle)',
  boat:       'A powered boat',
  ship:       'A ship',
  submarine:  'A submersible',
  airship:    'An airship (lighter-than-air craft)',
  helicopter: 'A helicopter or rotorcraft',
  fixedwing:  'A fixed-wing aircraft',
  drone:      'A drone — a remote-controlled or autonomous vehicle',
};

const V_SYS = 'Automated: the vehicle sheet carries every figure above; Handling is the base target number of its Driving Test '
  + '(SR3 p.134, a jacked-in rigger adds Control Pool dice, an unrigged driver gets none), Body and Armor resist damage and feed the '
  + 'Crash/Collision cards, Signature and Sensor feed the sensor tests, Speed feeds the chase auto-distance, and installed mods '
  + '(Mods tab) raise the stats. By hand: the damage track and what a hit does — the system announces, the GM clicks the boxes.';
const D_SYS = 'Automated: the vehicle sheet carries every figure above; Handling is the base target number of a Driving Test '
  + '(SR3 p.134), Body and Armor resist damage, Signature and Sensor feed the sensor tests, installed mods (Mods tab) raise the stats. '
  + 'By hand: who is controlling it (a rigger on the remote-control deck, or its own Pilot rating) and the damage track — the system announces, the GM clicks the boxes.';

const vehicleStats = d => {
  const a = d.system?.attributes ?? {};
  const g = k => num(a[k]?.value ?? a[k]?.base);
  const bits = [`Handling ${g('handling')}${g('handlingOffRoad') && g('handlingOffRoad') !== g('handling') ? ` (off-road ${g('handlingOffRoad')})` : ''}`,
    `Speed ${g('speed')}`, `Accel ${g('accel')}`, `Body ${g('body')}`, `Armor ${g('armor')}`, `Signature ${g('sig')}`];
  if (g('autonav')) bits.push(`Autonav ${g('autonav')}`);
  if (g('pilot')) bits.push(`Pilot ${g('pilot')}`);
  if (g('sensor')) bits.push(`Sensor ${g('sensor')}`);
  bits.push(`Cargo ${g('cargo')}`, `Load ${g('load')}`);
  return bits.join(', ');
};

function vehicleEntry(d) {
  const s = d.system ?? {};
  const kind = KIND[s.vehicleType] ?? 'A vehicle';
  const seats = num(s.seating) ? ` Seats ${num(s.seating)}.` : '';
  const cost = num(s.cost) ? ` Cost ${nuyen(s.cost)}${s.availability ? `, availability ${s.availability}` : ''}.` : '';
  const book = BookPage.format(s.bookPage) || 'no printed page recorded';
  return {
    book,
    does: `${kind}. As printed: ${vehicleStats(d)}.${seats}${cost}`,
    sys: s.vehicleType === 'drone' ? D_SYS : V_SYS,
  };
}

/* ── Orthodox programs (SR3 pp.220-222), my paraphrase ─────────────────────────────────────────────────────────── */
const OP = (does, sys) => ({ does, sys });
const OP_TN = 'By hand: the decker (or GM) subtracts its Rating from the matching System Test target number — the system does not apply it for you.';
const ODM_PROGRAMS = {
  'Analyze':    OP('Operational utility: its Rating lowers the target number of System Tests that identify IC, programs and other resources or events on a host (Analyze, Locate IC).', OP_TN),
  'Browse':     OP('Operational utility: its Rating lowers the target number of Index Tests that locate data values or system addresses (Locate Access Node, File, Slave).', OP_TN),
  'Commlink':   OP('Operational utility: its Rating lowers the target numbers of tests that affect the decker\'s communications link (Make and Tap Comcall).', OP_TN),
  'Deception':  OP('Operational utility: its Rating lowers the target number of Access Tests, and helps with Logon, Graceful Logoff and Null Operation.', OP_TN),
  'Decrypt':    OP('Operational utility: its Rating lowers the target numbers of System Tests made to defeat scramble IC (Decrypt Access, File, Slave).', OP_TN),
  'Read/Write': OP('Operational utility: its Rating lowers the System Test target number for moving, editing or creating data (Download Data, Edit File, Upload Data).', OP_TN),
  'Scanner':    OP('Operational utility: its Rating lowers the target numbers of System Tests that search for other deckers (Locate Decker).', OP_TN),
  'Spoof':      OP('Operational utility: its Rating lowers the target numbers of System Tests that act on system and subsystem slaves (Control, Edit and Monitor Slave).', OP_TN),
  'Relocate':   OP('Special utility, the counter to Track: the relocating decker makes a Computer Test (TN = the tracker\'s Sensor − Relocate Rating) against the tracker\'s MPCP Test; if the relocator wins, the track fails and the attacker must land a fresh attack before tracking again.', 'By hand: the opposed test and its outcome.'),
  'Sleaze':     OP('Special utility: it joins the deck\'s Masking to improve Detection Factor — (Masking + Sleaze) ÷ 2, rounded up.', 'By hand: the GM works the Detection Factor into the host\'s security tally.'),
  'Track':      OP('Special utility, a trace program: after each successful attack the target rolls Evasion (Track Rating); if it fails to match the attacker\'s successes, the location cycle starts — 10 ÷ the attacker\'s net successes, in full Combat Turns, to find the jackpoint. It makes logging off harder.', 'By hand: the Evasion Test and counting the location cycle.'),
  'Attack (Light)':    OP('Offensive utility that inflicts Light damage on a persona or IC icon\'s Condition Monitor. It affects on-line icons only — never the meatbody or the deck.', 'Automated: pick it from the program list when you attack IC in the Orthodox IC-attack dialog. By hand: resolving the damage on the icon.'),
  'Attack (Moderate)': OP('Offensive utility that inflicts Moderate damage on a persona or IC icon\'s Condition Monitor. It affects on-line icons only — never the meatbody or the deck.', 'Automated: pick it from the program list when you attack IC in the Orthodox IC-attack dialog. By hand: resolving the damage on the icon.'),
  'Attack (Serious)':  OP('Offensive utility that inflicts Serious damage on a persona or IC icon\'s Condition Monitor. It affects on-line icons only — never the meatbody or the deck.', 'Automated: pick it from the program list when you attack IC in the Orthodox IC-attack dialog. By hand: resolving the damage on the icon.'),
  'Attack (Deadly)':   OP('Offensive utility that inflicts Deadly damage on a persona or IC icon\'s Condition Monitor. It affects on-line icons only — never the meatbody or the deck.', 'Automated: pick it from the program list when you attack IC in the Orthodox IC-attack dialog. By hand: resolving the damage on the icon.'),
  'Black Hammer': OP('Offensive utility: a black IC program aimed at the decker rather than the deck — it can kill the decker without knocking the cyberdeck off-line, so the jackpoint stays traceable. Effects as lethal black IC.', 'By hand: the GM resolves it as black IC against the target decker.'),
  'Killjoy':    OP('Offensive utility: black Black Hammer\'s non-lethal twin — it inflicts Stun damage to the decker\'s meatbody and is otherwise identical to Black Hammer.', 'By hand: the GM resolves it as Black Hammer, but Stun.'),
  'Slow':       OP('Offensive utility against proactive IC: an opposed test (Security Value against the Slow Rating); each 2 net successes costs the IC one action, and IC with none left hangs. Reactive IC is immune.', 'By hand: the opposed test and the IC\'s lost actions.'),
  'Armor':      OP('Defensive utility: it lowers the Power of damage done to the decker\'s icon by its Rating, and loses 1 Rating each time it fails to absorb a hit completely. It does nothing against damage to the decker\'s body or deck (those rely on Hardening).', 'By hand: lower its Rating as it degrades; a Swap Memory loads a fresh copy.'),
  'Cloak':      OP('Defensive utility: its Rating lowers the target numbers for Evasion Tests made during combat manoeuvres.', OP_TN),
  'Lock-On':    OP('Defensive utility: its Rating lowers the target numbers for opposed Sensor Tests made during combat manoeuvres.', OP_TN),
  'Medic':      OP('Defensive utility: a Complex Action; roll its Rating in dice against a TN set by the icon\'s wound level (Light 4, Moderate 5, Serious 6) — each success repairs one wound on the icon\'s Condition Monitor, and it loses 1 Rating every use.', 'By hand: the roll, the repairs and the lost Rating.'),
};

const ODM_PROGRAM_SYS = 'Automated: add it from the Matrix tab\'s Program picker (Orthodox ruleset); its size in Mp is Rating² × its multiplier (Program Size Table, SR3 p.223) and counts against Active Memory in Loaded Programs. ';

function orthodoxProgramEntry(d) {
  const s = d.system ?? {};
  const e = ODM_PROGRAMS[d.name];
  if (!e) return null;
  return {
    book: `${BookPage.format(s.bookPage) || 'SR3 pp.220-222'}, Orthodox ruleset`,
    does: `${e.does} Multiplier ${num(s.multiplier)}.`,
    sys: `${ODM_PROGRAM_SYS}${e.sys}`,
  };
}

/* ── Matrix Defragged programs ──────────────────────────────────────────────────────────────────────────────────── */
function defraggedProgramEntry(d) {
  const s = d.system ?? {};
  const bits = [];
  if (s.category) bits.push(`${s.category} program`);
  if (s.effect) bits.push(`effect: ${s.effect}`);
  if (s.associatedPrompt) bits.push(`used with the "${s.associatedPrompt}" prompt`);
  bits.push(`multiplier ${num(s.multiplier)}`);
  if (s.degradable) bits.push('degradable');
  return {
    book: `${BookPage.format(s.bookPage) || 'Matrix Defragged'}`,
    does: `A Matrix Defragged program — ${bits.join(', ')}. The text above says what it does.`,
    sys: 'Automated: Matrix Defragged only. Its size in Mp is Rating² × its multiplier (Program Size Table, MDF p.33). '
      + 'By hand: applying its effect to the prompt it names — the GM and decker add the TN change, soak or other result.',
  };
}

/* ── Cyberdecks ─────────────────────────────────────────────────────────────────────────────────────────────────── */
const isOrthodox = d => /(^|,)\s*sr3\./i.test(String(d.system?.bookPage ?? '')) || d.system?.modules?.[0]?._odmType === 'orthodox';

function orthodoxDeckEntry(d) {
  const s = d.system ?? {};
  const a = s.attributes ?? {};
  const m = s.modules?.[0] ?? {};
  return {
    book: `${BookPage.format(s.bookPage) || 'SR3 p.207, p.304'}, Orthodox ruleset`,
    does: `A stock Orthodox cyberdeck: MPCP ${num(a.mpcp?.value)}, Hardening ${num(m.hardening)}, Active Memory ${num(a.memory?.total)} Mp, `
      + `Storage ${num(m.storageMemory)} Mp, I/O ${num(a.dataTransferRate?.value)} Mp per turn, Response Increase ${num(m.responseIncrease)}. `
      + `Cost ${nuyen(s.cost)}${s.availability ? `, availability ${s.availability}` : ''}. Its MPCP sets the decker's Hacking Pool: ⌊(Intelligence + MPCP) ÷ 3⌋ (SR3 p.207).`,
    sys: 'Automated: Orthodox ruleset only — load it from the Matrix tab\'s cyberdeck picker; the sheet derives the Hacking Pool from its MPCP, tracks Loaded Programs against Active Memory and a 10-box Matrix Condition Monitor. By hand: Response Increase and I/O in play.',
  };
}

function defraggedDeckEntry(d) {
  const s = d.system ?? {};
  const a = s.attributes ?? {};
  const slots = num(a.utilitySlots?.total);
  return {
    book: `${BookPage.format(s.bookPage) || 'Matrix Defragged'}`,
    does: `A Matrix Defragged deck${s.era ? ` (${s.era})` : ''}: MPCP ${num(a.mpcp?.value)}, Firewall ${num(a.firewall?.value)}, Response ${num(a.response?.value)}, `
      + `Memory ${num(a.memory?.total)} Mp, ${slots} utility slot${slots === 1 ? '' : 's'}, I/O ${num(a.dataTransferRate?.value)} Mp per turn, Flux ${num(a.fluxRating?.value)}. `
      + `Cost ${nuyen(s.cost)}${s.availability ? `, availability ${s.availability}` : ''}. Its MPCP sets the Hacking Pool: Intelligence + ⌊MPCP ÷ 3⌋ (MDF p.11).`,
    sys: 'Automated: Matrix Defragged only — the equipped deck feeds the Hacking Pool, the 10-box Matrix Condition Monitor and Overwatch on the Matrix tab. By hand: utility slots, burned slots and Flux in play.',
  };
}

/* ── Agents, IC and hosts (Matrix Defragged) ───────────────────────────────────────────────────────────────────── */
function agentEntry(d) {
  const s = d.system ?? {};
  const rating = num(s.rating);
  const abilities = names(s.specialAbilities);
  const utilities = names(s.utilities);
  const extra = [utilities.length ? `utilities: ${utilities.join(', ')}` : '', abilities.length ? `special abilities: ${abilities.join(', ')}` : ''].filter(Boolean).join('; ');
  return {
    book: 'Matrix Defragged p.40',
    does: `An autonomous Matrix Defragged agent at Rating ${rating}${s.graded ? ' (a graded agent)' : ''}, sample tier ${s.hostSecurityTier ?? 'Green'}${extra ? `; ${extra}` : ''}. `
      + 'Its Mp size is Rating² × its Final Multiplier (MDF p.40).',
    sys: 'Automated: a Matrix Defragged agent actor — it takes part in the Matrix tracker, and cybercombat and Matrix actions use its Rating. By hand: choosing what it does each turn and any special ability.',
  };
}

function icEntry(d) {
  const s = d.system ?? {};
  const role = `${s.icType ?? 'IC'} IC`;
  const passive = /\(Passive\)/.test(d.name);
  const grade = s.grading ? `${s.grading}-grade ` : '';
  return {
    book: `${BookPage.format(s.bookPage) || 'Matrix Defragged pp.25, 40-44'}`,
    does: passive
      ? `Passive countermeasure (${role}), Rating ${num(s.rating)}, ${num(s.memoryRequired)} Mp — it watches for intruders and raises Overwatch rather than attacking (MDF p.25).`
      : `${grade}IC: ${role}, Rating ${num(s.rating)}. Its Mp size is Rating² × its Final Multiplier = ${num(s.memoryRequired)} Mp (MDF p.33).`,
    sys: 'Automated: an IC actor with its own initiative by security tier (Ivory: Rating + 0d6, Blue +1d6, Green +2d6, Orange +3d6, Red and Black +4d6); its Firewall is the host\'s Security Threshold; stock it on a host sheet. '
      + 'Gray and Black IC raise a Mainframe Support warning on a host that lacks it. By hand: the attack and what it does to the intruder.',
  };
}

function hostEntry(d) {
  const s = d.system ?? {};
  const nodes = Array.isArray(s.nodes) ? s.nodes.length : 0;
  const ic = Array.isArray(s.stockedIC) ? s.stockedIC.length : 0;
  const steps = Array.isArray(s.triggerSteps) ? s.triggerSteps.length : 0;
  return {
    book: 'Matrix Defragged pp.22-24',
    does: `A sample ${s.securityTierName ?? ''}-tier host, System Rating ${num(s.systemRating)}, Memory ${num(s.memoryTotal)} Mp (Rating × 500, MDF p.24), ${nodes} nodes, ${ic} stocked IC and ${steps} Trigger Steps. `
      + 'It is an example host for the GM, not a printed stat block.',
    sys: 'Automated: the host sheet runs Overwatch (a crash trigger and Convergence are offered, never applied), stocked IC against its Memory, and the tier\'s Security Threshold. By hand: running the host — the GM decides what IC does and what the data is.',
  };
}

/* ── The table ──────────────────────────────────────────────────────────────────────────────────────────────────── */
/** The field the note lives in: programs carry `description`, everything else `notes`. */
const fieldOf = d => (d?.type === 'program' ? 'description' : 'notes');

export const VmDescriptions = {
  NOTE_CLASS,
  fieldOf,

  /** True for a document type this module describes. */
  covers(d) {
    return ['vehicle', 'cyberdeck', 'program', 'agent', 'ic', 'host'].includes(d?.type);
  },

  /** `{ book, does, sys }` for the document, or null. */
  entryOf(d) {
    switch (d?.type) {
      case 'vehicle':   return vehicleEntry(d);
      case 'cyberdeck': return isOrthodox(d) ? orthodoxDeckEntry(d) : defraggedDeckEntry(d);
      case 'program':   return isOrthodox(d) ? orthodoxProgramEntry(d) : defraggedProgramEntry(d);
      case 'agent':     return agentEntry(d);
      case 'ic':        return icEntry(d);
      case 'host':      return hostEntry(d);
      default:          return null;
    }
  },

  noteFor(entry) {
    return `<div class="${NOTE_CLASS}"><p><strong>At the table</strong> (${esc(entry.book)}): ${esc(entry.does)}</p>`
      + `<p><strong>In this system:</strong> ${esc(entry.sys)}</p></div>`;
  },

  hasNote(text) { return NOTE_RE.test(String(text ?? '')); },

  /** The field's text with this document's note appended (or a stale one replaced). Unchanged with no entry. */
  withNote(d, text = d?.system?.[fieldOf(d)]) {
    const entry = VmDescriptions.entryOf(d);
    const cur = String(text ?? '');
    if (!entry) return cur;
    const note = VmDescriptions.noteFor(entry);
    return VmDescriptions.hasNote(cur) ? cur.replace(NOTE_RE, note) : (cur ? `${cur}\n${note}` : note);
  },

  /**
   * The migration's delta: `{ 'system.notes'|'system.description': … }` when the document has an entry and NO note yet; else
   * null. Fills only — a note already there (even a GM-edited one) is left alone. Idempotent.
   */
  fillDelta(d) {
    if (!VmDescriptions.covers(d) || !VmDescriptions.entryOf(d)) return null;
    if (VmDescriptions.hasNote(d?.system?.[fieldOf(d)])) return null;
    return { [`system.${fieldOf(d)}`]: VmDescriptions.withNote(d) };
  },
};

/** The packs this module describes (every document in them gets a note). */
export const PACKS = [
  'sr3e-sr3-vehicles', 'sr3e-r3-vehicles', 'sr3e-tss-vehicles', 'sr3e-sota-vehicles', 'sr3e-twl-vehicles', 'sr3e-sota2-vehicles',
  'sr3e-sr3-drones', 'sr3e-r3-drones', 'sr3e-ssg-drones', 'sr3e-sota2-drones', 'sr3e-tss-drones',
  'sr3e-sr3-odm-cyberdecks', 'sr3e-sr3-odm-programs', 'sr3e-mdf-cyberdecks', 'sr3e-mdf-programs',
  'sr3e-mdf-agents', 'sr3e-mdf-ic', 'sr3e-mdf-hosts',
];

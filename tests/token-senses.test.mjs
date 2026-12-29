/**
 * Token senses — low-light, thermographic, ultrasound, astral · TODO 299.
 *
 * The pure rules in `scripts/data/token-senses.mjs`, plus source-level checks on `scripts/SR3ESenses.js` (which
 * needs Foundry's canvas classes and cannot be imported here). Decisions settled with the maintainer 2026-11-11:
 *
 * - SR3 p.112: low-light needs SOME light (Full Darkness +8/+8) — dim→bright only.
 * - Glass blocks thermographic only when the GM flags the wall (house rule; the book is silent).
 * - M&M p.18: ultrasound ignores invisibility; walls stop it by their SOUND setting; 50 m is a house default.
 * - SR3 pp.172-173: perceiving keeps ordinary walls; a projecting form is stopped only by ward walls; astral-only
 *   forms are seen only by astral sight; an aura shows Awakened/mundane and nothing more without a roll.
 */
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
import { TokenSenses as TS } from '../scripts/data/token-senses.mjs';
const { detectVision } = await import('../scripts/SR3ECombatModifiers.js');

export const name = 'token-senses';

const SYS = 'The2ndChumming3e';
const item = (type, name, flags = {}) => ({ type, name, system: {}, flags: { [SYS]: flags } });
const actor = (metatype, items = []) => ({ system: { metatype }, items });
const senses = a => TS.mundaneSenses(a, detectVision(a));

export async function run(t) {
  /* ── Sources ───────────────────────────────────────────────────────────────────────────── */
  t.eq('human, nothing fitted: normal only', senses(actor('human')).modes, ['normal']);
  t.eq('elf: low-light (SR3 p.56)', senses(actor('elf')).modes, ['lowLight', 'normal']);
  t.eq('troll: thermographic (SR3 p.56)', senses(actor('troll')).modes, ['thermo', 'normal']);
  t.eq('elf + thermographic eyes: thermo first, low-light kept (retinal mod, p.299)',
    senses(actor('elf', [item('cyberware', 'Eyes, Thermographic')])).modes, ['thermo', 'lowLight', 'normal']);
  t.eq('dwarf with replacement cybereyes loses racial thermo (p.299)',
    senses(actor('dwarf', [item('cyberware', 'Eyes, Cyber Replacement')])).modes, ['normal']);

  const goggles = item('gear', 'Goggles - Low Light + Thermographic', { worn: true });
  t.eq('worn goggles grant both', senses(actor('human', [goggles])).modes, ['thermo', 'lowLight', 'normal']);
  t.eq('goggles carried but not worn grant nothing',
    senses(actor('human', [item('gear', 'Goggles - Thermographic')])).modes, ['normal']);
  t.eq('worn goggles in storage grant nothing',
    senses(actor('human', [item('gear', 'Goggles - Thermographic', { worn: true, stored: true })])).modes, ['normal']);
  t.ok('Shades - Low Light is vision gear', TS.isVisionGear('Shades - Low Light'));
  t.ok('Thermo Vision (Armor) helmet mod is vision gear', TS.isVisionGear('Thermo Vision (Armor)'));
  t.ok('a weapon scope is not token vision', !TS.isVisionGear('Imaging Scope, Thermographic (Weapon)'));
  t.ok('an ultrasound sight on a gun is not token vision', !TS.isVisionGear('Ultrasound Sight (Weapon)'));
  t.ok('an ultrasound detector is not vision (core p.293)', !TS.isVisionGear('Ultrasound Detector'));
  t.ok('binoculars are held, not worn', !TS.isVisionGear('Binoculars - Thermographic'));
  t.ok('Personal Thermostat is not thermographic', !TS.isVisionGear('Personal Thermostat'));
  t.eq('adept Improved Sense: Thermo Vision',
    senses(actor('human', [item('adeptpower', 'Imp. Sense: Thermo Vision')])).modes, ['thermo', 'normal']);
  t.ok('cyber ultrasound eyes give ultrasound', senses(actor('human', [item('cyberware', 'Eyes, Ultrasound')])).ultrasound);
  t.ok('worn ultrasound goggles give ultrasound',
    senses(actor('human', [item('gear', 'Ultrasound Goggles', { worn: true })])).ultrasound);
  t.ok('an elf has no ultrasound', !senses(actor('elf')).ultrasound);
  t.eq('ultrasound is a vision mode too — sonar shows the room', senses(actor('human', [item('cyberware', 'Eyes, Ultrasound')])).modes, ['ultrasound', 'normal']);
  t.eq('thermo and low-light rank above ultrasound', senses(actor('elf', [item('cyberware', 'Eyes, Ultrasound')])).modes, ['lowLight', 'ultrasound', 'normal']);
  t.is('an ultrasound-only token defaults to sonar', TS.visionModeFor(['ultrasound', 'normal'], ''), TS.VISION.ultrasound);
  t.is('sonar walls follow SOUND', TS.polygonSense(TS.VISION.ultrasound, ''), 'ultrasound');
  t.ok('sonar sees the walls around it: a solid wall still bounds it', TS.wallBlocks('ultrasound', { sight: 20, sound: 20, flags: {} }));

  /* ── Astral state and the chosen mode ──────────────────────────────────────────────────── */
  t.is('astralMode astral = projecting', TS.astralState('astral'), 'project');
  t.is('astralMode dual = perceiving', TS.astralState('dual'), 'perceive');
  t.is('physical = none', TS.astralState('physical'), '');
  t.is('dual-natured critter always perceives (p.173)', TS.astralState('', true), 'perceive');
  t.is('projecting beats dual-natured', TS.astralState('astral', true), 'project');

  t.is('best mode by default', TS.visionModeFor(['thermo', 'lowLight', 'normal'], ''), TS.VISION.thermo);
  t.is('a chosen mode the token has is honoured', TS.visionModeFor(['thermo', 'lowLight', 'normal'], '', 'lowLight'), TS.VISION.lowLight);
  t.is('a chosen mode the token lost falls back to best', TS.visionModeFor(['lowLight', 'normal'], '', 'thermo'), TS.VISION.lowLight);
  t.is('astral replaces any mundane mode', TS.visionModeFor(['thermo', 'normal'], 'perceive', 'thermo'), TS.VISION.astral);
  t.is('normal maps to Foundry basic', TS.visionModeFor(['normal'], ''), 'basic');

  /* ── Detection modes ───────────────────────────────────────────────────────────────────── */
  const ids = o => o.map(m => m.id);
  t.eq('troll: thermographic detection', ids(TS.detectionModesFor({ modes: ['thermo', 'normal'] })), [TS.DETECTION.thermo]);
  t.eq('low-light adds NO detection mode — it needs light (p.112)', TS.detectionModesFor({ modes: ['lowLight', 'normal'] }), []);
  const us = TS.detectionModesFor({ modes: ['normal'], ultrasound: true });
  t.is('ultrasound range is the 50 m house default', us[0].range, 50);
  t.is('ULTRASOUND_RANGE is 50', TS.ULTRASOUND_RANGE, 50);
  t.eq('astral adds astral sight', ids(TS.detectionModesFor({ modes: ['normal'], astral: 'perceive' })), [TS.DETECTION.astral]);

  // TODO 357 — a Thermosense Organ (M&M p.75) is a heat sense out to 10 m, never a vision mode.
  const tsense = TS.detectionModesFor({ modes: ['normal'], thermosense: true });
  t.eq('thermosense adds its detection mode at 10 m', tsense, [{ id: TS.DETECTION.thermosense, enabled: true, range: 10 }]);
  t.is('THERMOSENSE_RANGE is 10 (M&M p.75)', TS.THERMOSENSE_RANGE, 10);
  const bio = { system: {}, items: [{ type: 'bioware', name: 'Thermosense Organs', system: {} }] };
  t.is('the bioware is found', TS.mundaneSenses(bio, {}).thermosense, true);
  t.eq('…and changes no vision mode', TS.mundaneSenses(bio, {}).modes, ['normal']);
  const ear = { system: {}, items: [{ type: 'cyberware', name: 'Eyes, Ultrasound', system: {} }, { type: 'gear', name: 'Ultrasound Goggles', system: {}, flags: { [SYS]: { worn: true } } }] };
  const earS = TS.mundaneSenses(ear, {});
  t.eq('cyber ultrasound is Essence-bought, worn goggles are not', [earS.ultrasoundEssence, earS.ultrasoundTech], [true, true]);
  t.eq('goggles alone are tech only', [TS.mundaneSenses({ system: {}, items: [ear.items[1]] }, {}).ultrasoundEssence, TS.mundaneSenses({ system: {}, items: [ear.items[1]] }, {}).ultrasoundTech], [false, true]);
  t.eq('bioware ultrasound is Essence-bought too', TS.mundaneSenses({ system: {}, items: [{ type: 'bioware', name: 'Ultrasound Eyes', system: {} }] }, {}).ultrasoundEssence, true);
  t.is('no organs, no thermosense', TS.mundaneSenses({ system: {}, items: [] }, {}).thermosense, false);
  t.is('thermographic vision is not thermosense', TS.mundaneSenses({ system: {}, items: [{ type: 'cyberware', name: 'Thermographic Vision', system: {} }] }, {}).thermosense, false);

  const upd = TS.detectionUpdate(
    { [TS.DETECTION.ultrasound]: { enabled: true, range: 20 }, [TS.DETECTION.astral]: { enabled: true, range: null }, basicSight: { enabled: true, range: 10 } },
    TS.detectionModesFor({ modes: ['normal'], ultrasound: true }));
  t.eq('the GM-edited ultrasound range survives', upd[TS.DETECTION.ultrasound], { enabled: true, range: 20 });
  t.eq('astral sight no longer applying is disabled, and a stored null range becomes finite (v14 rejects null)', upd[TS.DETECTION.astral], { enabled: false, range: TS.UNLIMITED });
  // TODO 347: once the HUD range field is used, its range reaches the token (the field saved, the token stayed at 50).
  const fielded = TS.detectionUpdate({ [TS.DETECTION.ultrasound]: { enabled: true, range: 50 } },
    TS.detectionModesFor({ modes: ['normal'], ultrasound: true, ultrasoundRange: 30, ultrasoundSet: true }));
  t.eq("the HUD field's ultrasound range replaces the token's", fielded[TS.DETECTION.ultrasound], { enabled: true, range: 30 });
  t.eq("with the field unused, the token's range still wins", TS.detectionUpdate({ [TS.DETECTION.ultrasound]: { enabled: true, range: 20 } },
    TS.detectionModesFor({ modes: ['normal'], ultrasound: true, ultrasoundRange: 50 }))[TS.DETECTION.ultrasound].range, 20);
  t.ok('SR3ESenses passes whether the field was used', /ultrasoundSet: typed != null/.test(readSource('scripts/SR3ESenses.js')));
  const every = Object.values(TS.detectionUpdate({}, TS.detectionModesFor({ modes: ['thermo', 'normal'], ultrasound: true, astral: 'perceive' })));
  t.ok('every detection range written is a finite number (turning Dual Natured off threw, 2026-11-11)', every.length === 3 && every.every(m => Number.isFinite(m.range)));
  t.is('Infinity is not finite: UNLIMITED', TS.finiteRange(Infinity), TS.UNLIMITED);
  t.is('a typed range is kept', TS.finiteRange(20), 20);
  t.ok('core basicSight is never touched', !('basicSight' in upd));

  /* ── Walls ─────────────────────────────────────────────────────────────────────────────── */
  const glass = { sight: 0, sound: 10, flags: { [SYS]: { glass: true } } };
  const plainGlass = { sight: 0, sound: 10, flags: {} };
  const wall = { sight: 20, sound: 20, flags: {} };
  const ward = { sight: 0, sound: 0, flags: { [SYS]: { ward: 5 } } };
  const curtain = { sight: 20, sound: 0, flags: {} };
  t.ok('flagged glass blocks thermographic', TS.wallBlocks('thermo', glass));
  t.ok('unflagged glass does not block thermographic', !TS.wallBlocks('thermo', plainGlass));
  t.ok('flagged glass does not block normal sight', !TS.wallBlocks('sight', glass));
  t.ok('a solid wall blocks thermographic', TS.wallBlocks('thermo', wall));
  t.ok('ultrasound follows SOUND: glass (sound set) blocks it', TS.wallBlocks('ultrasound', plainGlass));
  t.ok('ultrasound follows SOUND: a curtain (sound off) does not', !TS.wallBlocks('ultrasound', curtain));
  t.ok('a projecting form passes an ordinary wall (p.173)', !TS.wallBlocks('project', wall));
  t.ok('a ward stops a projecting form', TS.wallBlocks('project', ward));
  t.ok('a ward with sight off does not stop ordinary sight', !TS.wallBlocks('sight', ward));
  t.is('ward Force read from the flag', TS.wardForce(ward), 5);
  t.is('no ward flag = Force 0', TS.wardForce(wall), 0);
  t.is('a negative ward Force reads 0', TS.wardForce({ flags: { [SYS]: { ward: -3 } } }), 0);

  t.is('projecting in astral vision: the project polygon', TS.polygonSense(TS.VISION.astral, 'astral'), 'project');
  t.is('perceiving in astral vision keeps ordinary walls (p.172)', TS.polygonSense(TS.VISION.astral, 'dual'), 'sight');
  t.is('thermographic vision: the thermo polygon', TS.polygonSense(TS.VISION.thermo, ''), 'thermo');
  t.is('projecting but not in astral vision (GM override): ordinary walls', TS.polygonSense('basic', 'astral'), 'sight');

  /* ── Who is seen, and what an aura shows ──────────────────────────────────────────────── */
  t.ok('a projecting character is astral-only', TS.isAstralOnly({ astralMode: 'astral' }));
  t.ok('a spirit marked sr3e-astral is astral-only', TS.isAstralOnly({ statuses: ['sr3e-astral'] }));
  t.ok('a perceiving character is physical too', !TS.isAstralOnly({ astralMode: 'dual' }));
  t.is('mage: Awakened', TS.auraKind({ type: 'character', magic: 6 }), 'awakened');
  t.is('street sam: mundane', TS.auraKind({ type: 'npc', magic: 0 }), 'mundane');
  t.is('dual-natured critter: Awakened', TS.auraKind({ type: 'npc', dualNatured: true }), 'awakened');
  t.is('a vehicle has no aura', TS.auraKind({ type: 'vehicle' }), 'none');

  /* ── One Dual Natured switch: the 👁 tick and the sheet button (live, 2026-11-11) ───────────── */
  t.ok('the sheet set Dual Natured: the tick shows it', TS.dualTicked('dual', false));
  t.ok('physical, no flag: unticked', !TS.dualTicked('physical', false));
  t.eq('ticking writes the sheet field', TS.dualTickUpdate('physical', true), { 'system.astralMode': 'dual' });
  t.eq('unticking turns the sheet back to Physical', TS.dualTickUpdate('dual', false), { 'system.astralMode': 'physical' });
  t.eq('unticking clears the old flag too', TS.dualTickUpdate('', false, true), { [`flags.${SYS}.dualNatured`]: false });
  t.eq('unticking never pulls a projecting form back', TS.dualTickUpdate('astral', false), {});

  t.is('HUD status on: the sheet goes Dual Natured', TS.astralModeFromStatus('physical', true), 'dual');
  t.is('HUD status off: the sheet goes Physical', TS.astralModeFromStatus('dual', false), 'physical');
  t.is('status already matching: no write (no hook bounce)', TS.astralModeFromStatus('dual', true), null);
  t.is('status never pulls a projecting form back', TS.astralModeFromStatus('astral', false), null);

  /* ── Magical tiles (the maintainer, 2026-11-11) ─────────────────────────────────────────────── */
  const mundane = { isGM: false, astralViewer: false };
  const astralEye = { isGM: false, astralViewer: true };
  const gmEye = { isGM: true, astralViewer: false };
  t.eq('an ordinary tile: shown, no glow', TS.tileAura('', astralEye), { show: true, glow: false });
  t.eq('a magical item: mundanes see it, no glow', TS.tileAura('aura', mundane), { show: true, glow: false });
  t.eq('a magical item: astral sight sees it glow', TS.tileAura('aura', astralEye), { show: true, glow: true });
  t.eq('an astral-only item: hidden from mundanes', TS.tileAura('astral', mundane), { show: false, glow: false });
  t.eq('an astral-only item: astral sight sees it glow', TS.tileAura('astral', astralEye), { show: true, glow: true });
  t.eq('the GM always sees an astral-only item, glowing', TS.tileAura('astral', gmEye), { show: true, glow: true });

  /* ── Who may perceive or project (the maintainer, 2026-11-18) ───────────────────────────────── */
  const AP = { type: 'adeptpower', name: 'Astral Perception' };
  t.is('a mundane: nothing', TS.astralAccess({ magic: 0, magicType: 'Full Magician', typeCap: 'projection' }), '');
  t.is('a full magician projects', TS.astralAccess({ magic: 6, magicType: 'Full Magician', typeCap: 'projection' }), 'projection');
  t.is('an aspected conjurer perceives only', TS.astralAccess({ magic: 5, magicType: 'Conjurer', typeCap: 'perception' }), 'perception');
  t.is('an adept WITHOUT Astral Perception: nothing (SR3 p.169)', TS.astralAccess({ magic: 6, magicType: 'Adept', typeCap: 'perception', items: [] }), '');
  t.is('an adept WITH Astral Perception perceives', TS.astralAccess({ magic: 6, magicType: 'Adept', typeCap: 'perception', items: [AP] }), 'perception');
  t.is('a spell named Astral Perception is not the power', TS.astralAccess({ magic: 6, magicType: 'Adept', items: [{ type: 'spell', name: 'Astral Perception' }] }), '');
  t.is('Awakened, no type set: the sheet has always allowed projection', TS.astralAccess({ magic: 3 }), 'projection');

  /* ── The HUD vision column ─────────────────────────────────────────────────────────────────── */
  const keys = es => es.map(e => e.key);
  t.eq('a mundane player: modes only, no Dual Natured or Astral',
    keys(TS.paletteEntries({ modes: ['thermo', 'normal'], access: '', isGM: false })), ['best', 'thermo', 'normal']);
  t.eq('an adept with Astral Perception: Dual Natured, not Astral',
    keys(TS.paletteEntries({ modes: ['normal'], access: 'perception' })), ['best', 'normal', 'dual']);
  t.eq('a full magician: both', keys(TS.paletteEntries({ modes: ['normal'], access: 'projection' })), ['best', 'normal', 'dual', 'astral']);
  const gmView = TS.paletteEntries({ modes: ['normal'], access: '', isGM: true });
  t.eq('the GM sees the ineligible astral entries too', keys(gmView), ['best', 'normal', 'dual', 'astral']);
  t.ok('…greyed (eligible false)', gmView.filter(e => e.kind === 'astral').every(e => e.eligible === false));
  t.ok('Best is active when nothing is chosen', TS.paletteEntries({ modes: ['normal'] })[0].active);
  t.ok('perceiving lights Dual Natured, not a mundane mode',
    TS.paletteEntries({ modes: ['normal'], chosen: 'normal', astralMode: 'dual', access: 'perception' }).filter(e => e.active).map(e => e.key).join() === 'dual');
  t.eq('clicking Dual Natured perceives', TS.paletteClick({ key: 'dual', kind: 'astral' }, 'physical'), { 'system.astralMode': 'dual' });
  t.eq('clicking it again goes back to Physical', TS.paletteClick({ key: 'dual', kind: 'astral' }, 'dual'), { 'system.astralMode': 'physical' });
  t.eq('picking a mundane mode ends perceiving', TS.paletteClick({ key: 'thermo', kind: 'mode' }, 'dual'), { [`flags.${SYS}.vision`]: 'thermo', 'system.astralMode': 'physical' });
  t.eq('…but never pulls a projecting form back', TS.paletteClick({ key: 'thermo', kind: 'mode' }, 'astral'), { [`flags.${SYS}.vision`]: 'thermo' });
  t.eq('Best clears the choice', TS.paletteClick({ key: 'best', kind: 'mode' }, ''), { [`flags.${SYS}.vision`]: '' });

  /* ── Foundry side (source-level) ──────────────────────────────────────────────────────── */
  const src = readSource('scripts/SR3ESenses.js');
  const main = readFileSync(new URL('../scripts/sr3e.js', import.meta.url), 'utf8');
  const init = main.slice(main.indexOf("Hooks.once('init'"), main.indexOf("Hooks.once('ready'"));
  t.ok('registered inside the init hook', /SR3ESenses\.register\(\)/.test(init));
  for (const id of Object.values(TS.VISION).filter(v => v !== 'basic')) t.ok(`vision mode ${id} registered`, src.includes(`[VISION.${Object.keys(TS.VISION).find(k => TS.VISION[k] === id)}]`));
  t.ok('sonar vision limits sight to the ultrasound range', /sightRangeUpdate\(visionMode,[\s\S]{0,300}?, range\)\)/.test(src));
  t.ok('sonar vision ignores lighting', /\[VISION\.ultrasound\]: new VM\([\s\S]{0,400}illumination: \{ visibility: V\.DISABLED \}/.test(src));
  t.ok('sonar never shows colour and fades with distance (lidar)', /\[VISION\.ultrasound\]: new VM\([\s\S]{0,700}attenuation: 0\.3, contrast: 0\.1, saturation: -1/.test(src) && TS.SENSE_TINT[TS.VISION.ultrasound] === '#d9d9d9');
  t.ok('detection modes registered on CONFIG.Canvas.detectionModes', /Object\.assign\(CONFIG\.Canvas\.detectionModes/.test(src));
  t.ok('ultrasound tests the SOUND polygon (type is only a label)', /_testCollision\(visionSource, test, \{ type: 'sound'/.test(src));
  t.ok('low-light remaps DIM to BRIGHT and requires light', /levels: \{ \[L\.DIM\]: L\.BRIGHT \}[\s\S]{0,80}V\.REQUIRED/.test(src));
  t.ok('the sight polygon backend is subclassed', /CONFIG\.Canvas\.polygonBackends\.sight = SR3ESightPolygon/.test(src));
  t.ok('core lightPerception and basicSight are guarded', /\['lightPerception', P\.DetectionModeLightPerception\], \['basicSight', P\.DetectionModeDarkvision\]/.test(src));
  t.ok('the HUD vision column is a core palette (togglePalette, data-palette)', /dataset\.action = 'togglePalette'/.test(src) && /pal\.dataset\.palette = 'sr3eVision'/.test(src) && /btn\.dataset\.palette = 'sr3eVision'/.test(src));
  const hudSrc = readFileSync(new URL('../scripts/SR3EStatusEffects.js', import.meta.url), 'utf8');
  t.ok('the GM hide toggle wears a mask, set outright in _onRender (idempotent)', /async _onRender\(context, options\)[\s\S]{0,200}data-action="visibility"\] > i'[\s\S]{0,80}icon\.className = 'fa-solid fa-mask'/.test(hudSrc));
  t.ok('the dialog is gone — the column replaces it', !/static async openDialog/.test(src));
  t.ok('the column reads astral access from the actor', /access: SR3ESenses\.access\(actor\)/.test(src));
  t.ok('the core Dual-Natured status is hidden from the HUD list (hud: false)', /id: 'sr3e-dual'[^\n]*hud: false/.test(main));
  const sheet = readFileSync(new URL('../scripts/sheets/SR3EActorSheet.js', import.meta.url), 'utf8');
  t.ok('the sheet gates its Dual Natured button by the same rule', /astralCap\s*=\s*game\.sr3e\.TokenSenses\.astralAccess\(/.test(sheet));
  t.ok('the HUD status writes the sheet field', /Hooks\.on\('createActiveEffect', statusHook\(true\)\)/.test(src) && /Hooks\.on\('deleteActiveEffect', statusHook\(false\)\)/.test(src));
  t.ok('tiles get an Aura select and refresh on sight changes', /renderTileConfig/.test(src) && /Hooks\.on\('refreshTile'/.test(src) && /name="flags\.\$\{SYS\}\.aura"/.test(src));
  t.ok('no global renderDialogV2 wiring', !/renderDialogV2/.test(src));
  t.ok('dialogs wait, never render(true)', !/\.render\(true\)/.test(src));
  const lang = JSON.parse(readFileSync(new URL('../lang/en.json', import.meta.url), 'utf8'));
  for (const k of new Set(src.match(/SR3E\.Senses\.\w+/g))) t.ok(`lang has ${k}`, k in lang);
  /* ── Dual nature greys the map, never blacks it (played 2026-11-22) ─────────── */
  const F = `flags.${TS.FLAG_SCOPE}.mundaneSight`;
  const fresh = { range: 0, enabled: false };   // a new token: range 0, sight off
  const into = TS.sightRangeUpdate(TS.VISION.astral, fresh, null);
  t.eq('astral sight on a range-0 token sees the whole map (null = unlimited) and is switched on', [into['sight.range'], into['sight.enabled']], [null, true]);
  t.eq('…and keeps its own sight to put back', into[F], { range: 0, enabled: false, color: null });
  t.is('already astral: the kept sight is not overwritten', F in TS.sightRangeUpdate(TS.VISION.astral, { range: null, enabled: true }, { range: 0, enabled: false }), false);
  t.eq('leaving astral restores the range and on/off, and clears the keep', TS.sightRangeUpdate('basic', { range: null, enabled: true }, { range: 30, enabled: true }), { 'sight.range': 30, 'sight.enabled': true, 'sight.color': null, [F]: null });
  t.eq('sonar reaches its range', TS.sightRangeUpdate(TS.VISION.ultrasound, { range: 10, enabled: true }, null, 50)['sight.range'], 50);
  /* ── TODO 325: thermo no longer blacks the map; each sense takes a pale wash and gives it back ── */
  const th = TS.sightRangeUpdate(TS.VISION.thermo, { range: 0, enabled: false, color: '#123456' }, null);
  t.eq('thermo sees unlimited (heat needs no light)', th['sight.range'], null);
  t.eq('thermo takes its pale warm tint', th['sight.color'], TS.SENSE_TINT[TS.VISION.thermo]);
  t.eq('thermo keeps the token own colour', th[F]?.color, '#123456');
  t.eq('leaving thermo restores the colour', TS.sightRangeUpdate('basic', {}, { range: 0, enabled: false, color: '#123456' })['sight.color'], '#123456');
  t.ok('every light-blind sense has a pale tint (each channel ≥ 0x90)', [TS.VISION.thermo, TS.VISION.ultrasound, TS.VISION.astral]
    .every(m => /^#[0-9a-f]{6}$/i.test(TS.SENSE_TINT[m] ?? '') && TS.SENSE_TINT[m].slice(1).match(/../g).every(h => parseInt(h, 16) >= 0x90)));
  t.ok('ultrasound and astral tints are grey-ish, not coloured', [TS.VISION.ultrasound, TS.VISION.astral].every(m => {
    const c = TS.SENSE_TINT[m].slice(1).match(/../g).map(h => parseInt(h, 16)); return Math.max(...c) - Math.min(...c) <= 0x20; }));
  t.ok('no SR3 sense hides the map background (TODO 325)', !/background:s*{s*visibility:s*V.DISABLED/.test(src));
  t.ok('the plan passes the token sight colour', /color: tokenDoc\?\._source\?\.sight\?\.color/.test(src));
  t.eq('a mundane mode with nothing kept changes nothing', TS.sightRangeUpdate('basic', { range: 10, enabled: true }, null), {});
  t.ok('SR3ESenses.plan applies it', /sightRangeUpdate\(visionMode,/.test(src));
  /* ── TODO 325: the effect lives on the bodies, not on a brighter map ── */
  const V = TS.VISION;
  t.is('thermo: a character glows with heat', TS.senseGlow(V.thermo, { type: 'character' }), 'heat');
  t.is('thermo: an NPC glows with heat', TS.senseGlow(V.thermo, { type: 'npc' }), 'heat');
  t.is('thermo: a vehicle or drone does not', TS.senseGlow(V.thermo, { type: 'vehicle' }), null);
  t.is('thermo: a projecting mage (astral-only) does not', TS.senseGlow(V.thermo, { type: 'character', astralMode: 'astral' }), null);
  t.is('the viewer never glows', TS.senseGlow(V.thermo, { type: 'character', isViewer: true }), null);
  t.is('astral: an Awakened aura', TS.senseGlow(V.astral, { type: 'character', magic: 4 }), 'awakened');
  t.is('astral: a mundane aura', TS.senseGlow(V.astral, { type: 'npc' }), 'mundane');
  t.is('astral: a drone has no aura', TS.senseGlow(V.astral, { type: 'vehicle' }), null);
  t.is('ultrasound: a drone inside the range echoes', TS.senseGlow(V.ultrasound, { type: 'vehicle', distance: 30 }, 50), 'echo');
  t.is('ultrasound: nothing past the range', TS.senseGlow(V.ultrasound, { type: 'npc', distance: 51 }, 50), null);
  t.is('normal sight: no glow', TS.senseGlow('basic', { type: 'npc' }), null);
  t.ok('every glow kind has a colour', ['heat', 'awakened', 'mundane', 'echo'].every(k => TS.GLOW_COLORS[k]?.length === 4));
  t.ok('tokens get their glow on refresh, sight and control', /Hooks\.on\('refreshToken', token => SR3ESenses\._tokenGlow\(token\)\)/.test(src)
    && /sightRefresh[^\n]*_tokenGlow/.test(src) && /controlToken[^\n]*_tokenGlow/.test(src));
  t.ok('the active GM re-applies senses on scene load (stale sight from an older build)',
    /Hooks\.on\('canvasReady'[\s\S]{0,200}activeGM\?\.isSelf[\s\S]{0,300}SR3ESenses\.apply\(a\)/.test(src));
  t.ok('thermo keeps the scene lighting (no brightened map)', !/\[VISION\.thermo\]: new VM\(\{[\s\S]{0,300}lighting:/.test(src));
  t.ok('thermo, ultrasound and astral add no colour over the map — the tint only multiplies (washed out in light, 2026-12-01)',
    /class NoAddedColour extends S\.ColorationVisionShader \{ get isRequired\(\) \{ return false; \} \}/.test(src) && (src.match(/coloration: \{ shader: NoAddedColour \}/g) ?? []).length === 3);
  t.ok('…and none by zeroing a colour uniform, which blacks the map: core shares that array with the tint (found live 2026-12-28)',
    !/uniforms: *\{ *colorEffect|uniforms: *NO_ADDED/.test(src.replace(/^\s*\/\/.*$/gm, '')));
  t.ok('the glow replaces core detection ring, which painted every aura gold over ours (found live 2026-12-28)',
    /token\.detectionFilter = SR3ESenses\._glows\[kind\] \?\?=/.test(src) && !/mesh\.filters = /.test(src.slice(src.indexOf('static _tokenGlow('), src.indexOf('static viewerIsAstral('))));
  t.ok('only the rim is drawn, so a portrait stays grey under sonar (M&M p.18)', /GLOW_COLORS\[kind\], distance: 32, alpha: 1, knockout: true/.test(src));
  t.ok('sense glows reach their full colour and never clip past it, at any zoom (2026-12-28)',
    /GLOW_STRENGTH = \{ outer: 3, inner: 1\.5, ebb: 0\.(?:[5-9]\d*) \}/.test(src)
    && /outerStrength = GLOW_STRENGTH\.outer \* pulse;/.test(src) && /canvas\.photosensitiveMode \? 1 :/.test(src));
  t.ok('no SR3 sense brightens the map (brightness 0)', !/defaults: \{[^}]*brightness: (0\.[1-9]|1)/.test(src));

  // The light on a target (SR3 p.112's rows are offered from it): bright, dim, neither.
  const lamp = { bright: 200, dim: 600 };
  t.eq('bright to its edge, dim to its edge, then dark', [0, 200, 201, 600, 601].map(d => TS.lightBand(d, lamp)), [2, 2, 1, 1, 0]);
  t.eq('a lamp with no bright ring is dim even at its own centre', [0, 300, 601].map(d => TS.lightBand(d, { bright: 0, dim: 600 })), [1, 1, 0]);
  t.is('no light at all is dark', TS.lightBand(0, {}), 0);
  t.ok('the map is read through it', /TokenSenses\.lightBand\(Math\.hypot/.test(src));
}

/**
 * Wu Fa, the "Full" magic-type migration, and the chase window's Simsense Vertigo · TODO 303 follow-ups, ruled 2026-12-21.
 *  - `WuFa` (scripts/data/wu-fa.mjs): the wuxing stems and what each owns (MitS p.19). Warn, never refuse.
 *  - `MagicTypeFix` (scripts/data/magic-type-fix.mjs): 0.10.0 — the old importer's "Full" becomes "Full Magician".
 *  - The chase window's Initiative roll adds Simsense Vertigo like the sheet's roll (SRComp p.25, TODO 436 / 358).
 * ⚠ Calls go through `WuFa.x(…)` / `MagicTypeFix.x(…)`, never a destructured copy, so the mutants can bite.
 */
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { readSource } from './helpers/source.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { WuFa } = await import('../scripts/data/wu-fa.mjs');
const { MagicTypeFix } = await import('../scripts/data/magic-type-fix.mjs');
const { EdgesFlaws } = await import('../scripts/data/edges-flaws.mjs');
const { SpellPoints } = await import('../scripts/data/spell-learning.mjs');
const { FreeSpiritKarma } = await import('../scripts/data/spirit-karma.mjs');
const { SR3EMigrations } = await import('../scripts/SR3EMigrations.js');

export const name = 'wu-fa';
const read = rel => readSource(rel);
const wu = (stem, extra = {}) => ({ magicType: 'Wu Fa', magicStem: stem, ...extra });

export async function run(t) {
  /* ── The stems (MitS p.19) ───────────────────────────────────────────────────────────────── */
  t.eq('five stems, in the book\'s order', WuFa.STEM_NAMES, ['Wood', 'Fire', 'Earth', 'Metal', 'Water']);
  t.eq('each stem owns its spell category: wood detection, fire combat, earth health, metal manipulation, water illusion',
    WuFa.STEM_NAMES.map(s => WuFa.STEMS[s].category), ['Detection', 'Combat', 'Health', 'Manipulation', 'Illusion']);
  t.ok('wood conjures spirits of wood, metal sylphs (the two the book names)', /wood/.test(WuFa.STEMS.Wood.spirit) && /sylph/.test(WuFa.STEMS.Metal.spirit));
  t.eq('stemName takes any casing and refuses a made-up stem', [WuFa.stemName('metal'), WuFa.stemName(' WATER '), WuFa.stemName('air'), WuFa.stemName(null)], ['Metal', 'Water', '', '']);
  t.eq('only the Wu Fa type has a stem', [WuFa.stemOf(wu('metal')), WuFa.stemOf({ magicType: 'Elementalist', magicStem: 'Metal' }), WuFa.stemOf(null)], ['Metal', '', '']);

  /* ── Spells and spirits: said, never refused ─────────────────────────────────────────────── */
  t.eq('a wood wu fa casting a detection spell: nothing to say', WuFa.spellWarning(wu('Wood'), 'Detection'), '');
  t.eq('…the category is matched without regard to case', WuFa.spellWarning(wu('Fire'), 'combat'), '');
  t.ok('a wood wu fa casting a combat spell is warned, naming the stem, detection and the page', (w => /Wood/.test(w) && /detection/.test(w) && /MitS p\.19/.test(w))(WuFa.spellWarning(wu('Wood'), 'Combat')));
  t.eq('a metal wu fa: manipulation fine, illusion warned', [WuFa.spellWarning(wu('Metal'), 'Manipulation'), WuFa.spellWarning(wu('Metal'), 'Illusion') !== ''], ['', true]);
  t.ok('a Wu Fa with no stem is told to set one, for spells and spirits', /Stem/.test(WuFa.spellWarning(wu(''), 'Combat')) && /Stem/.test(WuFa.spiritWarning(wu(''), 'nature')));
  t.eq('anyone else casts what they like', [WuFa.spellWarning({ magicType: 'Full Magician' }, 'Combat'), WuFa.spellWarning({ magicType: 'Elementalist', magicElement: 'Fire' }, 'Illusion'), WuFa.spellWarning(null, 'Combat')], ['', '', '']);
  t.ok('a spell with no category is warned too', WuFa.spellWarning(wu('Earth'), '') !== '');
  t.ok('a wu fa summoning a nature spirit or an elemental is warned (MitS p.19: no elementals)', WuFa.spiritWarning(wu('Earth'), 'nature') !== '' && WuFa.spiritWarning(wu('Earth'), 'elemental') !== '');
  t.ok('…naming its stem\'s spirit', /gnomes/.test(WuFa.spiritWarning(wu('Earth'), 'nature')));
  t.eq('its own stem\'s spirit of the element raises no warning', WuFa.spiritWarning(wu('Earth'), 'element', 'gnome'), '');
  t.eq('anyone else summons what they like', WuFa.spiritWarning({ magicType: 'Shamanist' }, 'nature'), '');

  /* ── The type is registered like the other aspected types ───────────────────────────────── */
  const entry = SR3E.magicTypes.find(x => x.name === 'Wu Fa');
  t.ok('SR3E.magicTypes lists Wu Fa, perceiving but not projecting, of either tradition', entry?.astral === 'perception' && entry.traditions.includes('Hermetic') && entry.traditions.includes('Shamanic'));
  t.eq('an aspected magician\'s spell points (35)', [SpellPoints.allowance('Wu Fa'), SpellPoints.allowance('Full Magician')], [35, 25]);
  t.eq('a Wu Fa donates Good Karma at the aspected 2:1', FreeSpiritKarma.donorKind('Wu Fa'), 'aspected');

  const model = read('scripts/data/ActorDataModels.js');
  t.ok('both actor models declare magicStem and magicTraditionName', (model.match(/magicStem:\s+new StringField/g) ?? []).length === 2 && (model.match(/magicTraditionName:\s+new StringField/g) ?? []).length === 2);
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the Magic tab has a Stem select shown for a Wu Fa and a Tradition name field', /name="system\.magicStem"/.test(sheet) && /sr-magic-stem-wrap/.test(sheet) && /magicType === 'Wu Fa'/.test(sheet) && /name="system\.magicTraditionName"/.test(sheet));
  t.ok('the live type picker shows and hides the stem', /typeSel\?\.value === 'Wu Fa'/.test(sheet));
  t.ok('the Magic notes card describes a Wu Fa\'s stem', /Wu Fa' && WuFa\.stemName\(stem\)/.test(sheet));
  t.ok('a spell cast warns for a Wu Fa', /WuFa\.spellWarning\(actor\.system, this\.system\.category\)/.test(read('scripts/documents/SR3EItem.js')) && /ui\.notifications\.warn\(`\$\{actor\.name\}: \$\{wuFaSaid\}`\)/.test(read('scripts/documents/SR3EItem.js')));
  const summ = read('scripts/documents/SR3ESpiritSummoning.js');
  t.ok('the summoning dialog warns for a Wu Fa and still lets the GM go ahead', /WuFa\.spiritWarning\(conjurer\.system, def\?\.category, typeSel\.value\)/.test(summ) && /id="sr3e-wufa-warn"/.test(summ));
  t.ok('the importer reads the stem and the tradition name', /actorData\.system\.magicStem\s+= _magic\.magicStem/.test(read('scripts/macros/import-sr3-character.js')) && /actorData\.system\.magicTraditionName = _magic\.magicTraditionName/.test(read('scripts/macros/import-sr3-character.js')));

  /* ── 0.10.0: Magic Type "Full" → "Full Magician" ────────────────────────────────────────── */
  const pc = (magicType, type = 'character') => ({ type, name: 'X', system: { magicType } });
  t.eq('the old importer\'s "Full" becomes "Full Magician"', MagicTypeFix.fixActor(pc('Full')), { 'system.magicType': 'Full Magician' });
  t.eq('…for an NPC too', MagicTypeFix.fixActor(pc('Full', 'npc')), { 'system.magicType': 'Full Magician' });
  t.eq('…whatever the case or spacing', MagicTypeFix.fixActor(pc(' full ')), { 'system.magicType': 'Full Magician' });
  t.eq('a real type is left alone (Full Magician, Adept, Elementalist, a blank)', ['Full Magician', 'Adept', 'Elementalist', ''].map(x => MagicTypeFix.fixActor(pc(x))), [null, null, null, null]);
  t.eq('a vehicle or IC is left alone', [MagicTypeFix.fixActor(pc('Full', 'vehicle')), MagicTypeFix.fixActor(pc('Full', 'ic'))], [null, null]);
  t.eq('a "Fully Awakened" free-text type is not the old value', MagicTypeFix.fixActor(pc('Fullmetal')), null);
  t.eq('idempotent: the delta applied, a second run finds nothing', (() => { const a = pc('Full'); a.system.magicType = (MagicTypeFix.fixActor(a) ?? {})['system.magicType'] ?? a.system.magicType; return MagicTypeFix.fixActor(a); })(), null);
  t.eq('no actor, no delta', MagicTypeFix.fixActor(null), null);
  const mig = SR3EMigrations._migrations.find(m => /"Full" becomes "Full Magician"/.test(m.label));
  t.ok('the migration is in the existing 0.10.0 entry list (no new version)', mig?.version === '0.10.0');
  const delta = mig?.fixActor?.(pc('Full'));
  t.eq('…and it runs the rule on world actors and unlinked tokens through fixActor', delta, { 'system.magicType': 'Full Magician' });
  t.ok('…its source line runs MagicTypeFix.fixActor (so a world migration actually fires)', /fixActor: actor => MagicTypeFix\.fixActor\(actor\),/.test(read('scripts/SR3EMigrations.js')));

  /* ── The chase window's Initiative carries Simsense Vertigo (SRComp p.25) ────────────────── */
  const vert = { type: 'edgeflaw', name: 'Simsense Vertigo', system: { key: 'simsense-vertigo', points: -2, active: true } };
  t.eq('the shared helper reads an actor\'s items: Active Vertigo is -1 with its note', EdgesFlaws.initiativeModOf([vert]), { value: -1, note: 'Simsense Vertigo -1 (SRComp p.25)' });
  t.eq('…inactive, or no items, nothing', [EdgesFlaws.initiativeModOf([{ ...vert, system: { ...vert.system, active: false } }]).value, EdgesFlaws.initiativeModOf([]).value, EdgesFlaws.initiativeModOf(undefined).value], [0, 0, 0]);
  const chase = read('scripts/SR3EVehicleChase.js');
  const ri = chase.slice(chase.indexOf('async _rollInitiative(pid)'), chase.indexOf('async _rollAllDriverPoints'));
  t.ok('the chase Initiative roll asks the shared helper for each crew member', /EdgesFlaws\.initiativeModOf\(actor\.items\)/.test(ri));
  t.ok('…adds it to the total, with the driver\'s damage penalty still taken off', /base \+ vertigo\.value \+ rolls\.reduce\(\(s, r\) => s \+ r, 0\) - dmgPenalty/.test(ri));
  t.ok('…and shows it in the breakdown beside the role', /\$\{vcrNote\}\$\{vertNote\}<\/span>/.test(ri) && /\$\{vertigo\.note\}/.test(ri));
  t.ok('the chase window imports the rule it uses', /import \{ EdgesFlaws \} from '\.\/data\/edges-flaws\.mjs'/.test(chase));
  const act = read('scripts/documents/SR3EActor.js');
  t.ok('the vehicle roll uses the same helper at both sites (jumped in and remote control)', (act.match(/EdgesFlaws\.initiativeModOf\(rigger\.items\)/g) ?? []).length === 2);
}

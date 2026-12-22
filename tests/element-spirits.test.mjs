/**
 * Spirits of the elements · Magic in the Shadows pp.105-106, ruled 2026-12-21. Stat lines at two Forces, domains, who may
 * summon and control them, the Wu Fa warning, and the Summon Spirit dialog run against a stub document.
 * ⚠ Calls go through `ElementSpirits.x(…)` / `SpiritDomains.x(…)`, never a destructured copy, so the mutants can bite.
 */
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { readSource } from './helpers/source.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { ElementSpirits } = await import('../scripts/data/element-spirits.mjs');
const { WuFa } = await import('../scripts/data/wu-fa.mjs');
const { SpiritDomains } = await import('../scripts/data/spirit-domains.mjs');
const { SpiritControl } = await import('../scripts/data/spirit-control.mjs');
const { GreatForm } = await import('../scripts/data/metamagic.mjs');
const { spiritIcon, ICON_DIR } = await import('../scripts/data/item-icons.mjs');
const { SPIRIT_TYPES, SR3ESpiritSummoning } = await import('../scripts/documents/SR3ESpiritSummoning.js');

export const name = 'element-spirits';

const F = 6;
// key: [B, Q, S, Reaction, physical initiative base, movement multiplier, attack, powers, weakness, stem, domain]
const BOOK = {
  manitou:    [9, 6, 7, 6, 16, 2, '(STR)S', ['Accident', 'Concealment', 'Confusion', 'Engulf ((Force)S Stun: roots and vines)', 'Fear', 'Guard', 'Magical Guard', 'Materialization'], '', 'Wood', 'Wood'],
  salamander: [7, 8, 4, 7, 16, 3, '(STR)M', ['Engulf', 'Flame Aura', 'Immunity (Fire)', 'Innate Spell (Flamethrower)', 'Guard', 'Magical Guard', 'Materialization', 'Psychokinesis'], 'Vulnerability (Water)', 'Fire', 'Flames'],
  gnome:      [10, 4, 10, 4, 14, 2, '(STR)S, +1 Reach', ['Concealment', 'Engulf', 'Fear', 'Guard', 'Magical Guard', 'Materialization'], 'Vulnerability (Air)', 'Earth', 'Ground'],
  sylph:      [4, 9, 3, 8, 18, 4, '(STR)M Stun', ['Concealment', 'Confusion', 'Engulf', 'Guard', 'Magical Guard', 'Materialization', 'Movement', 'Psychokinesis'], 'Vulnerability (Earth)', 'Metal', 'Winds'],
  undine:     [8, 6, 6, 5, 15, 2, '(STR)S Stun', ['Accident', 'Concealment', 'Engulf', 'Guard', 'Magical Guard', 'Materialization', 'Movement', 'Search'], 'Vulnerability (Fire)', 'Water', 'Waves'],
};

const wu = (stem, extra = {}) => ({ magicType: 'Wu Fa', magicStem: stem, ...extra });
const mage = { magicType: 'Full Magician', magicTradition: 'Hermetic' };

/** Run the real Summon Spirit dialog against stub elements; `pick(el)` chooses values, then the refresh is read back. */
async function dialog(sys, typeKey, { defaultType = 'earth_elemental' } = {}) {
  const els = new Map();
  const el = sel => {
    if (!els.has(sel)) els.set(sel, { value: '', style: {}, textContent: '', innerHTML: '', listeners: {},
      addEventListener(ev, fn) { this.listeners[ev] = fn; }, querySelector: () => ({ disabled: false }) });
    return els.get(sel);
  };
  let content = '', error = null;
  const game = installGame({ sr3e: { SR3E,
    isLiveActor: () => true,
    SR3EFoci: { powerMagic: () => 0 },
    SR3EActor: { skillMagic: () => 6 },
    SR3EConjuring: { boundCount: () => 0 },
  }, actors: [] });
  game.user = { isGM: true };
  const saved = foundry.applications.api.DialogV2.wait;
  foundry.applications.api.DialogV2.wait = async (opts) => {
    content = opts.content;
    // The select starts on the option the markup marks selected, as a browser would.
    el('#sr3e-spirit-type').value = typeKey ?? /value="([a-z_]+)" selected/.exec(opts.content)?.[1];
    el('#sr3e-spirit-force').value = '4';
    try { opts.render({}, { element: { querySelector: el } }); } catch (e) { error = e; }
  };
  try {
    await SR3ESpiritSummoning.openSummonDialog({ name: 'X', id: 'x', items: [], system: { attributes: {}, ...sys } }, defaultType);
  } finally { foundry.applications.api.DialogV2.wait = saved; }
  return { content, error, el, selected: el('#sr3e-spirit-type').value };
}

export async function run(t) {
  /* ── The stat lines, MitS pp.105-106 ─────────────────────────────────────────── */
  t.eq('five types, one per stem', Object.keys(ElementSpirits.TYPES).sort(), Object.keys(BOOK).sort());
  for (const [key, [b, q, s, r, phys, move, attack, powers, weakness, stem, domain]] of Object.entries(BOOK)) {
    const st = ElementSpirits.stats(key, F);
    t.eq(`${key} at Force ${F}: B Q S R`, [st.body, st.quickness, st.strength, st.reaction], [b, q, s, r]);
    t.eq(`${key}: C, I, W, Magic and Essence equal Force`, [st.charisma, st.intelligence, st.willpower, st.magic, st.essence], [F, F, F, F, F]);
    t.eq(`${key}: initiative astral F+20, physical as printed; movement multiplier`, [st.initiative, st.initiativePhysical, st.moveMultiplier], [26, phys, move]);
    t.eq(`${key} at Force 3 follows the same line`, ElementSpirits.stats(key, 3).body, b - 3);
    const def = SPIRIT_TYPES[key];
    t.eq(`${key}: listed as a spirit of the element with its attack, stem and domain`, [def.category, def.attack, def.stem, def.domain], ['element', attack, stem, domain]);
    t.eq(`${key}: powers and weakness as printed`, def.powers, [...powers, ...(weakness ? [`Weakness: ${weakness}`] : [])]);
    t.eq(`${key}: stats come from the module`, def.stats(F).reaction, r);
    t.eq(`${key}: typeFor(stem) and the Wu Fa stem agree`, [ElementSpirits.typeFor(stem), WuFa.STEMS[stem].type], [key, key]);
    t.is(`${key}: its own icon until a portrait is drawn`, spiritIcon(def.category, key), `${ICON_DIR}/spirit-element.svg`);
  }
  t.is('the domain radius is Force x 10 m', ElementSpirits.radius(5), 50);
  t.ok('a nature spirit and an elemental are not spirits of the elements', !ElementSpirits.is('forest_spirit') && !ElementSpirits.is('fire_elemental') && ElementSpirits.is('sylph'));

  /* ── The Wu Fa warning (MitS p.19) ───────────────────────────────────────────── */
  for (const stem of WuFa.STEM_NAMES) {
    const own = WuFa.STEMS[stem].type;
    t.is(`a ${stem} wu fa summoning a ${own} is not warned`, WuFa.spiritWarning(wu(stem), 'element', own), '');
    const others = Object.keys(BOOK).filter(k => k !== own);
    t.ok(`…but every other spirit of the elements is`, others.every(k => WuFa.spiritWarning(wu(stem), 'element', k) !== ''));
  }
  t.ok('an elemental, a nature spirit and a blood spirit still warn', ['elemental', 'nature', 'blood'].every(c => WuFa.spiritWarning(wu('Fire'), c, 'fire_elemental') !== ''));
  t.ok('the type key alone is not enough: the category must be a spirit of the elements', WuFa.spiritWarning(wu('Fire'), 'nature', 'salamander') !== '');

  /* ── Who may summon and control (MitS pp.16, 19, 105) ────────────────────────── */
  const can = sys => ElementSpirits.canConjure(sys);
  t.ok('a wujen, a wu fa, a bard and a shaman may', can({ magicType: 'Full Magician', magicTraditionName: 'Wujen' }) && can(wu('Fire'))
    && can({ magicType: 'Full Magician', magicTradition: 'Hermetic', magicTraditionName: 'Path of the Bard' }) && can({ magicType: 'Conjurer', magicTradition: 'Shamanic' }));
  t.ok('a mage, a shamanist and a houngan may not', !can(mage) && !can({ magicType: 'Shamanist', magicTradition: 'Shamanic' })
    && !can({ magicType: 'Full Magician', magicTradition: 'Shamanic', magicTraditionName: 'Voodoo' }) && !can(null));
  t.is('a wujen is told nothing', ElementSpirits.summonerWarning({ magicType: 'Full Magician', magicTraditionName: 'Wujen' }), '');
  t.ok('a mage is told who summons them', /Wuxing/.test(ElementSpirits.summonerWarning(mage)));
  t.ok('a shaman is told it is one learned type, at the cost of spirits of man', /spirits of man/.test(ElementSpirits.summonerWarning({ magicType: 'Full Magician', magicTradition: 'Shamanic' })));

  const ctl = (sys, key = 'gnome') => SpiritControl.mayControl('element', sys?.magicTradition, sys, key);
  t.ok('a wujen may try to control one', ctl({ magicType: 'Full Magician', magicTraditionName: 'Wujen' }).ok);
  t.ok('a mage may not', !ctl(mage).ok && /p\.105/.test(ctl(mage).why));
  t.ok('a wu fa only their stem\'s', ctl(wu('Earth')).ok && !ctl(wu('Fire')).ok);
  t.is('a contest nobody wins: it vanishes, like a nature spirit', SpiritControl.resolve({}, 'element').fate, 'vanishes');

  /* ── Domains (MitS p.105) ────────────────────────────────────────────────────── */
  t.eq('each has its own domain', Object.keys(BOOK).map(k => SpiritDomains.domainOf(k)), ['Wood', 'Flames', 'Ground', 'Winds', 'Waves']);
  t.ok('the Magic tab\'s domain list offers them', SpiritDomains.list().some(d => d.typeKey === 'sylph' && d.hint));
  t.ok('they vanish at sunrise and sunset like nature spirits', SpiritDomains.vanishesAtSunrise('element'));
  const warn = (typeKey, o = {}) => SpiritDomains.summonWarnings({ category: ElementSpirits.is(typeKey) ? 'element' : 'nature', typeKey, ...o });
  t.eq('line of sight is enough: no "you are in another domain" warning', warn('gnome', { currentDomain: 'Home' }), []);
  t.ok('one per domain', /one per domain/.test(warn('gnome', { held: [{ typeKey: 'gnome', services: 1 }] }).join()));
  t.eq('a spent one does not count', warn('gnome', { held: [{ typeKey: 'gnome', services: 0 }] }), []);
  t.ok('summoning another spirit leaves its domain (another of the elements)', /Ground domain of your Gnome/.test(warn('sylph', { held: [{ typeKey: 'gnome', services: 2 }] }).join()));
  t.ok('…or a spirit of man', /Gnome/.test(warn('city_spirit', { held: [{ typeKey: 'gnome', services: 2 }] }).join()));
  t.ok('summoning one leaves a nature spirit\'s domain', /City Spirit/.test(warn('gnome', { held: [{ typeKey: 'city_spirit', services: 2 }] }).join()));
  t.eq('moving to another domain strands it', SpiritDomains.stranded([{ typeKey: 'gnome', services: 1 }], 'Ground', 'Home').length, 1);

  /* ── Great form (MitS p.107) ─────────────────────────────────────────────────── */
  const perks = GreatForm.perks({ category: 'element', force: 5 }).join(' | ');
  t.ok('a great spirit of the elements crosses domains, counts as one, has storm and cleansing', /domain/.test(perks) && /Charisma/.test(perks) && /storm/.test(perks) && /cleansing/.test(perks));

  /* ── The Summon Spirit dialog ────────────────────────────────────────────────── */
  const own = await dialog(wu('Metal'), undefined);
  t.is('the dialog renders without throwing', own.error, null);
  t.ok('it offers the five as their own group', /<optgroup label="── Spirits of the Elements ──">/.test(own.content) && Object.keys(BOOK).every(k => own.content.includes(`value="${k}"`)));
  t.is('a Wu Fa is offered their stem\'s spirit first', own.selected, 'sylph');
  t.is('…with no Wu Fa warning', own.el('#sr3e-wufa-warn').textContent, '');
  t.is('…and no summoner warning', own.el('#sr3e-element-warn').textContent, '');
  t.ok('the drain preview is worked (the refresh ran to its end)', /Drain: /.test(own.el('#sr3e-drain-preview').textContent));
  t.ok('the domain is stated', /wind currents/.test(own.el('#sr3e-element-note').textContent));
  t.ok('another stem\'s spirit warns', /sylphs/.test((await dialog(wu('Metal'), 'gnome')).el('#sr3e-wufa-warn').textContent));
  t.ok('an elemental warns', (await dialog(wu('Metal'), 'air_elemental')).el('#sr3e-wufa-warn').textContent !== '');
  const byMage = await dialog(mage, 'undine');
  t.ok('a mage is warned and can still go on', /Wuxing/.test(byMage.el('#sr3e-element-warn').textContent) && byMage.error === null);
  t.is('a mage keeps the elemental default', (await dialog(mage, undefined)).selected, 'earth_elemental');

  /* ── A full wujen (p.18): spirits of the elements and spirits of man, nothing else ── */
  const wujen = { magicType: 'Full Magician', magicTradition: '', magicTraditionName: 'Wujen' };
  const said = (sys, key) => ElementSpirits.wujenWarning(sys, SPIRIT_TYPES[key].category, SPIRIT_TYPES[key].spiritClass);
  t.eq('a wujen is warned off elementals and spirits of land, sky and water, not off spirits of man or the elements (p.18)',
    ['fire_elemental', 'forest_spirit', 'storm_spirit', 'lake_spirit', 'city_spirit', 'gnome'].map(k => said(wujen, k) !== ''), [true, true, true, true, false, false]);
  t.eq('…a shaman and a Wu Fa (who has their own line) are not', [said({ magicType: 'Full Magician', magicTradition: 'Shamanic' }, 'forest_spirit'), said(wu('Metal'), 'fire_elemental')], ['', '']);
  t.ok('…and the dialog says it', /wujen/.test((await dialog(wujen, 'fire_elemental')).el('#sr3e-wufa-warn').textContent));

  /* ── Wiring (source checks) ──────────────────────────────────────────────────── */
  const summ = readSource('scripts/documents/SR3ESpiritSummoning.js');
  t.ok('the dialog lists the group', /<optgroup label="── Spirits of the Elements ──">\$\{elementOptions\}/.test(summ));
  t.ok('the Wu Fa check gets the spirit picked', /WuFa\.spiritWarning\(conjurer\.system, def\?\.category, typeSel\.value\)/.test(summ));
  t.ok('the hold-back count does not shadow the spirits held', !/const held\s+= Math\.min/.test(summ));
  t.ok('summoning one is charged as a nature spirit is', /category === 'nature' \|\| spiritDef\.category === 'element'\) game\.sr3e\.SR3EActionLedger/.test(summ));
  t.ok('a created one is called and stood by as a nature spirit (never an elemental)', /spiritDef\.category === 'blood' \? 'blood' : 'nature',/.test(summ));
  t.ok('the control contest reads the category and passes who is trying', /flag\(spirit, 'spiritCategory'\) === 'element' \? 'element'/.test(readSource('scripts/SR3EControl.js'))
    && /mayControl\(type, challenger\.system\?\.magicTradition, challenger\.system,/.test(readSource('scripts/SR3EControl.js')));
  t.ok('a wujen is offered a circle, not a lodge', /ElementSpirits\.wuxing\(conjurer\.system\) \? 'circle'/.test(readSource('scripts/SR3EMagicPlaces.js')));
}

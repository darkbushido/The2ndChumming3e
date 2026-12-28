/**
 * The bracketed Recoil Compensation · SR3 p.276 (rules check 0.7.0, weapons.md #12).
 *
 *   "Numbers in parentheses refer to full recoil compensation that only applies when all integral accessories
 *    are used (folding or detachable stocks, and so forth)."                                    — SR3 p.276
 *
 * Firearms table pp.278-279 prints (1) for the Fichetti 500a, Ceska Black Scorpion, AK-97 SMG/Carbine, HK227-S
 * and Uzi III; 2(3) for the HK227 and Ingram Smartgun; (6) for the Ultimax MMG and RPK HMG. The bracketed
 * figure is the weapon's TOTAL: it replaces the plain one, it does not add to it.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { IntegralRC } from '../scripts/data/integral-rc.mjs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EItem } = await import('../scripts/documents/SR3EItem.js');

export const name = 'integral-rc';
const sortKeys = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const hk227 = { recoilMod: 2, recoilModIntegral: 3 };
  t.is('HK227 2(3), stock not out: 2', IntegralRC.weaponComp(hk227, false), 2);
  t.is('HK227 2(3), stock out: 3 in all — NOT 2 + 3', IntegralRC.weaponComp(hk227, true), 3);
  const uzi = { recoilMod: 0, recoilModIntegral: 1 };
  t.eq('Uzi III (1): 0 carried, 1 with the stock', [IntegralRC.weaponComp(uzi, false), IntegralRC.weaponComp(uzi, true)], [0, 1]);
  const ultimax = { recoilModIntegral: 6 };
  t.eq('Ultimax MMG (6): 0 without the tripod (recoilMod blank), 6 with it', [IntegralRC.weaponComp(ultimax, false), IntegralRC.weaponComp(ultimax, true)], [0, 6]);
  t.is('a weapon with no bracket ignores the tick (SM-3 prints a plain 2)', IntegralRC.weaponComp({ recoilMod: 2, recoilModIntegral: null }, true), 2);
  t.is('…and a copy from before the field', IntegralRC.weaponComp({ recoilMod: 2 }, true), 2);
  t.eq('has(): 0 and 3 yes; null, blank, missing no', [IntegralRC.has({ recoilModIntegral: 0 }), IntegralRC.has({ recoilModIntegral: 3 }), IntegralRC.has({ recoilModIntegral: null }), IntegralRC.has({ recoilModIntegral: '' }), IntegralRC.has({})], [true, true, false, false, false]);
  t.ok('defaults unticked (the safe, lower figure)…', !IntegralRC.defaultInUse(hk227));
  t.ok('…remembers the shooter\'s last answer', IntegralRC.defaultInUse({ ...hk227, integralInUse: true }));
  t.ok('…but never ticks a weapon with no bracket', !IntegralRC.defaultInUse({ recoilMod: 2, integralInUse: true }));

  // The recoil TN uses it: 10 FA rounds from an Ultimax (heavy, x2) — plain 0 comp vs tripod 6: (10-0)x2 = 20 vs (10-6)x2 = 8 (p.115 worked example).
  const tn = comp => SR3EItem.recoilTN({ mode: 'FA', roundsBefore: 0, roundsThisShot: 10, totalComp: comp, isHeavy: true });
  t.eq('MMG, 10 rounds: no tripod +20, tripod (6) +8 (the book\'s worked +8)', [tn(IntegralRC.weaponComp(ultimax, false)), tn(IntegralRC.weaponComp(ultimax, true))], [20, 8]);

  /* ── the pack: exactly the book's bracketed rows ──────────────────────────── */
  const dir = new URL('../packs-src/sr3e-sr3-firearms/', import.meta.url);
  const docs = readdirSync(dir).map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8')).doc);
  const got = Object.fromEntries(docs.filter(d => IntegralRC.has(d.system)).map(d => [d.name, d.system.recoilModIntegral]).sort(([a], [b]) => a.localeCompare(b)));
  t.eq('the SR3 firearms pack carries the bracketed figure on exactly the book\'s nine rows', sortKeys(got), sortKeys({
    'AK-97 SMG/Carbine': 1, 'Ceska Black Scorpion': 1, 'Fichetti Security 500a': 1, 'Heckler & Koch HK227': 3,
    'Heckler & Koch HK227-S': 1, 'Ingram Smartgun Mod. 20t': 3, 'Uzi III': 1, 'Ultimax MMG': 6, 'RPK HMG': 6,
  }));
  const by = n => docs.find(d => d.name === n).system;
  t.eq('…HK227 and Ingram keep their plain 2', [by('Heckler & Koch HK227').recoilMod, by('Ingram Smartgun Mod. 20t').recoilMod], [2, 2]);

  /* ── the wiring, source-level ─────────────────────────────────────────────── */
  // Installed mods add on top of whichever figure is in use (TODO 276); a typed total is stored back WITHOUT them.
  const vent = { name: 'Gas Vent II', system: { modifiers: [{ target: 'rc', value: 2 }] } };
  const hk227v = { ...hk227, installed: [vent] };
  t.eq('HK227 2(3) + an installed Gas Vent II: 4 carried, 5 with the stock', [IntegralRC.totalComp(hk227v, false), IntegralRC.totalComp(hk227v, true)], [4, 5]);
  t.is('…its own figure is unchanged (the base stays the printed one)', IntegralRC.weaponComp(hk227v, false), 2);
  t.is('…the shooter types 5 over the 4: the base becomes 3, not 5', IntegralRC.baseFor(hk227v, 5), 3);
  t.is('…never below 0', IntegralRC.baseFor(hk227v, 1), 0);
  t.is('no mods: totalComp is weaponComp', IntegralRC.totalComp(hk227, true), 3);

  // A pod the GM ticks (TODO 276): its RC goes on the shot's compensation, BEFORE the heavy doubling (p.115).
  const mmg = { mode: 'FA', roundsBefore: 0, roundsThisShot: 10, totalComp: 0, isHeavy: true };
  const mmgTN = SR3EItem.recoilTN(mmg);
  t.is('MMG, 10 rounds, no comp: +20', mmgTN, 20);
  t.is('…a tripod (RC 6) set up saves 12 → +8, the book\'s worked figure', SR3EItem.podSaving({ ...mmg, tn: mmgTN }, 6), 12);
  const sa = { mode: 'SA', roundsBefore: 1, roundsThisShot: 1, totalComp: 0, isHeavy: false };
  const saTN = SR3EItem.recoilTN(sa);
  t.is('…a bipod (RC 2) on a second SA shot saves only the recoil there is', SR3EItem.podSaving({ ...sa, tn: saTN }, 2), saTN);
  t.is('…no recoil this shot: nothing', SR3EItem.podSaving({ mode: 'SS', roundsBefore: 0, roundsThisShot: 1, totalComp: 0, tn: 0 }, 6), 0);
  t.is('…the other gun\'s recoil (p.112) is not this gun\'s to save', SR3EItem.podSaving({ mode: 'BF', roundsBefore: 0, totalComp: 0, tn: 6, other: 3 }, 2), 2);
  t.is('…no fire-mode data (a bow): nothing', SR3EItem.podSaving(null, 6), 0);

  const item = read('scripts/documents/SR3EItem.js');
  t.ok('the fire dialog starts from the plain figure plus mods', /const weaponComp\s+= IntegralRC\.totalComp\(weapon\.system, inUse0\)/.test(item));
  // Mods ruling Q13 (the maintainer, 2026-11-07): "Move bracketed RC to GM's TN window" — no tick in the fire dialog any more.
  t.ok('the fire dialog no longer asks: it counts the plain figure', /const inUse0\s+= false;/.test(item) && !/id="sr-integral"/.test(item));
  t.ok('…a typed figure is saved against the plain RC', /'system\.recoilMod': IntegralRC\.baseFor\(weapon\.system, wComp\)/.test(item));
  t.ok('…the GM window gets the bracket as a row beside the pods', /pods:\s+\[\.\.\.ItemMods\.pods\(this\), \.\.\.IntegralRC\.podEntry\(this\.system\)\]/.test(item));
  t.ok('…labelled as integral accessories in use, citing p.276', /p\.integral \?[\s\S]{0,120}in use \(RC \+/.test(item));
  t.is('the row adds the difference, never the whole bracket: "2(3)" → 1', IntegralRC.extra(hk227), 1);
  t.is('…"(6)" on a "--" gun → 6', IntegralRC.extra({ recoilMod: null, recoilModIntegral: 6 }), 6);
  t.eq('…no bracket, no row', IntegralRC.podEntry({ recoilMod: 2 }), []);
  t.eq('…the row', IntegralRC.podEntry(hk227).map(p => [p.rc, p.integral]), [[1, true]]);
  const fa = { mode: 'FA', roundsBefore: 0, roundsThisShot: 6, totalComp: 2, isHeavy: false };
  t.is('…ticked, it saves what its RC saves on this shot (HK227, 6 rounds, RC 2 → 3)', SR3EItem.podSaving({ ...fa, tn: SR3EItem.recoilTN(fa) }, IntegralRC.extra(hk227)), 1);
  t.ok('…the result carries the weapon figure, so a short burst recomputes with it', /weaponComp: wComp/.test(item) && /fireModeResult\.weaponComp \?\? IntegralRC\.totalComp\(this\.system, false\)/.test(item));
  t.ok('FirearmData declares both fields', /recoilModIntegral: new NumberField\(\{ integer: true, nullable: true, initial: null, min: 0 \}\)/.test(read('scripts/data/ItemDataModels.js')) && /integralInUse:\s+new BooleanField\(\{ initial: false \}\)/.test(read('scripts/data/ItemDataModels.js')));
  t.ok('the item sheet has the field', /'recoilModIntegral'/.test(read('scripts/sheets/SR3EItemSheet.js')));
  t.ok('LIVE-CHECKS.md has the live step', /integral accessories in use/i.test(read('LIVE-CHECKS.md')));
}

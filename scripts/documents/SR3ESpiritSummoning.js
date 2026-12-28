import { actorFrom, actorRef } from '../data/actor-ref.mjs';
import { Foci } from '../data/foci.mjs';
import { Conjuring } from '../data/conjuring-extras.mjs';
import { spiritIcon } from '../data/item-icons.mjs';
import { NatureSpirits } from '../data/nature-spirits.mjs';
import { InsectSpirits } from '../data/insect-spirits.mjs';
import { InsectHive } from '../data/insect-hive.mjs';
import { BloodSpirits } from '../data/blood-spirits.mjs';
import { ElementSpirits } from '../data/element-spirits.mjs';
import { SpiritDomains } from '../data/spirit-domains.mjs';
import { WuFa } from '../data/wu-fa.mjs';
import { GrantedOwnership } from '../data/granted-ownership.mjs';
import { SR3EAstralDomains } from '../SR3EAstralDomains.js';
/**
 * SR3ESpiritSummoning
 *
 * Handles the full conjuring flow:
 *   1. openSummonDialog(conjurerActor, spiritTypeKey?)
 *      → choose spirit type, force, services → roll Conjuring vs TN=Force (Rule of Six)
 *   2. On final wave: "Confirm Summoning" button (creates spirit actor) + Resist Drain button
 *   3. confirmSummoning(payload)  — static, called from chat button handler in sr3e.js
 *
 * Dismiss a spirit manually:
 *   SR3ESpiritSummoning.dismissSpirit(spiritActor)
 */

// ---------------------------------------------------------------------------
// Spirit definitions
// ---------------------------------------------------------------------------

// Elementals and nature spirits are built from data/nature-spirits.mjs — SR3 pp.266-268.
export const SPIRIT_TYPES = {};

for (const [key, t] of Object.entries(NatureSpirits.ELEMENTALS)) {
  SPIRIT_TYPES[key] = {
    label:    t.label,
    category: 'elemental',
    spiritClass: t.line,
    attack:   NatureSpirits.ELEMENT_LINES[t.line].attack,
    weakness: t.weakness,
    stats:    (F) => NatureSpirits.stats(t.line, F),
    powers:   [...t.powers],
  };
}

for (const [key, t] of Object.entries(NatureSpirits.TYPES)) {
  SPIRIT_TYPES[key] = {
    label:    t.label,
    category: 'nature',
    domain:   t.domain,
    spiritClass: t.cls,
    attack:   NatureSpirits.CLASSES[t.cls].attack,
    stats:    (F) => NatureSpirits.stats(t.cls, F),
    powers:   [...t.powers],
  };
}

// ---- Spirits of the elements (MitS pp.105-106; rules in data/element-spirits.mjs) --------------------------
for (const [key, t] of Object.entries(ElementSpirits.TYPES)) {
  SPIRIT_TYPES[key] = {
    label:    t.label,
    category: ElementSpirits.CATEGORY,
    domain:   t.domain,
    stem:     t.stem,
    get attack()   { return ElementSpirits.attack(key); },
    get weakness() { return ElementSpirits.weakness(key); },
    stats:    (F) => ElementSpirits.stats(key, F),
    get powers()   { return ElementSpirits.powers(key); },
  };
}

// ---- Insect spirits, true-form (MitS p.127-137; rules in data/insect-spirits.mjs) ----------------------------
for (const e of InsectSpirits.list()) {
  SPIRIT_TYPES[e.key] = {
    label:    e.label,
    category: 'insect',
    totem:    e.totem,
    colony:   InsectSpirits.colony(e.totem),
    insectType: e.type, insectCaste: e.caste,
    stats:    (F) => InsectSpirits.stats(e.type, e.caste, F),
    powers:   [...InsectSpirits.powers(e.type, e.caste), ...InsectSpirits.weaknesses(e.type, e.caste).map(w => `Weakness: ${w}`)],
  };
}

// ---- Blood spirits (MitS p.133-134; rules in data/blood-spirits.mjs) — TODO 315 -----------------------------
SPIRIT_TYPES[BloodSpirits.KEY] = {
  label:    BloodSpirits.LABEL,
  category: 'blood',
  attack:   '(STR)M',
  weakness: BloodSpirits.weaknesses().join('; '),
  stats:    (F) => BloodSpirits.stats(F),
  powers:   [...BloodSpirits.powers(), ...BloodSpirits.weaknesses().map(w => `Weakness: ${w}`)],
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
export class SR3ESpiritSummoning {

  /**
   * Open the summoning dialog for a given conjurer.
   * @param {Actor}  conjurer
   * @param {string} [defaultSpiritType]  Pre-select this spirit type key.
   */
  static async openSummonDialog(conjurer, defaultSpiritType = 'earth_elemental') {
    // A Wu Fa is offered their own stem's spirit of the element rather than an elemental they cannot summon (MitS p.19).
    const stemType = ElementSpirits.typeFor(WuFa.stemOf(conjurer.system));
    if (stemType && SPIRIT_TYPES[defaultSpiritType]?.category === 'elemental') defaultSpiritType = stemType;
    // A shaman who has named a domain is offered its spirit rather than an elemental (SR3 p.184, TODO 371).
    const domain = conjurer.system?.domain ?? '';
    if (domain && conjurer.system?.magicTradition === 'Shamanic' && SPIRIT_TYPES[defaultSpiritType]?.category === 'elemental') {
      defaultSpiritType = SpiritDomains.typeFor(domain) ?? defaultSpiritType;
    }
    const held = SR3EAstralDomains.heldBy(conjurer);
    game.sr3e.SR3EActionLedger?.begin(conjurer);   // snapshot for the GM's undo (TODO 48)
    // "Force is greater than the summoner's Magic Attribute" — the EFFECTIVE rating (F5; it read `base`).
    // A working power focus adds its Force to Magic for Drain Stun/Physical and the spirit ceiling (SR3 p.190, TODO 369).
    const powerMagic     = game.sr3e.SR3EFoci.powerMagic(conjurer);
    const magicBase      = game.sr3e.SR3EActor.skillMagic(conjurer.system?.attributes) + powerMagic;   // a magician adept's is Magical Power's level (TODO 397); powerMagic is 0 there, its focus already in
    // Drain's level (Force vs Charisma) and its resistance read the same, EFFECTIVE Charisma — the
    // Drain card resists with `drainResistRating`, which reads `value` first.
    const charisma       = conjurer.system?.attributes?.charisma?.value ?? conjurer.system?.attributes?.charisma?.base ?? 1;
    const conjuringSkill = SR3ESpiritSummoning._getConjuringRating(conjurer);
    const maxHold        = Math.max(0, conjuringSkill - 1);   // keep ≥1 die for the Conjuring Test
    const drainName      = { L: 'Light', M: 'Moderate', S: 'Serious', D: 'Deadly' };

    const elementalOptions = Object.entries(SPIRIT_TYPES)
      .filter(([, v]) => v.category === 'elemental')
      .map(([k, v]) => `<option value="${k}" ${k === defaultSpiritType ? 'selected' : ''}>${v.label}</option>`)
      .join('');

    const natureOptions = Object.entries(SPIRIT_TYPES)
      .filter(([, v]) => v.category === 'nature')
      .map(([k, v]) => `<option value="${k}" ${k === defaultSpiritType ? 'selected' : ''}>${v.label} — ${v.domain}</option>`)
      .join('');

    const elementOptions = Object.entries(SPIRIT_TYPES)
      .filter(([, v]) => v.category === 'element')
      .map(([k, v]) => `<option value="${k}" ${k === defaultSpiritType ? 'selected' : ''}>${v.label} (${v.stem}) — ${v.domain}</option>`)
      .join('');

    // Insect spirits (MitS p.127): offered to the GM and to insect-totem shamans; anyone else is warned, never refused.
    const totem     = conjurer.system?.magicTotem ?? '';
    const verdict   = InsectSpirits.summonVerdict({ isGM: !!game.user?.isGM, totem });
    const insectOptions = (verdict.offered || SPIRIT_TYPES[defaultSpiritType]?.category === 'insect')
      ? Object.entries(SPIRIT_TYPES).filter(([, v]) => v.category === 'insect')
        .map(([k, v]) => `<option value="${k}" ${k === defaultSpiritType ? 'selected' : ''}>${v.label}</option>`).join('')
      : '';
    // Host bodies for a flesh-form: any live actor, world-wide (a roster, like pilots) — usually a metahuman, "in a pinch" an animal.
    const hostOptions = game.actors
      .filter(a => game.sr3e.isLiveActor(a) && a.id !== conjurer.id)
      .map(a => `<option value="${actorRef(a)}">${a.name}</option>`).join('');
    // Blood spirits (MitS p.134): Sacrificing initiates only — listed for everyone, a warning for anyone else.
    const knowsSac   = BloodSpirits.knowsSacrificing({ itemNames: conjurer.items?.map(i => i.name) ?? [], notes: conjurer.system?.notes ?? '' });
    const bloodWarn  = BloodSpirits.summonVerdict({ isGM: !!game.user?.isGM, knowsSacrificing: knowsSac }).warn;
    const bloodGroup = `<optgroup label="── Blood Spirits ──">${Object.entries(SPIRIT_TYPES).filter(([, v]) => v.category === 'blood')
      .map(([k, v]) => `<option value="${k}" ${k === defaultSpiritType ? 'selected' : ''}>${v.label}</option>`).join('')}</optgroup>`;
    // Hive and nest limits, Queens, Mothers (MitS pp.129-132): said in the dialog, never enforced.
    const hiveCtx = game.sr3e.SR3EInsectHive?.context?.(conjurer) ?? { existing: [], queen: null, potency: 0, magic: 0, willpower: 0, charisma: 0 };
    const knowsInvoking = game.sr3e.SR3EMetamagic?.knows?.(conjurer, 'invoking') ?? true;
    const insectGroup = insectOptions ? `<optgroup label="── Insect Spirits ──">${insectOptions}</optgroup>` : '';

    const holdBackField = maxHold > 0
      ? `<div style="display:grid; grid-template-columns:130px 70px 1fr; align-items:center; gap:6px;">
           <label style="font-weight:bold;">Hold back dice</label>
           <input id="sr3e-summon-holdback" type="number" min="0" max="${maxHold}" value="0" />
           <span style="color:var(--color-text-dark-secondary,#888); font-size:0.85em;">saved for the Drain Resist (max ${maxHold})</span>
         </div>`
      : '';

    const content = `
      <div style="display:flex; flex-direction:column; gap:10px; padding:6px 2px;">
        <div style="display:grid; grid-template-columns:130px 1fr; align-items:center; gap:6px;">
          <label style="font-weight:bold;">Spirit Type</label>
          <select id="sr3e-spirit-type">
            <optgroup label="── Elementals ──">${elementalOptions}</optgroup>
            <optgroup label="── Nature Spirits ──">${natureOptions}</optgroup>
            <optgroup label="── Spirits of the Elements ──">${elementOptions}</optgroup>
            ${insectGroup}
            ${bloodGroup}
          </select>
        </div>
        <div style="display:grid; grid-template-columns:130px 70px 1fr; align-items:center; gap:6px;">
          <label style="font-weight:bold;">Force</label>
          <input id="sr3e-spirit-force" type="number" min="1" max="12" value="4" />
          <span style="color:var(--color-text-dark-secondary,#888); font-size:0.85em;">
            Conjuring skill: <b>${conjuringSkill}</b>
          </span>
        </div>
        ${holdBackField}
        <hr style="margin:2px 0;" />
        <div style="font-size:0.9em; color:var(--color-text-dark-secondary,#888);">
          Each success = one service the spirit owes (Conjuring Test vs TN = Force).
        </div>
        <div style="display:flex; justify-content:space-between; font-size:0.9em;">
          <span>Conjuring: <b>${conjuringSkill}</b> dice <span id="sr3e-conj-pool"></span> vs TN = Force</span>
          <span id="sr3e-drain-preview" style="color:#b44; font-weight:bold;">Drain: —</span>
        </div>
        <div id="sr3e-phys-warn" style="color:var(--sr-red,#c44); font-size:0.85em; display:none;">
          ⚠ Force &gt; Magic (${magicBase}) — Drain will be Physical!
        </div>
        <div id="sr3e-domain-warn" style="color:var(--sr-amber,#c90); font-size:0.85em; display:none;"></div>
        <div id="sr3e-insect-form" style="display:none; flex-direction:column; gap:6px;">
          <div style="display:grid; grid-template-columns:130px 1fr; align-items:center; gap:6px;">
            <label style="font-weight:bold;">Insect form</label>
            <select id="sr3e-insect-form-sel">
              <option value="true">True-form (no host needed)</option>
              <option value="flesh">Flesh-form (merges with a host)</option>
            </select>
          </div>
          <div id="sr3e-insect-skillrow" style="display:none; grid-template-columns:130px 1fr; align-items:center; gap:6px;">
            <label style="font-weight:bold;">Worker's skill</label>
            <input id="sr3e-insect-skill" type="text" placeholder="Build/Repair, or any non-magical skill — rating = Force" />
          </div>
          <div id="sr3e-insect-hostrow" style="display:none; grid-template-columns:130px 1fr; align-items:center; gap:6px;">
            <label style="font-weight:bold;">Host body</label>
            <select id="sr3e-insect-host-sel"><option value="">— none chosen (host stats 3) —</option>${hostOptions}</select>
          </div>
          <label id="sr3e-insect-queenrow" style="display:none; font-size:0.85em;">
            <input type="checkbox" id="sr3e-insect-queen" /> A Queen/Mother helped summon (+2 to the host's target number)
          </label>
        </div>
        <div id="sr3e-insect-host" style="font-size:0.85em; display:none;">
          🐛 True-form insect spirits need no host body (MitS p.128). A <b>flesh-form</b> spirit does: it is incubated in a host for Force weeks, and the host's Willpower is tested against the spirit's Force (MitS p.129). <b>The host does not survive it</b> (GM's call). A flesh-form cannot be banished.
        </div>
        <div id="sr3e-blood-cost" style="font-size:0.85em; display:none;">🩸 <span id="sr3e-blood-cost-text"></span></div>
        <div id="sr3e-blood-warn" style="color:var(--sr-amber,#c90); font-size:0.85em; display:none;">
          ⚠ ${conjurer.name} has no Sacrificing metamagic on the sheet — only initiates who know it summon blood spirits (MitS p.134). GM's call.
        </div>
        <div id="sr3e-insect-warn" style="color:var(--sr-amber,#c90); font-size:0.85em; display:none;">
          ⚠ ${conjurer.name}'s totem (${totem || 'none'}) is not an insect — only insect shamans summon insect spirits (MitS p.127). GM's call.
        </div>
        <div id="sr3e-insect-hivewarn" style="color:var(--sr-amber,#c90); font-size:0.85em; display:none;"></div>
        <div id="sr3e-insect-note" style="font-size:0.85em; display:none;"></div>
        <div id="sr3e-prep" style="font-size:0.85em; display:none;"></div>
        <div id="sr3e-place" style="font-size:0.85em; display:none;"></div>
        <label id="sr3e-ritual-row" style="font-size:0.85em; display:none; align-items:center; gap:6px;">The ritual
          <select id="sr3e-ritual"><option value="done">ran its hours — roll the Conjuring Test now</option>
            <option value="interrupted">was interrupted — it fails by itself (Drain still owed)</option></select></label>
        <div id="sr3e-wufa-warn" style="color:var(--sr-amber,#c90); font-size:0.85em; display:none;"></div>
        <div id="sr3e-element-note" style="font-size:0.85em; display:none;"></div>
        <div id="sr3e-element-warn" style="color:var(--sr-amber,#c90); font-size:0.85em; display:none;"></div>
        <div id="sr3e-ceiling-warn" style="color:var(--sr-amber,#c90); font-size:0.85em; display:none;"></div>
        <div style="font-size:0.8em; color:var(--color-text-dark-secondary,#888);">
          GM: totem modifiers &amp; spirit foci dice may be added to either test.
        </div>
      </div>
    `;

    let confirmed = false;
    let result    = {};

    await foundry.applications.api.DialogV2.wait({
      window: { title: `Summon Spirit — ${conjurer.name}` },
      content,
      render: (event, dialog) => {
        const el       = dialog.element;
        const forceIn  = el.querySelector('#sr3e-spirit-force');
        const holdIn   = el.querySelector('#sr3e-summon-holdback');
        const drainLbl = el.querySelector('#sr3e-drain-preview');
        const physWarn = el.querySelector('#sr3e-phys-warn');
        const poolSpan = el.querySelector('#sr3e-conj-pool');
        const typeSel  = el.querySelector('#sr3e-spirit-type');
        const insWarn  = el.querySelector('#sr3e-insect-warn');
        const insHost  = el.querySelector('#sr3e-insect-host');
        const formBox  = el.querySelector('#sr3e-insect-form');
        const formSel  = el.querySelector('#sr3e-insect-form-sel');
        const hostRow  = el.querySelector('#sr3e-insect-hostrow');
        const queenRow = el.querySelector('#sr3e-insect-queenrow');
        const refresh  = () => {
          const def     = SPIRIT_TYPES[typeSel.value];
          const isIns   = def?.category === 'insect';
          const forms   = isIns ? InsectSpirits.formsAvailable(def.insectType, def.insectCaste) : { true: true, flesh: false };
          const canFlesh = isIns && forms.flesh;
          if (!forms.true) formSel.value = 'flesh'; else if (!forms.flesh) formSel.value = 'true';
          formSel.querySelector('option[value="true"]').disabled = !forms.true;
          const flesh   = canFlesh && formSel.value === 'flesh';
          const note    = el.querySelector('#sr3e-insect-note'), hiveWarn = el.querySelector('#sr3e-insect-hivewarn'), skillRow = el.querySelector('#sr3e-insect-skillrow');
          if (skillRow) skillRow.style.display = isIns && def.insectCaste === 'worker' ? 'grid' : 'none';
          if (note) {
            const parts = [];
            if (isIns && InsectSpirits.needsInvoking(def.insectType, def.insectCaste)) parts.push('A great form (MitS p.128): after the ordinary summoning, use ✦ Invoke on the Conjuring card (needs Invoking).');
            if (isIns && def.insectCaste === 'mother') parts.push('Drain is worked at Force + 50%, rounded up (MitS p.132); investiture takes 10 days.');
            if (isIns && InsectSpirits.entry(def.insectType, def.insectCaste)?.fleshOnly) parts.push('Always a flesh-form in a host of her own sex, with aura masking and the host\'s memories; no Transformation Table (MitS p.131).');
            if (isIns && InsectSpirits.isQueenKind(def.insectCaste)) parts.push('Always a true-form, 4 Karma Pool, about 4-6 m long. Her Spirit Energy is set from the 🐛 Hive / nest tool.');
            note.innerHTML = parts.map(x => `🐛 ${x}`).join('<br>'); note.style.display = parts.length ? '' : 'none';
          }
          if (hiveWarn) {
            const w = isIns ? InsectHive.summonWarnings({ colony: def.colony, type: def.insectType, caste: def.insectCaste, form: flesh ? 'flesh' : 'true',
              force: Math.max(1, parseInt(forceIn.value) || 1), potency: hiveCtx.potency, magic: hiveCtx.magic, willpower: hiveCtx.willpower, charisma: hiveCtx.charisma,
              existing: hiveCtx.existing, queen: hiveCtx.queen, knowsInvoking }) : [];
            hiveWarn.innerHTML = w.map(x => `⚠ ${x}`).join('<br>'); hiveWarn.style.display = w.length ? '' : 'none';
          }
          if (formBox)  formBox.style.display  = canFlesh ? 'flex' : 'none';
          if (hostRow)  hostRow.style.display  = flesh ? 'grid' : 'none';
          if (queenRow) queenRow.style.display = flesh ? '' : 'none';
          if (insHost) insHost.style.display = isIns ? '' : 'none';
          const isBlood = def?.category === 'blood';
          const bCost = el.querySelector('#sr3e-blood-cost'), bWarn = el.querySelector('#sr3e-blood-warn'), bText = el.querySelector('#sr3e-blood-cost-text');
          if (bCost) bCost.style.display = isBlood ? '' : 'none';
          if (bWarn) bWarn.style.display = isBlood && bloodWarn ? '' : 'none';
          if (bText) bText.textContent = BloodSpirits.costText(Math.max(1, parseInt(forceIn.value) || 1));
          const domWarn = el.querySelector('#sr3e-domain-warn');
          const warnings = SpiritDomains.summonWarnings({
            category: def?.category, typeKey: typeSel.value, currentDomain: domain, held,
            projecting: conjurer.system?.astralMode === 'astral',
          });
          if (domWarn) {
            domWarn.textContent = warnings.map(w => `⚠ ${w}`).join(' ');
            domWarn.style.display = warnings.length ? '' : 'none';
          }
          if (insWarn) insWarn.style.display = SPIRIT_TYPES[typeSel.value]?.category === 'insect' && !InsectSpirits.isInsectTotem(totem) ? '' : 'none';
          const f      = parseInt(forceIn.value) || 0;
          const saved  = Math.min(maxHold, Math.max(0, parseInt(holdIn?.value) || 0));
          const df     = isIns ? InsectSpirits.drainForce(def.insectCaste, f) : f;   // a Mother's Drain is at Force + 50% (MitS p.132)
          const lvl    = SR3ESpiritSummoning._conjuringDrainLevel(df, charisma);
          const isPhys = df > magicBase;
          const ceil = Foci.maxSpiritForce(magicBase - powerMagic, powerMagic);
          // An elemental needs a Conjuring library, a circle of its kind and materials; said, never refused (SR3 p.186, TODO 369).
          const prepEl = el.querySelector('#sr3e-prep');
          if (prepEl) {
            const isEl = def?.category === 'elemental';
            prepEl.style.display = isEl ? '' : 'none';
            if (isEl) {
              const owned = conjurer.items.filter(i => i.type !== 'spell').map(i => ({ name: i.name, rating: game.sr3e.ItemRating?.itemRating(i) ?? 0 }))
                .concat(game.sr3e.SR3EMagicPlaces?.ownedFor(conjurer) ?? []);   // a circle drawn on the scene counts (TODO 311)
              const prep = Conjuring.preparation(owned, Conjuring.elementOf(typeSel.value), f);
              const bound = game.sr3e.SR3EConjuring.boundCount(conjurer);
              prepEl.innerHTML = [`🕯 Materials ${prep.materials.nuyen.toLocaleString('en-US')}¥ (${prep.materials.avail}), used up whatever happens; the ritual takes ${prep.hours} hour${prep.hours === 1 ? '' : 's'}; it rises from ${prep.source}.`,
                ...prep.warn.map(w => `<span style="color:var(--sr-amber,#c90)">⚠ ${w}</span>`),
                bound >= charisma ? `<span style="color:var(--sr-amber,#c90)">⚠ ${bound} elementals are bound and Charisma is ${charisma}: release one first (p.186).</span>` : ''].filter(Boolean).join('<br>');
            }
          }
          // The circle or lodge tile the conjurer's token stands in: its rating, element, totem and who is inside it (TODO 311).
          const placeEl = el.querySelector('#sr3e-place');
          if (placeEl) {
            const html = game.sr3e.SR3EMagicPlaces?.standingHtml(conjurer, { force: f, element: Conjuring.elementOf(typeSel.value), totem }) ?? '';
            placeEl.innerHTML = html;
            placeEl.style.display = html ? '' : 'none';
          }
          const rrow = el.querySelector('#sr3e-ritual-row');
          if (rrow) rrow.style.display = def?.category === 'elemental' ? 'flex' : 'none';
          // A Wu Fa conjures only its stem's spirits (MitS p.19) — said, never refused.
          const wuEl = el.querySelector('#sr3e-wufa-warn');
          if (wuEl) { const w = WuFa.spiritWarning(conjurer.system, def?.category, typeSel.value) || ElementSpirits.wujenWarning(conjurer.system, def?.category, def?.spiritClass); wuEl.textContent = w ? `⚠ ${w}` : ''; wuEl.style.display = w ? '' : 'none'; }
          // Spirits of the elements: what the domain asks, and who the book gives them to (MitS pp.105-106).
          const isElem = def?.category === 'element';
          const elNote = el.querySelector('#sr3e-element-note'), elWarn = el.querySelector('#sr3e-element-warn');
          if (elNote) {
            elNote.textContent = isElem ? `🌿 Summoned as a nature spirit is (SR3 p.186): no materials or circle. Its domain is ${ElementSpirits.TYPES[typeSel.value].hint}, natural in origin; you need line of sight to it, not to stand in it (MitS p.105).` : '';
            elNote.style.display = isElem ? '' : 'none';
          }
          if (elWarn) { const w = isElem ? ElementSpirits.summonerWarning(conjurer.system) : ''; elWarn.textContent = w ? `⚠ ${w}` : ''; elWarn.style.display = w ? '' : 'none'; }
          const cap = el.querySelector('#sr3e-ceiling-warn');
          if (cap) { cap.style.display = f > ceil ? '' : 'none'; cap.textContent = `⚠ Force ${f} is above twice Magic (${ceil}) — a spirit that strong cannot be summoned (SR3 p.188). GM's call.`; }
          drainLbl.textContent = `Drain: ${drainName[lvl]} ${isPhys ? 'Physical' : 'Stun'} (TN ${Math.max(2, df)}${df !== f ? `, Force ${f} counted as ${df}` : ''})`;
          if (physWarn) physWarn.style.display = isPhys ? '' : 'none';
          if (poolSpan) poolSpan.textContent = saved > 0 ? `(− ${saved} held = ${Math.max(1, conjuringSkill - saved)})` : '';
        };
        forceIn.addEventListener('input', refresh);
        typeSel.addEventListener('change', refresh);
        formSel?.addEventListener('change', refresh);
        holdIn?.addEventListener('input', refresh);
        refresh();
      },
      buttons: [
        {
          label:   'Summon',
          icon:    '<i class="fas fa-hat-wizard"></i>',
          action:  'confirm',
          default: true,
          callback: (_e, _b, dialog) => {
            const el = dialog.element;
            confirmed       = true;
            result.typeKey  = el.querySelector('#sr3e-spirit-type').value;
            result.force    = Math.max(1, parseInt(el.querySelector('#sr3e-spirit-force').value) || 1);
            const fdef = SPIRIT_TYPES[result.typeKey];
            const forms = fdef?.category === 'insect' ? InsectSpirits.formsAvailable(fdef.insectType, fdef.insectCaste) : { true: true, flesh: false };
            const wantFlesh = el.querySelector('#sr3e-insect-form-sel')?.value === 'flesh';
            result.insectForm  = forms.flesh && (wantFlesh || !forms.true) ? 'flesh' : 'true';
            result.insectSkill = fdef?.insectCaste === 'worker' ? (el.querySelector('#sr3e-insect-skill')?.value ?? '').trim() : '';
            result.hostRef     = result.insectForm === 'flesh' ? (el.querySelector('#sr3e-insect-host-sel')?.value || null) : null;
            result.queenHelped = result.insectForm === 'flesh' && !!el.querySelector('#sr3e-insect-queen')?.checked;
            result.interrupted = fdef?.category === 'elemental' && el.querySelector('#sr3e-ritual')?.value === 'interrupted';
            result.heldBack = Math.min(maxHold, Math.max(0, parseInt(el.querySelector('#sr3e-summon-holdback')?.value ?? '0') || 0));
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!confirmed) return;

    const spiritDef = SPIRIT_TYPES[result.typeKey];
    if (!spiritDef) { ui.notifications.error(`Unknown spirit type: ${result.typeKey}`); return; }

    const { force, heldBack, typeKey } = result;

    // An interrupted summoning ritual fails automatically; the Drain is still owed (SR3 p.186, TODO 421).
    if (result.interrupted) {
      const cc = { conjurerActorId: actorRef(conjurer), spiritTypeKey: typeKey, spiritLabel: spiritDef.label, force,
        drainIsPhysical: force > magicBase, drainLevel: SR3ESpiritSummoning._conjuringDrainLevel(force, charisma), heldBack };
      await game.sr3e.SR3EConjuring.interrupted(conjurer, { force, spiritLabel: spiritDef.label,
        drainPayload: SR3ESpiritSummoning.conjuringDrainPayload(cc) });
      return;
    }

    // Conjuring Test dice = Conjuring skill minus dice held back for the Drain Resistance.
    // Spirit and power foci add dice to the Conjuring Test (SR3 p.190) — asked, never added by themselves.
    const focusRoll = await game.sr3e.SR3EFoci.promptDice(conjurer, { test: { kind: 'conjuring', spirit: { typeKey, label: spiritDef.label } } });
    const pool = Math.max(0, conjuringSkill - heldBack) + focusRoll.dice;
    if (pool < 1) { ui.notifications.warn(`${conjurer.name}: no Conjuring dice left to roll — hold back fewer.`); return; }

    // A Mother's Drain is worked at her Force + 50%, rounded up (MitS p.132): level, Stun/Physical and TN all read it.
    const drainForce      = spiritDef.category === 'insect' ? InsectSpirits.drainForce(spiritDef.insectCaste, force) : force;
    const drainIsPhysical = drainForce > magicBase;
    const drainLevel      = SR3ESpiritSummoning._conjuringDrainLevel(drainForce, charisma);

    // Summon Nature Spirit — Complex, SR3 p.108 (TODO 48). Elementals take hours of ritual, not a phase.
    if (spiritDef.category === 'nature' || spiritDef.category === 'element') game.sr3e.SR3EActionLedger?.charge(conjurer, 'summonSpirit', spiritDef.label);

    const shift = game.sr3e.SR3EActor.spellTNShift(conjurer);
    await game.sr3e.SR3EMetamagic.rollCentered(conjurer, {
      pool,
      tn: force,
      label: `🌀 ${conjurer.name} — Conjure ${spiritDef.label} [F${force}]`,
      options: {
        isConjuringRoll:  true,
        conjuringContext: {
          conjurerActorId: actorRef(conjurer),
          spiritTypeKey:   typeKey,
          spiritLabel:     result.insectForm === 'flesh' ? `${spiritDef.label} (flesh-form)` : spiritDef.label,
          insectForm:      result.insectForm ?? 'true',
          hostRef:         result.hostRef ?? null,
          queenHelped:     !!result.queenHelped,
          insectSkill:     result.insectSkill || null,
          drainForce,
          force,
          drainIsPhysical,
          drainLevel,        // from the Force-vs-Charisma table
          heldBack,          // added to Charisma on the Drain Resistance Test
        },
      },
    }, { uses: ['success', 'drain', 'penalty'], testTN: force + shift, baseTN: force,
      drainTN: drainForce + game.sr3e.SR3EActor.standingTN(conjurer) });
  }

  // ---------------------------------------------------------------------------
  // Called from chat button: create the spirit actor in the world.
  // payload: { conjurerActorId, spiritTypeKey, force, services }
  // ---------------------------------------------------------------------------
  static async confirmSummoning(payload) {
    const { conjurerActorId, spiritTypeKey, force, services } = payload;
    const conjurer  = actorFrom(conjurerActorId);
    const spiritDef = SPIRIT_TYPES[spiritTypeKey];
    if (!spiritDef) { ui.notifications.error(`Unknown spirit type: ${spiritTypeKey}`); return; }

    // Flesh-form insect (MitS p.128-129): the host's Willpower is tested against the spirit's Force, and the Transformation
    // Table says what comes out. The host is never deleted or damaged here — the card says what the book says; the GM decides.
    let flesh = null;
    if (payload.insectForm === 'flesh') flesh = await SR3ESpiritSummoning._fleshTransformation(payload, spiritDef);

    // A base Player may not create an Actor, so the GM's client makes the spirit and hands it to the conjurer's player.
    let made = null;
    try {
      made = await game.sr3e.SR3EQuery.asGM('sr3e.spirit.summon', { conjurerRef: conjurerActorId, spiritTypeKey, force, services, flesh,
        insectSkill: payload.insectSkill ?? '', combatId: game.combat?.started ? game.combat.id : null });
    } catch (err) {
      console.error('SR3E | summoning failed:', err);
      ui.notifications.error('Could not create the spirit — is a GM connected?');
      return;
    }
    const spiritActor = await game.sr3e.SR3EQuery.whenHere(made?.id);
    if (!spiritActor) return;

    if (spiritDef.category === 'elemental' && conjurer) await game.sr3e.SR3EConjuring.releaseOffer(conjurer, spiritActor.id);
    if (conjurer) await game.sr3e.SR3EMagicPlaces?.offerAfterSummon(conjurer, { spiritTypeKey, force, category: spiritDef.category });   // TODO 311

    ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: conjurer }),
      content: `
        ✅ <b>${conjurer?.name ?? 'Conjurer'}</b> successfully summoned ${/^[AEIOU]/i.test(spiritDef.label) ? 'an' : 'a'} <b>${flesh?.asFlesh ? `${spiritDef.label} (flesh-form)` : spiritDef.label}</b> (Force ${force}). It is bound for <b>${services} service${services !== 1 ? 's' : ''}</b>.<br>
        <i>Powers: ${(flesh?.asFlesh ? flesh.powers : spiritDef.powers).join(', ')}.</i>
        ${flesh ? `<hr>${flesh.html}` : ''}
        ${spiritDef.category === 'insect' ? `<hr>${SR3ESpiritSummoning._insectNote(spiritDef, force, flesh)}` : ''}
        ${spiritDef.category === 'element' ? `<hr>🌿 Its domain is ${spiritDef.domain.toLowerCase()}: it cannot leave it (about ${ElementSpirits.radius(force)} m from where it was summoned, MitS p.105), and you are now in it. It prefers astral space and hates toxic spirits.` : ''}
        ${spiritDef.category === 'blood' ? `<hr>🩸 ${BloodSpirits.costText(force)}<br>${BloodSpirits.upkeepText(force)}` : ''}
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // Create a temporary world Actor for the spirit.
  // ---------------------------------------------------------------------------
  /**
   * Read a spirit flag, tolerating spirits summoned before the namespace was fixed.
   *
   * Spirits used to be created with `flags.sr3e.*`, which is not a valid flag scope —
   * only `core`, `world`, the system id and active module ids are (client-backend.mjs
   * `getFlagScopes`). A raw create payload is not validated, so the data was written
   * happily and then every `getFlag('sr3e', …)` **threw**.
   *
   * The legacy branch exists so a spirit already standing in someone's world keeps
   * working after the fix rather than becoming unbindable. It reads the raw path, never
   * `getFlag`, because `getFlag` would throw on the very scope it is trying to rescue.
   * Safe to delete once no pre-fix spirits can plausibly remain.
   */
  /** The spirit types by key — for a focus match on a banish/control roll (SR3 p.190, TODO 419). */
  static get TYPES() { return SPIRIT_TYPES; }

  /** The Drain button's payload: level from the Force-versus-Charisma table, TN = Force, resisted with Charisma + held-back dice (SR3 p.188). */
  static conjuringDrainPayload(cc) {
    return JSON.stringify({
      actorId:          cc.conjurerActorId,
      drainTNOverride:  cc.drainForce ?? cc.force,   // a Mother's Drain is worked at Force + 50% (MitS p.132)
      drainLevel:       cc.drainLevel ?? 'M',
      drainIsPhysical:  cc.drainIsPhysical,
      resistAttr:       'charisma',
      centeringDrain:   cc.centeringDrain ?? 0,
      resistName:       'Charisma',
      bonusDice:        cc.heldBack ?? 0,
      drainNote:        'GM: add totem modifiers / spirit foci dice as applicable.',
      spellName:        `Conjure ${cc.spiritLabel} [F${cc.force}]`,
      spiritKey:        cc.spiritTypeKey,   // a spirit focus serves this Drain (TODO 369)
      spiritLabel:      cc.spiritLabel,
    }).replace(/'/g, '&#39;');
  }

  /** The card's account of an insect spirit: incubation, powers in short, what a Queen/Mother and a worker add (MitS pp.128-133). Said, never applied. */
  static _insectNote(spiritDef, force, flesh) {
    const type = spiritDef.insectType, caste = spiritDef.insectCaste;
    const inc = InsectSpirits.incubation(type, caste, force);
    const bits = [`Incubation in its host: <b>${inc.amount} ${inc.unit === 'days' ? 'day' : 'week'}${inc.amount === 1 ? '' : 's'}</b> (the spirit is on the sheet now; the GM holds it back until then).`];
    const shown = (flesh?.asFlesh ? flesh.powers : spiritDef.powers).filter(p => !p.startsWith('Weakness'));
    const texts = [...new Set(shown.map(p => InsectHive.powerText(p) && `<b>${p.replace(/\s*\(.*\)$/, '')}</b> — ${InsectHive.powerText(p)}`).filter(Boolean))];
    if (texts.length) bits.push(texts.join('<br>'));
    if (!flesh?.asFlesh) bits.push('A true-form: it can fly (if winged), climb sheer surfaces, and be banished at double Force (MitS p.128).');
    return bits.join('<br>');
  }

  static _spiritFlag(actor, key) {
    return actor?.getFlag('The2ndChumming3e', key) ?? actor?.flags?.sr3e?.[key];
  }

  /**
   * Flesh-form insect: roll the host's Willpower against the spirit's Force (MitS p.129), read the Transformation Table
   * (p.128) and build the flesh-form's numbers from the host (p.128). Returns what the spirit actor and the card need.
   * A net 0 or fewer destroys the host and a TRUE-form emerges instead (`asFlesh: false`). Nothing is applied to the host.
   */
  static async _fleshTransformation(payload, spiritDef) {
    const { force } = payload;
    const host = payload.hostRef ? actorFrom(payload.hostRef) : null;
    const att  = k => host?.system?.attributes?.[k]?.value ?? host?.system?.attributes?.[k]?.base ?? 3;   // no host chosen → 3
    const hostStats = { body: att('body'), quickness: att('quickness'), strength: att('strength') };
    const wp   = att('willpower');
    const row  = InsectSpirits.entry(spiritDef.insectType, spiritDef.insectCaste);
    const rng  = () => (CONFIG.Dice?.randomUniform ?? Math.random)();
    let test = null, hostHits = 0, spiritHits = 0, net = 0, outcome;
    if (row?.fleshOnly) {
      // The female Mantid shows no sign of the insect form (MitS p.131): no Transformation Table. She has aura masking and the host's memories.
      outcome = { key: 'mantid-female', flesh: true, merge: true, text: 'A female Mantid is always a flesh-form: the host keeps a human form, and she has aura masking and the host\'s memories and can mimic them (MitS p.131).' };
    } else {
      test = InsectSpirits.transformationTest({ hostWillpower: wp, force, queenHelped: !!payload.queenHelped });
      hostHits   = InsectSpirits.rollSuccesses(test.hostDice, test.hostTN, rng);
      spiritHits = InsectSpirits.rollSuccesses(test.spiritDice, test.spiritTN, rng);
      net     = hostHits - spiritHits;
      outcome = InsectSpirits.transformation(net);
    }
    const stats   = outcome.flesh ? InsectSpirits.fleshStats(spiritDef.insectType, spiritDef.insectCaste, force, hostStats) : null;
    const karmaPool = outcome.flesh
      ? InsectSpirits.karmaPool('flesh', { hostKarmaPool: host?.system?.karmaPool ?? 0, merge: outcome.merge && !row?.fleshOnly, great: !!row?.fleshOnly })
      : InsectSpirits.karmaPool('true');
    const inc = InsectSpirits.incubation(spiritDef.insectType, spiritDef.insectCaste, force);
    const hostName = host?.name ?? 'the host (none chosen — host stats taken as 3, edit the sheet)';
    const hostShort = hostName.split(' (')[0];
    const html = `
      <b>🐛 Flesh-form transformation</b> — ${hostName}<br>
      ${test ? `Host Willpower ${test.hostDice} dice vs TN ${test.hostTN}: <b>${hostHits}</b> · Spirit Force ${test.spiritDice} dice vs TN ${test.spiritTN}: <b>${spiritHits}</b> → host net successes <b>${net}</b>.<br>` : ''}
      <i>${outcome.text}</i><br>
      Incubation: <b>${inc.amount} ${inc.unit === 'days' ? 'day' : 'week'}${inc.amount !== 1 ? 's' : ''}</b>. Karma Pool ${karmaPool}.
      ${outcome.flesh ? 'A flesh-form cannot be banished.' : ''}
      <br><b>${hostShort} does not survive</b> once incubation begins, even if the spirit is later banished or idled (MitS p.129) — the GM decides; nothing was changed on the host.
      ${host ? `<div class="sr-soak-action"><button type="button" class="sr-insect-btn" data-payload='${JSON.stringify({ kind: 'hostDies', hostRef: payload.hostRef }).replace(/'/g, '&#39;')}'>💀 ${hostShort} dies (GM)</button></div>` : ''}`;
    return {
      asFlesh: outcome.flesh, outcome, net, stats, karmaPool, html, hostName: host?.name ?? null,
      auraMasking: !!outcome.merge,
      powers: [...InsectSpirits.fleshPowers(spiritDef.insectType, spiritDef.insectCaste), ...InsectSpirits.fleshWeaknesses(spiritDef.insectType, spiritDef.insectCaste).map(w => `Weakness: ${w}`)],
    };
  }

  static async _createSpiritActor(conjurer, spiritDef, force, services, flesh = null, extra = {}) {
    const isFlesh = !!flesh?.asFlesh;
    const stats = isFlesh ? flesh.stats : spiritDef.stats(force);
    const powers = isFlesh ? flesh.powers : spiritDef.powers;

    const typeKey = Object.keys(SPIRIT_TYPES).find(k => SPIRIT_TYPES[k] === spiritDef);
    // Insect spirits (MitS p.128-132): incubation, Karma Pool, aura masking, a worker's chosen skill, a Queen's/Mother's Spirit Energy.
    const isInsect = spiritDef.category === 'insect';
    const greatKind = isInsect && InsectSpirits.isQueenKind(spiritDef.insectCaste);
    const inc = isInsect ? InsectSpirits.incubation(spiritDef.insectType, spiritDef.insectCaste, force) : null;
    const queenCtx = isInsect && conjurer ? game.sr3e.SR3EInsectHive?.context?.(conjurer)?.queen : null;
    const masking = isInsect && (flesh?.auraMasking || InsectSpirits.hasAuraMasking(spiritDef.insectType, spiritDef.insectCaste));
    const maskingRating = masking ? InsectHive.maskingRating({ queenEnergy: queenCtx ? queenCtx.spiritEnergy : null, shamanGrade: conjurer?.system?.initiateGrade ?? 0 }) : null;
    const skill = isInsect && spiritDef.insectCaste === 'worker' ? (extra.insectSkill || '') : '';
    const spirit = await Actor.create({
      ownership: extra.ownership ?? { default: 0 },
      name:   `${spiritDef.label}${isFlesh ? ' (flesh)' : ''} F${force} [${conjurer?.name ?? '?'}]`,
      type:   'npc',
      img:    spiritIcon(spiritDef.category, typeKey),
      prototypeToken: { texture: { src: spiritIcon(spiritDef.category, typeKey) } },
      system: {
        attributes: NatureSpirits.attributeData(stats),   // Reaction via the override, so the book figure stands
        ...(flesh ? { karmaPool: flesh.karmaPool } : isInsect ? { karmaPool: InsectSpirits.karmaPool('true', { great: greatKind }) } : {}),
        // A flesh-form is a dual being (MitS p.128).
        ...(isFlesh ? { astralMode: 'dual' } : {}),
      },
      ...(skill ? { items: [{ name: skill, type: 'skill', system: { rating: force } }] } : {}),
      flags: {
        The2ndChumming3e: {
          isSpirit:       true,
          // A spirit of the elements is a type of nature spirit (MitS p.105): it is called, stood by and dismissed as one.
          spiritType:     spiritDef.category === 'elemental' ? 'elemental' : spiritDef.category === 'insect' ? 'insect' : spiritDef.category === 'blood' ? 'blood' : 'nature',
          ...(isInsect ? {
            insectForm: isFlesh ? 'flesh' : 'true', insectTotem: spiritDef.totem, insectType: spiritDef.insectType, insectCaste: spiritDef.insectCaste, colony: spiritDef.colony,
            incubation: { unit: inc.unit, amount: inc.amount }, incubatingUntil: (game.time?.worldTime ?? 0) + inc.seconds,
            ...(greatKind ? { spiritEnergy: 0 } : {}),
            ...(masking ? { auraMasking: true, maskingRating } : {}),
            ...(skill ? { skill } : {}),
          } : {}),
          ...(isFlesh ? { fleshHost: flesh.hostName, transformation: flesh.outcome.key, incubationWeeks: InsectSpirits.incubationWeeks(force), banishable: false, dualBeing: true, naturalArmor: 0 } : {}),
          spiritTypeKey:  typeKey,
          spiritLabel:    spiritDef.label,
          spiritCategory: spiritDef.category,
          force,
          services,
          // An elemental stands before its summoner when it comes; the master sends it on stand-by (SR3 p.187, TODO 421).
          ...(spiritDef.category === 'elemental' ? { present: true, calledAt: game.time.worldTime, idleCharged: 0 } : {}),
          conjurerId:     conjurer?.id ?? null,
          conjurerRef:    conjurer ? actorRef(conjurer) : null,
          powers,
          moveMultiplier: stats.moveMultiplier ?? null,
          attack:         spiritDef.attack ?? null,
          weakness:       spiritDef.weakness ?? null,
        },
      },
    });

    ui.notifications.info(`${spirit.name} created with ${services} service(s).`);
    return spirit;
  }

  // ---------------------------------------------------------------------------
  // Add the spirit to active combat.
  // ---------------------------------------------------------------------------
  static async _addSpiritToCombat(spiritActor, force, spiritDef, initOverride = null, combat = game.combat) {
    if (!combat?.started) return;   // don't create/activate combat from a summon

    await combat.createEmbeddedDocuments('Combatant', [{ actorId: spiritActor.id, hidden: false }]);

    const initRoll  = await new Roll('1d6').evaluate();
    const baseInit  = initOverride ?? spiritDef.stats(force).initiative;
    const initScore = baseInit + initRoll.total;

    const combatant = combat.combatants.find(c => c.actorId === spiritActor.id);
    if (!combatant) return;

    await combatant.update({
      initiative: initScore,
      flags: {
        The2ndChumming3e: {
          baseInitiative:    initScore,
          currentInitiative: initScore,
          passesRemaining:   Math.ceil(initScore / 10),
          passNumber:        1,
          isSpirit:          true,
        },
      },
    });

    const phys = spiritDef.stats(force).initiativePhysical;
    ui.notifications.info(`${spiritActor.name} enters combat (astral Initiative: ${initScore}${phys != null ? `; physical F-based base ${phys} + 1D6` : ''}).`);
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  /** SR3 Conjuring Drain Level from Force vs the conjurer's Charisma:
   *  F ≤ ½C → Light, ≤ C → Moderate, ≤ 1.5C → Serious, else Deadly. */
  static _conjuringDrainLevel(force, charisma) {
    const C = Math.max(1, charisma);
    if (force <= Math.floor(C / 2))   return 'L';
    if (force <= C)                   return 'M';
    if (force <= Math.floor(C * 1.5)) return 'S';
    return 'D';
  }

  static _getConjuringRating(actor) {
    // Look for a skill item named "Conjuring" (case-insensitive)
    const skillItem = actor.items?.find(
      i => i.type === 'skill' && i.name.toLowerCase() === 'conjuring'
    );
    if (skillItem) return skillItem.system?.rating ?? 0;
    // Fallback: legacy flat field
    return actor.system?.skills?.conjuring?.value ?? actor.system?.conjuring ?? 0;
  }

  // ---------------------------------------------------------------------------
  // Spend one service. Auto-dismisses at 0.
  // ---------------------------------------------------------------------------
  static async spendService(spiritActor) {
    // ⚠ Read and write must agree on a namespace. This read used the raw path
    // `flags.sr3e.services` while the write below used setFlag with the SYSTEM id, so a
    // spirit's services were decremented into a location nothing ever read: spend a
    // service, and the next call still saw the original count. The spirit never ran out
    // and never departed. Nothing errored, because a raw path read of a missing key is
    // simply undefined.
    const current = SR3ESpiritSummoning._spiritFlag(spiritActor, 'services') ?? 0;
    if (current <= 0) {
      ui.notifications.warn(`${spiritActor.name} has no services remaining.`);
      await SR3ESpiritSummoning.dismissSpirit(spiritActor);
      return;
    }
    const remaining = current - 1;
    await spiritActor.setFlag('The2ndChumming3e', 'services', remaining);
    ChatMessage.create({
      content: `<b>${spiritActor.name}</b> performs a service. <b>${remaining}</b> service(s) remaining.`,
    });
    if (remaining === 0) {
      ui.notifications.info(`${spiritActor.name} has fulfilled all services and departs.`);
      await SR3ESpiritSummoning.dismissSpirit(spiritActor);
    }
  }

  // ---------------------------------------------------------------------------
  // Dismiss / banish: remove from combat then delete.
  // ---------------------------------------------------------------------------
  static async dismissSpirit(spiritActor) {
    // Only a GM may delete an Actor, so the GM's client does it; the verb checks that the asker runs this spirit.
    const name = spiritActor.name;
    try {
      await game.sr3e.SR3EQuery.asGM('sr3e.spirit.dismiss', { spiritRef: spiritActor.id });
    } catch (err) {
      console.error('SR3E | dismissing a spirit failed:', err);
      ui.notifications.error(`Could not remove ${name} — is a GM connected?`);
      return false;
    }
    ui.notifications.info(`${name} has departed.`);
    return true;
  }

  /** GM side of a summoning (`sr3e.spirit.summon`): the actor, who runs it, and its place in a running fight. */
  static async _summonAsGM({ conjurer, spiritTypeKey, force, services, flesh, insectSkill, combatId, requesterId }) {
    const spiritDef = SPIRIT_TYPES[spiritTypeKey];
    if (!spiritDef) throw new Error(`SR3E | spirit.summon: unknown spirit type '${spiritTypeKey}'`);
    const f = Math.max(1, Math.trunc(Number(force)) || 1);
    const spirit = await SR3ESpiritSummoning._createSpiritActor(conjurer, spiritDef, f, Math.max(0, Math.trunc(Number(services)) || 0), flesh ?? null,
      { insectSkill, ownership: GrantedOwnership.of(conjurer, game.users.get(requesterId)) });
    // Only join a fight that's already running — never start/activate combat from a summon.
    const combat = combatId ? game.combats.get(combatId) : null;
    if (combat?.started) await SR3ESpiritSummoning._addSpiritToCombat(spirit, f, spiritDef, flesh?.asFlesh ? flesh.stats.initiative : null, combat);
    return spirit;
  }

  /** GM side of a dismissal (`sr3e.spirit.dismiss`): its combat rows, its tokens, then the actor. */
  static async _dismissAsGM(spiritActor) {
    // A row or token someone else is deleting at this moment (a GM clearing the map) is refused as "does not exist"; the spirit
    // still has to go, so that is noted and passed over.
    const clear = async (parent, type, ids) => {
      if (!ids.length) return;
      try { await parent.deleteEmbeddedDocuments(type, ids); } catch (err) { console.warn(`SR3E | ${type} already gone while dismissing ${spiritActor.name}:`, err); }
    };
    for (const combat of game.combats) await clear(combat, 'Combatant', combat.combatants.filter(c => c.actorId === spiritActor.id).map(c => c.id));
    for (const scene of game.scenes) await clear(scene, 'Token', scene.tokens.filter(t => t.actorId === spiritActor.id).map(t => t.id));
    await spiritActor.delete();
  }
}

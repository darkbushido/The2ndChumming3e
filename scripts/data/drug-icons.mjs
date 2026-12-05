/**
 * Which drawn icon a drug shows · TODO 180: *"same treatment as gear and medical — by kind (inhalant, injectable,
 * pill, patch, chem…)"*.
 *
 * What it IS first, from the name (a gas grenade's agent, a disease, a poison), then how it is TAKEN, from the
 * first route `system.vector` names ("Inhalation or Injection" → an inhaler). Drawn in `tools/build-item-icons.mjs`
 * (`DRUG_ICONS`); `item-icons.mjs` `itemIcon` calls `DrugIcons.iconOf` through the class (mutants).
 */
export const DRUG_BY_NAME = [
  [/\bgas\b|neuro-?stun|pepper punch|seven-7|green ring/i, 'drug-gas'],
  [/ebola|anthrax|virus|plague|disease/i, 'drug-pathogen'],
  [/arsenic|cyanide|fugu|venom|toxin/i, 'drug-poison'],
];
/** The route → icon, matched against the vector's words in the order they are written. */
export const DRUG_ROUTES = [[/inhal/i, 'drug-inhaler'], [/inject/i, 'drug-syringe'], [/ingest/i, 'drug-pill'], [/contact|derm/i, 'drug-patch']];
export const DRUG_FALLBACK = 'drug-pill';

export class DrugIcons {
  /** The icon stem for a drug, else null (another type). */
  static iconOf(item) {
    if (item?.type !== 'drug') return null;
    const name = String(item.name ?? '');
    const byName = DRUG_BY_NAME.find(([re]) => re.test(name))?.[1];
    if (byName) return byName;
    const vector = String(item.system?.vector ?? '');
    const first = DRUG_ROUTES.map(([re, icon]) => ({ at: vector.search(re), icon })).filter(r => r.at >= 0).sort((a, b) => a.at - b.at)[0];
    return first?.icon ?? DRUG_FALLBACK;
  }

  /** The 0.10.0 pictures migration's rule: a drug on a STOCK picture moves to its icon; a chosen one stays. */
  static fixItem(item, restock) {
    if (item?.type !== 'drug') return null;
    const img = restock(item);
    return img ? { img } : null;
  }

  static allNames() {
    return [...new Set([...DRUG_BY_NAME.map(([, n]) => n), ...DRUG_ROUTES.map(([, n]) => n), DRUG_FALLBACK])];
  }
}

/**
 * Which silhouette a firearm shows · TODO 181: one icon per weapon class, keyed by the weapon `category` code
 * (`.claude/rules/data-model.md`, *Weapon category codes*), so a pistol and a sniper rifle tell apart at list size.
 *
 * Drawn by `tools/build-item-icons.mjs` (`FIREARM_ICONS`); `item-icons.mjs` `itemIcon` calls `FirearmIcons.iconOf`
 * through the class so `tests/mutants.mjs` can swap it. An unknown category gets null → the painted firearms texture.
 */
export const FIREARM_ICON_OF = {
  HOPist: 'firearm-pistol-holdout', LPist: 'firearm-pistol-light', MPist: 'firearm-pistol-light',
  HPist: 'firearm-pistol-heavy', VHP: 'firearm-pistol-very-heavy', GJPist: 'firearm-pistol-heavy',
  MaPist: 'firearm-machine-pistol', SMG: 'firearm-smg',
  AsRf: 'firearm-assault-rifle', Carb: 'firearm-carbine', LCarb: 'firearm-carbine',
  SptR: 'firearm-sporting-rifle', Snip: 'firearm-sniper-rifle', ShtG: 'firearm-shotgun',
  LMG: 'firearm-lmg', MMG: 'firearm-heavy-mg', HMG: 'firearm-heavy-mg', MinG: 'firearm-minigun', ACan: 'firearm-assault-cannon',
  GrLn: 'firearm-grenade-launcher',
  MisLn: 'firearm-missile-launcher', BlsTa: 'firearm-missile-launcher', GATGM: 'firearm-missile-launcher',
  VJMP: 'firearm-missile-launcher', MrTr: 'firearm-missile-launcher',
  Las: 'firearm-laser-rifle', Tasr: 'firearm-taser', Flthr: 'firearm-flamethrower', BG: 'firearm-dart-gun', SpGn: 'firearm-dart-gun',
};

export class FirearmIcons {
  /** The icon stem for a firearm item, else null (another type, or a category nobody drew). */
  static iconOf(item) {
    if (item?.type !== 'firearm') return null;
    return FIREARM_ICON_OF[item.system?.category] ?? null;
  }

  /** The pictures migration's rule (0.10.0): a firearm on a STOCK picture moves to its class icon; a chosen one stays. */
  static fixItem(item, restock) {
    if (item?.type !== 'firearm') return null;
    const img = restock(item);
    return img ? { img } : null;
  }
}

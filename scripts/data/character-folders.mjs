/**
 * The Characters pack's sidebar folder in a world made before 0.9.1 — 0.10.0 · TODO 345 (from #314).
 *
 * `system.json`'s `packFolders` put `sr3e-sr3-archetypes` in Reference → **Characters**, but Foundry seeds those folders
 * only for a world that has none: an older world keeps its own `core.compendiumConfiguration`, so the pack stayed in the
 * world's "Sample Characters" folder and an empty "Example Characters" folder lingered (seen in `test-shadowrun`,
 * 2026-12-03). This plans the repair: find (or create, under Reference) the Characters folder, point the pack at it,
 * and drop the two old folders once they hold nothing — no pack and no sub-folder. A folder holding anything is kept.
 * Idempotent — a repaired world plans nothing.
 *
 * Pure — no Foundry. `folders` are the world's Compendium folders as `{ id, name, parentId, packs, children }`, where
 * `packs` counts the packs in it OTHER than the Characters pack and `children` its sub-folders.
 */
export const PACK = 'The2ndChumming3e.sr3e-sr3-archetypes';
export const TARGET = 'Characters';
export const PARENT = 'Reference';
export const OLD_FOLDERS = ['Example Characters', 'Sample Characters'];

export const CharacterFolders = {
  /**
   * @param {{ current: string|null, folders: Array<{id:string,name:string,parentId:string|null,packs:number,children:number}> }} s
   *   `current` — the pack's folder id in `compendiumConfiguration` (null when unset).
   * @returns {{ create: {name:string,parentId:string|null}|null, moveTo: string|null, deletes: string[] }|null}
   *   `moveTo` is a folder id, or `'*'` meaning "the folder `create` makes". null when nothing is to do.
   */
  plan({ current = null, folders = [] } = {}) {
    const parent = folders.find(f => f.name === PARENT && !f.parentId) ?? null;
    const target = folders.find(f => f.name === TARGET && f.parentId === (parent?.id ?? null))
      ?? folders.find(f => f.name === TARGET) ?? null;
    const create = target ? null : { name: TARGET, parentId: parent?.id ?? null };
    const want = target?.id ?? '*';
    const moveTo = current === want ? null : want;
    // The pack leaves its old folder, so that folder's own count never includes it (`packs` excludes the pack).
    const deletes = folders.filter(f => OLD_FOLDERS.includes(f.name) && f.id !== target?.id
      && !(f.packs > 0) && !(f.children > 0)).map(f => f.id);
    if (!create && !moveTo && !deletes.length) return null;
    return { create, moveTo, deletes };
  },
};

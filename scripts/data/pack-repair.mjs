/**
 * Which broken compendium entries are safe to remove. Pure — no Foundry.
 *
 * Some installs carry a pack document stored under the key `!items!null` / `!actors!null` with
 * `_id: null` — one in each of ~75 packs on the servers checked (TODO 145). The SHIPPED packs are
 * clean (the v0.6.0 tag has none); older builds shipped them, full of Foundry scaffolding
 * (`_stats`, `ownership`, `folder`, `sort`), the signature of `pack.importDocument`, and a Foundry
 * update does not replace an existing pack database, so they stay for good. They crash core's
 * compendium search (see `search-entries.mjs`) and duplicate a properly keyed document.
 *
 * ⚠ **They also come back.** Seen live 2026-12-23 on 14.365: after a clean `packs:install` and a world launch there was one in each of
 * exactly the 61 packs whose documents have hand-kept ids (`sr3e-armor-0238`, not 16 letters and digits), and in no other pack; a page reload
 * brings none. So Foundry makes them when it opens such a pack, an old build is not needed. No real entry was missing.
 *
 * ⚠ **Only a PROVABLE duplicate is removable** — the same rule `tools/check-packs.mjs --fix` uses: a
 * broken entry goes only when a properly keyed entry of the same name and type sits in the same pack.
 * Anything else is reported and left alone; the GM's data is never guessed at.
 */
export const PackRepair = {
  /** An index entry with no usable id. */
  isBroken(entry) {
    return entry?._id === null || entry?._id === undefined || entry?._id === '';
  },

  /**
   * The rows of a pack index a picker may list. ⚠ Opening an entry whose id is not 16 letters and digits (`sr3e-melee-0020`)
   * makes Foundry add a second row for it with `_id: null` and no uuid, for the rest of the session (14.371,
   * `CompendiumCollection#set` → `indexDocument`; seen live 2026-12-29). Listing it shows the item twice, and the copy leads nowhere.
   */
  usable(index) {
    return [...index ?? []].filter(e => !PackRepair.isBroken(e));
  },

  /**
   * @param {Iterable<{_id:any,name:string,type:string}>} entries a pack's index entries
   * @returns {{broken:object[], removable:object[], kept:object[]}}
   */
  plan(entries) {
    const all = [...entries ?? []];
    const good = all.filter(e => !PackRepair.isBroken(e));
    const broken = all.filter(e => PackRepair.isBroken(e));
    const twin = b => good.some(g => g.name === b.name && g.type === b.type);
    return {
      broken,
      removable: broken.filter(twin),
      kept: broken.filter(b => !twin(b)),
    };
  },
};

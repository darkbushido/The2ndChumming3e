/**
 * Helpers for the mod and vehicle-design specs (TODOs 265, 266, 276, 287, 297, 298).
 *
 * These specs assert on DATA — item `system.installed`, actor items, the notifications a flow raised — rather than on
 * drag-and-drop. A drop on a sheet ends in `SR3EItemMods.install(host, source)`, so the specs call that, with the same
 * documents a drag would carry (a compendium entry, an item in the inventory). The rule modules under `scripts/data/`
 * are loaded in the page with a dynamic `import()` of the URL Foundry serves them at, so an assertion reads the same
 * code the sheet does.
 */
export const SYS = '/systems/The2ndChumming3e/scripts/data/';

/**
 * Start recording `ui.notifications` on a page (idempotent). `notes(page)` returns and clears what was recorded.
 * Warn-never-refuse flows say everything there, so that is where "it warned" is asserted.
 */
export async function recordNotes(page) {
  await page.evaluate(() => {
    if (window.__sr3eNotes) { window.__sr3eNotes.length = 0; return; }
    window.__sr3eNotes = [];
    for (const kind of ['info', 'warn', 'error']) {
      const orig = ui.notifications[kind].bind(ui.notifications);
      ui.notifications[kind] = (msg, opts) => { window.__sr3eNotes.push({ kind, msg: String(msg) }); return orig(msg, opts); };
    }
  });
}

export async function notes(page) {
  return page.evaluate(() => (window.__sr3eNotes ?? []).splice(0));
}

/**
 * Find a pack document by name. `packs` is one collection suffix or several (first hit wins); `name` is an exact
 * string or a regex source (`/…/`). Returns `{ uuid, name }`, or throws so a renamed pack entry fails loudly.
 */
export async function packRef(page, packs, name) {
  const res = await page.evaluate(async ({ packs, name }) => {
    const re = name.startsWith('/') ? new RegExp(name.slice(1, name.lastIndexOf('/')), name.slice(name.lastIndexOf('/') + 1)) : null;
    for (const p of packs) {
      const pack = game.packs.get(`The2ndChumming3e.${p}`);
      if (!pack) continue;
      const idx = await pack.getIndex();
      const e = idx.find(x => re ? re.test(x.name) : x.name === name);
      if (e) return { uuid: e.uuid ?? `Compendium.${pack.collection}.${pack.documentName}.${e._id}`, name: e.name, pack: p, id: e._id };
    }
    return null;
  }, { packs: [].concat(packs), name: String(name) });
  if (!res) throw new Error(`packRef: no "${name}" in ${[].concat(packs).join(', ')}`);
  return res;
}

/** Copy pack documents onto an actor (by name); returns the new items' ids in order. Run on a page that owns the actor. */
export async function giveItems(page, actorName, uuids) {
  return page.evaluate(async ({ n, uuids }) => {
    const a = game.actors.getName(n);
    const data = [];
    for (const u of uuids) data.push((await fromUuid(u)).toObject());
    // `createEmbeddedDocuments` does not promise its input order: match by name (a levelled item arrives as "Gas Vent (Weapon) [1]").
    const left = [...await a.createEmbeddedDocuments('Item', data)];
    return data.map(d => left.splice(Math.max(0, left.findIndex(i => i.name === d.name || i.name.startsWith(`${d.name} [`))), 1)[0].id);
  }, { n: actorName, uuids });
}

/** Install a source (a uuid — a compendium entry or an owned item) into host `hostId` on actor `actorName`. */
export async function install(page, actorName, hostId, sourceUuid) {
  return page.evaluate(async ({ n, hostId, sourceUuid }) => {
    const host = game.actors.getName(n).items.get(hostId);
    const src = await fromUuid(sourceUuid);
    return game.sr3e.SR3EItemMods.install(host, src);
  }, { n: actorName, hostId, sourceUuid });
}

/** An item's installed mods, as `[{ _id, name, type, mount, modifiers }]`. */
export async function installedOf(page, actorName, itemId) {
  return page.evaluate(({ n, id }) => (game.actors.getName(n)?.items.get(id)?.system.installed ?? [])
    .map(m => ({ _id: m._id, name: m.name, type: m.type, mount: m.system?.mount ?? '', modifiers: m.system?.modifiers ?? [],
      cost: m.system?.cost, level: m.system?.rating ?? m.system?.level ?? null })), { n: actorName, id: itemId });
}

/** The names of an actor's items of `type` (all types when omitted). */
export async function itemNames(page, actorName, type = null) {
  return page.evaluate(({ n, type }) => game.actors.getName(n)?.items.filter(i => !type || i.type === type).map(i => i.name) ?? [],
    { n: actorName, type });
}

/**
 * The retired `quality` item type · 0.10.0 · TODO 434. Pure — no Foundry.
 *
 * `quality` was a stub (a positive/negative flag and a Karma cost) that nothing read; Edges and Flaws are the `edgeflaw` type since
 * TODO 432, which carries the same idea with the book's point values. No shipped pack holds a `quality` item, but a GM could have
 * made one by hand from the Create Item dialog. So the type is gone from `system.json`, and any such item a world still holds is
 * converted to an `edgeflaw` (a positive one an Edge, a negative one a Flaw; the Karma cost becomes the points), or deleted
 * ONLY if it is empty (no name worth keeping, no description, no cost). Anything with content is kept.
 */
const int = v => Math.trunc(Number(v) || 0);
const text = v => String(v ?? '').replace(/<[^>]*>/g, '').trim();
const DEFAULT_NAMES = ['', 'quality', 'new quality', 'new item'];

export const QualityMigration = {
  /** Nothing in it worth converting: a default name, no description, no cost. Safe to delete. */
  isEmpty(src) {
    const s = src?.system ?? {};
    return DEFAULT_NAMES.includes(text(src?.name).toLowerCase()) && !text(s.description) && !int(s.karmaCost);
  },

  /** The `edgeflaw` item data that replaces a `quality` document's source (never carries the old `_id`). */
  toEdgeFlaw(src) {
    const s = src?.system ?? {};
    const cost = Math.abs(int(s.karmaCost));
    const negative = String(s.qualityType ?? '').toLowerCase() === 'negative';
    const points = (negative ? -1 : 1) * cost;
    return {
      name: text(src?.name) || 'Quality',
      type: 'edgeflaw',
      img: src?.img && !/^icons\/svg\/aura\.svg$/.test(src.img) ? src.img : 'icons/svg/aura.svg',
      system: {
        bookPage: String(s.bookPage ?? ''), key: '', category: 'misc', points, options: [], origin: 'play', active: false,
        target: '', condition: '', severity: '', gmApproved: true, gainedFor: 'Converted from a Quality (0.10.0)',
        description: String(s.description ?? ''),
      },
      flags: src?.flags ?? {},
    };
  },

  /** What to do with one invalid `quality` document source: `{ create }` (the replacement), `{ drop: true }` (empty), or null (not a quality). */
  plan(src) {
    if (src?.type !== 'quality') return null;
    return QualityMigration.isEmpty(src) ? { drop: true } : { create: QualityMigration.toEdgeFlaw(src) };
  },
};

/**
 * Nullsheen's Edges and Flaws → `edgeflaw` items · TODO 434. Pure — no Foundry.
 *
 * The Nullsheen character generator exports `edges` and `flaws` arrays whose entries carry an `id` (a slug such as
 * `combat-paralysis`), a `name` and a `cost`. The importer used to write them into the Notes as one line; they are real Edge and
 * Flaw items now (TODO 432), so this finds each one in the catalogue (the one list the `sr3e-comp-edges-flaws` and
 * `sr3e-cc-edges-flaws` packs are generated from) and makes the item.
 *
 *   - Match by id (all but one of Nullsheen's 103 ids are our keys; `ALIASES` has the other), else by name.
 *   - Nullsheen's cost is the points (the maintainer, 2026-12-18): sign comes from which list it was in (an Edge is +, a Flaw -),
 *     so a Flaw exported as `3` or `-3` is -3. A cost the book does not offer is kept, and the sheet's checks say so.
 *   - Anything unmatched becomes a CUSTOM `edgeflaw` (no key, so sheet-only) with a warning for the import summary.
 * ⚠ Warn, never refuse: nothing here drops an entry.
 */
import { EdgesFlaws } from './edges-flaws.mjs';

const norm = s => String(s ?? '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');
const int = v => { const n = parseInt(v); return Number.isNaN(n) ? null : n; };
const str = v => (v == null ? '' : String(v));

/** Nullsheen ids that are spelled differently from the catalogue's key. */
export const ALIASES = Object.freeze({
  'good-looking-knows-it': 'good-looking-and-knows-it',
});

export const NullsheenEdges = {
  ALIASES,

  /** The catalogue entry for a Nullsheen entry `{ id, name }`, or null. Id first (through the aliases), then the name. */
  match(entry) {
    const id = str(entry?.id).trim().toLowerCase();
    const byId = id ? EdgesFlaws.entry(ALIASES[id] ?? id) : null;
    if (byId) return byId;
    const name = norm(entry?.name);
    if (!name) return null;
    return EdgesFlaws.CATALOG.find(e => norm(e.name) === name) ?? null;
  },

  /** The signed points for a list: Nullsheen's cost, made positive for an Edge and negative for a Flaw. `fallback` when it has none. */
  points(cost, kind, fallback = 0) {
    const n = int(cost);
    if (n === null || n === 0) return fallback;
    return kind === 'edge' ? Math.abs(n) : -Math.abs(n);
  },

  /** What the entry names (a skill for Aptitude, an Attribute for Exceptional Attribute...): the generator's own field is `note`; the rest are best effort. */
  targetOf(entry) {
    for (const k of ['note', 'target', 'skill', 'attribute', 'subject', 'specify', 'option']) if (typeof entry?.[k] === 'string' && entry[k].trim()) return entry[k].trim();
    return '';
  },

  /**
   * One entry → `{ data, matched, warning }`. `kind`: 'edge' | 'flaw' (which array it came from).
   * `data` is item data ready for `createEmbeddedDocuments`.
   */
  item(entry, kind) {
    const cat = NullsheenEdges.match(entry);
    const label = kind === 'edge' ? 'Edge' : 'Flaw';
    if (cat) {
      const points = NullsheenEdges.points(entry?.cost, kind, kind === 'edge' ? Math.abs(cat.options[0]) : -Math.abs(cat.options[0]));
      const data = EdgesFlaws.itemData(cat, { points, origin: 'creation', target: NullsheenEdges.targetOf(entry) });
      return { data, matched: true, warning: '' };
    }
    const name = str(entry?.name).trim() || str(entry?.id).trim() || `Unnamed ${label}`;
    const points = NullsheenEdges.points(entry?.cost, kind, kind === 'edge' ? 1 : -1);
    const text = str(entry?.description).trim();
    return {
      matched: false,
      warning: `${label} "${name}" (${points > 0 ? '+' : ''}${points}) is not in the Shadowrun Companion list: imported as a custom ${label}, with no automatic effect.`,
      data: {
        name, type: 'edgeflaw', img: 'icons/svg/aura.svg',
        system: { key: '', category: 'misc', points, options: [], origin: 'creation', active: false, target: '', condition: '', severity: '',
          gmApproved: false, gainedFor: '', description: text ? `<p>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>` : `<p>Imported from Nullsheen.</p>` },
      },
    };
  },

  /** An export's `edges` and `flaws` → `{ items, warnings, edges, flaws, unmatched }`. A missing or non-array list is none. */
  items(cj) {
    const out = { items: [], warnings: [], edges: 0, flaws: 0, unmatched: 0 };
    for (const [kind, list] of [['edge', cj?.edges], ['flaw', cj?.flaws]]) {
      for (const e of Array.isArray(list) ? list : []) {
        if (!e || typeof e !== 'object') continue;
        const r = NullsheenEdges.item(e, kind);
        out.items.push(r.data);
        out[kind === 'edge' ? 'edges' : 'flaws']++;
        if (!r.matched) { out.unmatched++; out.warnings.push(r.warning); }
      }
    }
    return out;
  },
};

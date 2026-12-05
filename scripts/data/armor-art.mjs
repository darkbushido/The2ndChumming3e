/**
 * Per-model armour pictures for the designer's 🛡 Armour cards and the imported armour item · TODO 306. Pure; no Foundry.
 *
 * The maintainer, 2026-11-19: "get better art for the armor like we did for weapons, vehicals and drones". TODO 300's
 * pipeline: `tools/armor-art-prompts.mjs` writes the ComfyUI batch, `tools/key-art.py` keys it, the keepers go in
 * `styles/armor/<slug>.webp` and their slugs in `PICTURES` (`tests/armor-art.test.mjs` keeps the two equal). Until a model
 * has its picture, the card keeps its pack icon, else its kind's emoji (`ArmorDesignerView.pic`).
 */
import { slug } from './weapon-art.mjs';

export { slug };

/** Foundry's path to the pictures; the web page sets `ArmorArt.dir = 'armor'`. */
export const PICTURE_DIR = 'systems/The2ndChumming3e/styles/armor';
/** Slugs that have a picture in `styles/armor/<slug>.webp`. Empty until the maintainer's ComfyUI batch lands. */
export const PICTURES = new Set([
]);

export const ArmorArt = {
  dir: PICTURE_DIR,

  /** Foundry path of an armour's picture, or null when it has none yet. */
  pictureOf(name) { const s = slug(name); return s && PICTURES.has(s) ? `${PICTURE_DIR}/${s}.webp` : null; },

  /** The page's (or Foundry's) URL of an armour's picture, or null. */
  src(name) { const s = slug(name); return s && PICTURES.has(s) ? `${this.dir}/${s}.webp` : null; },
};

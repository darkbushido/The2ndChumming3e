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
/** Slugs that have a picture in `styles/armor/<slug>.webp` — every shipped model (the batch of 2026-12-07). */
export const PICTURES = new Set([
  'armante-ancien-shawl', 'armante-dallas-jacket', 'armante-dallas-shirt', 'armante-dallas-short-jacket',
  'armante-dallas-slacks', 'armante-dallas-vest', 'armante-executive-suite-tux', 'armante-london-fog-chairman',
  'armante-london-fog-count', 'armante-london-fog-majesty', 'armante-london-fog-merlin', 'armante-london-fog-profsnl',
  'armante-starlight-dress', 'armante-venetian-dress', 'armantes-ancien-shawl', 'armor-clothing', 'armor-jacket',
  'armor-vest', 'armor-vest-with-plates', 'camo-full-suit-desert', 'camo-full-suit-snow', 'camo-full-suit-urban',
  'camo-full-suit-winter-woods', 'camo-full-suit-woods', 'camo-jacket-desert', 'camo-jacket-snow', 'camo-jacket-urban',
  'camo-jacket-winter-woods', 'camo-jacket-woods', 'diving-armor', 'fine-clothing', 'forearm-guards',
  'form-fitting-full-body-suit', 'form-fitting-half-body-suit', 'form-fitting-shirt', 'geck-tape-gloves',
  'heavy-military-armor', 'heavy-security-armor', 'light-military-armor', 'light-security-armor', 'lined-coat',
  'massaging-liners-accessory', 'medium-military-armor', 'medium-security-armor', 'military-helmet',
  'mortimer-crimson-sky-jacket', 'mortimer-greatcoat-coat', 'mortimer-summit-coat', 'mortimer-ulysses-coat',
  'null-suit', 'olfactory-camouflage', 'ordinary-clothing', 'plastic-restraint-melters-acc', 'real-leather-jacket',
  'real-leather-pants', 'riot-shield-ballistic', 'riot-shield-electro-large', 'riot-shield-large', 'riot-shield-small',
  'secure-clothing', 'secure-jacket', 'secure-long-coat', 'secure-ultra-vest', 'secure-vest', 'security-helmet',
  'shark-chain', 'synth-leather-jacket', 'synth-leather-pants', 'tres-chic-clothing', 'v-island-actioneer-jacket',
  'v-island-actioneer-long-coat', 'v-island-actioneer-shirt', 'v-island-actioneer-slacks', 'v-island-grand-dame-gown',
  'v-island-sleeping-tiger-jack', 'v-island-sleeping-tiger-jack8', 'v-island-sleeping-tiger-shir8',
  'v-island-sleeping-tiger-slac', 'v-island-sleeping-tiger-slac8', 'v-island-sleeping-tiger-vest',
  // The same three under the names the book prints; the cut-off names above stay for gear already in a world.
  'v-island-sleeping-tiger-jacket', 'v-island-sleeping-tiger-shirt', 'v-island-sleeping-tiger-slacksskirt',
  'victory-industrious-coverall', 'victory-industrious-hardhat', 'victory-industrious-jumpsuit',
  'victory-industrious-winter', 'victory-rapid-transit-helmet', 'victory-rapid-transit-hvy-j',
  'victory-rapid-transit-lgt-j', 'victory-wild-hunt-cjacket', 'victory-wild-hunt-cjumpsuit', 'victory-wild-hunt-cvest',
  'victory-wild-hunt-fatigues', 'victory-wild-hunt-hvy-armor', 'victory-wild-hunt-lgt-armor', 'zoe-futura-blazer',
  'zoe-futura-slacks', 'zoe-futura-sweater', 'zoe-heritage-cultural', 'zoe-second-skin-bodysuit',
]);

export const ArmorArt = {
  dir: PICTURE_DIR,

  /** Foundry path of an armour's picture, or null when it has none yet. */
  pictureOf(name) { const s = slug(name); return s && PICTURES.has(s) ? `${PICTURE_DIR}/${s}.webp` : null; },

  /** The page's (or Foundry's) URL of an armour's picture, or null. */
  src(name) { const s = slug(name); return s && PICTURES.has(s) ? `${this.dir}/${s}.webp` : null; },
};

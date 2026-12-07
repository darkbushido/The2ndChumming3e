/**
 * A vehicle's top view is the shape of its footprint · TODO 356. The token is to scale (TODO 297) and fits its picture
 * `contain`, so a stubby drawing shows a 7 m truck at about 3 m. Never fix one by changing the footprint or stretching it.
 *
 * A new or replaced picture: `python tools/measure-vehicle-tops.py`, then take its name off the list below.
 * `node tools/vehicle-top-report.mjs` prints the shape each one should be.
 */
import { vehicleTops, toScale, fits, webpSize } from '../tools/lib/vehicle-tops.mjs';

export const name = 'vehicle-top-aspect';

/** The only exemptions: drawings of the wrong shape, waiting for a re-render. The list only shrinks. */
const AWAITING_RERENDER = [
  {
    reason: 'not a straight top-down view (side, three-quarter or lying sideways)',
    slugs: [
      'airship-industries-skyswimmer', 'docwagon-ares-citymaster', 'goodyear-commuter-47', 'luftschiffbau-la-2051-c',
      'n-c-bergen-trailer',
    ],
  },
  {
    reason: 'drawn too wide for its length (stubby); cropping or padding cannot lengthen it',
    slugs: [
      'a', 'ares-citymaster', 'ares-dragon', 'ares-mobmaster', 'ares-roadmaster', 'audi-a9-gtx-scirocco',
      'aztech-halcon-gaa', 'aztech-lobo-medium-scout-lav', 'aztech-nightrunner', 'aztech-tiburon',
      'aztechnology-aguilar-ex', 'aztechnology-atalante', 'aztechnology-salsa', 'bac-dessault-mbb-efa-variants',
      'bae-agincourt-apc', 'casa-j-239-raven', 'cat-snowbear-science', 'cat-snowbear-standard',
      'chrysler-nissan-g12a', 'chrysler-nissan-g14', 'chrysler-nissan-jackrabbit', 'chrysler-nissan-patrol-1',
      'conestoga-trailblazer', 'crystler-nissan-camaro', 'crystler-nissan-camaro-turbo', 'css-stuart-class-corvette',
      'cunard-princess-victoria-liner', 'daimler-benz-swatch-c', 'docwagon-crt-ambulance', 'docwagon-srt-ambulance',
      'e-d-dorocilo-commuter', 'e-d-dorocilo-drone-carrier', 'e-d-dorocilo', 'e-d-dorocilo-troop-carrier',
      'emc-eurocar-hatchback', 'emc-eurocar', 'emg-slipstream', 'eurocar-westwind-2000',
      'eurocar-westwind-2000-turbo', 'eurocopter-tiger', 'federated-boeing-eagle', 'ferrari-appaloosa-light-scout',
      'ferrari-open-wheel-racer', 'ford-americar', 'ford-canada-bison', 'ford-e-255m-media-van',
      'ford-min-pao-commuter', 'ford-min-pao-spider', 'fuchi-tsumukari', 'gaz-niki-white-eagle', 'gaz-willys-nomad',
      'gd-sv250-semiballistic', 'general-products-cop', 'gmc-4201', 'gmc-banshee', 'gmc-beachcraft-patroller',
      'gmc-beachcraft-vacationer', 'gmc-bulldog-step-van', 'gmc-harpy-scout-lav', 'gmc-mpuv',
      'gmc-nissan-hovertruck', 'gmc-riverine', 'harley-davidson-electroglide', 'harley-davidson-scorpion',
      'honda-gm-3220', 'honda-gm-3220-turbo', 'honda-viking', 'hyundai-offroader', 'ilyushin-il-159-suborbital',
      'isdera-warp', 'km-jorgensen-class-merchantman', 'km-triton-class-submarine', 'ks-vaneyev-class-patrol-sub',
      'land-rover-model-2046', 'land-rover-model-2046-van', 'lav-103-striker-light-tank', 'lav-93-devil-rat',
      'leyland-rover-trans-cl-bed', 'leyland-rover-trans-mini', 'leyland-rover-trans-pickup',
      'lockheed-chenowth-lsv', 'lockheed', 'lone-star-black-mariah-usptv', 'lone-star-ford-americar',
      'lone-star-honda-gm-3220-turbo', 'lone-star-swat-hovertruck', 'luftschiffbau-la-2049',
      'm-k-sperber-military-variant', 'm-k-sperber-security-variant', 'mf-akihito-class-supercarrier',
      'mitsubishi-citycab', 'mitsubishi-nightsky', 'mitsubishi-runabout', 'mitsuhama-anago', 'mostrans-kvp-14t',
      'n-c-bergen-tractor', 'nissan-holden-brumby', 'nizhinyi-bmv-2', 'nt-vodianoi-assault-craft',
      'nt-vodianoi-personnel-carrier', 'renault-fiat-eurovan-camper', 'renault-fiat-eurovan-cov-bed',
      'renault-fiat-eurovan-pickup', 'renault-fiat-mulipla', 'renraku-tendai-lav', 'rolls-royce-phaeton',
      'rolls-royce-prairie-cat', 'rover-ascot', 'rover-journeyman', 'ruhr-falkener-air-defense-apc',
      'ruhr-frettchen', 'ruhr-keller-a4', 'ruhr-leopard-iii', 'ruhr-vogelhund', 'ruhrmetall-wolf-ii-afv-apc',
      's-d-kreuzritter-propelled-gun', 'saab-dynamit-778-ti', 'saeder-kruppp-d-j-locker', 'samuvani-criscraft-otter',
      'shiawase-aohana-class-frigate', 'silkorsky-bell-red-ranger', 'surfstar-marine-seacop', 'suzuki-watersport',
      'thundercloud-pinto', 'toyota-gopher', 'u-d-semaphore-command-center', 'uss-new-hampshire-attack-sub',
      'v-w-superkombi-iii-cov-bed', 'v-w-superkombi-iii-flat-bed', 'v-w-superkombi-iii-pickup',
      'v-w-superkombi-iii-rv', 'v-w-superkombi-iii', 'volkswagen-beetle-iii', 'volkswagen-elektro',
      'volkswagen-mayfly', 'vulkan-electronaut',
    ],
  },
  {
    reason: 'drawn too narrow for its length (short wings or rotors, or a slim hull); needs redrawing, not stretching',
    slugs: [
      'agusta-clerva-plutocrat', 'ares-tr-55-class-c', 'ares-tr-55-class-t', 'artemis-nightglider', 'biohm',
      'cessna-c750', 'colorado-craft-cigarette-hydro', 'doc-wagon-hughes-wk-2', 'doc-wagon-srt', 'dodge-scoot',
      'e-d-dorocilo-luxury', 'entertainment-systems-papoose', 'f-b-china-clipper-suborbital', 'fed-boeing-commuter',
      'fiat-fokker-cloud-nine', 'hawker-ridley-hs-895-skytruck', 'hughes-airstar', 'hughes-wk-2',
      'ilyushin-greifswald-argus', 'lear-cessna-platinum-ii', 'lockheed-c-260-transport',
      'moonlight-aerospace-avenger', 'northrup-mosquito-prc-51f', 'northrup-wasp-prc-42b', 'northrup-wasp-prc-42f',
      'northrup-yellowjacket-prc44b', 'sendako-marlin', 'vulkan-delphin-rq7',
    ],
  },
];

export async function run(t) {
  const tops = vehicleTops();
  const exempt = new Set(AWAITING_RERENDER.flatMap(g => g.slugs));

  t.eq('every top view is worn by a pack vehicle with one footprint', tops.filter(v => v.footprints.length !== 1).map(v => v.slug), []);
  t.eq('every top view has been measured since it last changed (run tools/measure-vehicle-tops.py)',
    tops.filter(v => !v.measured).map(v => v.slug), []);
  t.eq('every top view is within 10% of its footprint, canvas and drawing, or listed for a re-render',
    tops.filter(v => !toScale(v) && !exempt.has(v.slug)).map(v => v.slug), []);
  t.eq('nothing listed for a re-render already fits (take it off the list)',
    tops.filter(v => toScale(v) && exempt.has(v.slug)).map(v => v.slug), []);
  const slugs = new Set(tops.map(v => v.slug));
  t.eq('nothing listed for a re-render is missing', [...exempt].filter(s => !slugs.has(s)), []);

  t.is('10% off passes', fits(0.549, [1, 2]), true);
  t.is('more than 10% off fails', fits(0.56, [1, 2]), false);
  const head = (kind, fill) => { const b = Buffer.alloc(30); b.write(kind, 12, 'latin1'); fill(b); return webpSize(b); };
  t.eq('reads an extended WebP size', head('VP8X', b => { b.writeUIntLE(183, 24, 3); b.writeUIntLE(250, 27, 3); }), [184, 251]);
  t.eq('reads a lossless WebP size', head('VP8L', b => b.writeUInt32LE(183 + 250 * 16384, 21)), [184, 251]);
  t.eq('reads a lossy WebP size', head('VP8 ', b => { b.writeUInt16LE(184, 26); b.writeUInt16LE(251, 28); }), [184, 251]);
}

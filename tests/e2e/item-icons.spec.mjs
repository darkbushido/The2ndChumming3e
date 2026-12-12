/**
 * Item icons as Foundry shows them — TODO 178 (ammunition tint and clip art), TODO 182 (weapon icons by
 * kind), TESTING §42, and TODO 185 (cyberware and bioware: the implant itself), TESTING §117. Needs the packs installed (`npm run packs:install`, Foundry closed).
 *
 * The data half: every melee, projectile, vehicle-weapon and ammunition entry in the INSTALLED packs carries
 * the picture `itemIcon` picks for it — the same function the unit suite checks against packs-src, so a
 * failure here means the installed packs are stale or a path does not resolve on the server.
 * The look half: one board of the named examples from §42, plus the Gel 16-Rnd Clip.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors } from './foundry.mjs';
import { SHOT, loadModule, iconBoard, removeBoard, packDocs } from './visual.mjs';

const KINDS = {
  melee:         ['sr3e-sr3-melee', 'sr3e-cc-melee', 'sr3e-mm-melee', 'sr3e-tss-melee'],
  projectile:    ['sr3e-sr3-projectiles', 'sr3e-cc-projectiles'],
  vehicleweapon: ['sr3e-sr3-vehicle-weapons', 'sr3e-fra-vehicle-weapons', 'sr3e-r3-vehicle-weapons', 'sr3e-twl-vehicle-weapons'],
  ammunition:    ['sr3e-sr3-ammunition', 'sr3e-cc-ammunition', 'sr3e-mm-ammunition'],
  cyberware:     ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware', 'sr3e-cc-cyberware', 'sr3e-tss-cyberware'],   // TODO 185
  bioware:       ['sr3e-mm-bioware', 'sr3e-sota-bioware', 'sr3e-tss-bioware'],
  drug:          ['sr3e-sr3-drugs', 'sr3e-tal-drugs', 'sr3e-mm-drugs', 'sr3e-sota-drugs'],                                                // TODO 180
};

/** §42's named examples: [pack, name pattern, icon file stem]. */
const EXAMPLES = [
  ['sr3e-sr3-melee', /^Katana$/, 'melee-edged'],
  ['sr3e-sr3-melee', /^Stun Baton$/, 'melee-club'],
  ['sr3e-sr3-melee', /^Staff$/, 'melee-pole'],
  ['sr3e-sr3-melee', /^Hand Razors/, 'melee-cyber'],
  ['sr3e-cc-melee', /^Chainsaw$/, 'melee-chainsaw'],
  ['sr3e-sr3-projectiles', /Bow/, 'projectile-bow'],
  ['sr3e-sr3-projectiles', /Crossbow/, 'projectile-crossbow'],
  ['sr3e-sr3-projectiles', /^Shuriken$/, 'thrown-shuriken'],
  ['sr3e-sr3-projectiles', /Throwing Knife/, 'thrown-knife'],
  ['sr3e-fra-vehicle-weapons', /^EXOCET/i, 'vehicle-weapon-missile'],
  ['sr3e-fra-vehicle-weapons', /^Lure Launcher/, 'vehicle-weapon-launcher'],
  ['sr3e-sr3-ammunition', /^16-Rnd Clip \(Gel\)$/, 'ammo-mag-pistol-gel'],
];

const stem = img => String(img ?? '').split('/').pop().replace(/\.\w+$/, '');

test.describe('item icons in the installed packs (TODO 178, 182)', () => {
  test('every weapon and ammunition entry carries the icon its kind picks', async ({ janitor }) => {
    const page = janitor.page;
    await loadModule(page, 'scripts/data/item-icons.mjs', 'icons');
    for (const [type, packs] of Object.entries(KINDS)) {
      for (const pack of packs) {
        const bad = await page.evaluate(async ({ id, type }) => {
          const p = game.packs.get(id);
          if (!p) return [`pack ${id} is not installed`];
          const { itemIcon } = window.__sr3eMod.icons;
          const out = [];
          for (const d of await p.getDocuments()) {
            if (d.type !== type && !(type === 'projectile' && d.type === 'thrown')) continue;
            const want = itemIcon(d);
            if (want && d.img !== want) out.push(`${d.name}: ${d.img} ≠ ${want}`);
          }
          return out;
        }, { id: `The2ndChumming3e.${pack}`, type });
        expect(bad, `${pack}`).toEqual([]);
      }
    }
  });

  test('§42 examples and the Gel 16-Rnd Clip — icon path, and the file is served', async ({ janitor }) => {
    const page = janitor.page;
    const board = [];
    for (const [pack, re, want] of EXAMPLES) {
      const docs = await packDocs(page, pack);
      expect(docs, `${pack} installed`).not.toBeNull();
      const doc = docs.find(d => re.test(d.name));
      expect(doc, `${re} in ${pack}`).toBeTruthy();
      expect(stem(doc.img), doc.name).toBe(want);
      // Case-exact on the server (a Linux host is case-sensitive; Windows would hide a wrong case).
      const status = await page.evaluate(async src => (await fetch(src, { method: 'HEAD' })).status, doc.img);
      expect(status, doc.img).toBe(200);
      board.push({ label: doc.name, img: doc.img });
    }
    const sel = await iconBoard(page, board);
    await expect(page.locator(sel)).toHaveScreenshot('weapon-and-ammo-icons.png', SHOT);
    await removeBoard(page);
  });

  test('an owned weapon: a stock picture is restocked, a chosen one is kept (0.6.2 pictures migration)', async ({ janitor }) => {
    const page = janitor.page;
    await sweepTestActors(page);
    const a = await createTestActor(page, {
      name: '__TEST Icons', withToken: false,
      items: [
        { name: 'Chainsaw', type: 'melee', img: 'systems/The2ndChumming3e/styles/textures/melee.webp', system: { category: 'other' } },
        { name: 'Katana', type: 'melee', img: 'icons/svg/sword.svg', system: { category: 'EDG' } },
        { name: 'Shuriken', type: 'thrown', img: 'worlds/test-shadowrun/my-own-star.png', system: { category: 'SH' } },
      ],
    });
    try {
      await loadModule(page, 'scripts/data/item-icons.mjs', 'icons');
      const r = await page.evaluate(n => {
        const { restockImage, isStockImage } = window.__sr3eMod.icons;
        return game.actors.getName(n).items.map(i => ({ name: i.name, img: i.img, stock: isStockImage(i.img), next: restockImage(i) }));
      }, '__TEST Icons');
      const by = Object.fromEntries(r.map(x => [x.name, x]));
      // Created with a stock core icon: it ends on the drawn one, now or after a restock.
      expect(stem(by.Katana.next ?? by.Katana.img)).toBe('melee-edged');
      expect(by.Shuriken.stock).toBe(false);
      expect(by.Shuriken.next ?? null).toBeNull();
      expect(by.Shuriken.img).toBe('worlds/test-shadowrun/my-own-star.png');
    } finally {
      await deleteActors(page, [a.id]);
    }
  });

  // TESTING §42 (TODO 332): the migration itself, through the real runner, on an owned copy — a stock picture switches,
  // a chosen one stays. The world stamp is not rewound (other sessions share it): `_applyToActor` is the per-actor half
  // of what one reload runs, with the 0.6.2 pictures entry's own rule (`restockImage`).
  test('§42 owned weapon: the pictures migration switches a stock picture and keeps a chosen one', async ({ janitor }) => {
    const page = janitor.page;
    await sweepTestActors(page);
    const a = await createTestActor(page, {
      name: '__TEST Icons Migrate', withToken: false,
      items: [
        { name: 'Katana', type: 'melee', img: 'icons/svg/sword.svg', system: { category: 'EDG' } },
        { name: 'Shuriken', type: 'thrown', img: 'worlds/test-shadowrun/my-own-star.png', system: { category: 'SH' } },
      ],
    });
    try {
      await loadModule(page, 'scripts/data/item-icons.mjs', 'icons');
      const r = await page.evaluate(async n => {
        const { restockImage } = window.__sr3eMod.icons;
        const actor = game.actors.getName(n);
        // Undo what createTestActor's own hooks may have restocked, so the copy really starts stock.
        await actor.items.getName('Katana').update({ img: 'icons/svg/sword.svg' });
        const m = { version: '0.6.2', fixItem: item => { const img = restockImage(item); return img ? { img } : null; } };
        await game.sr3e.SR3EMigrations._applyToActor(m, actor, 'e2e §42');
        const once = Object.fromEntries(actor.items.map(i => [i.name, i.img]));
        await game.sr3e.SR3EMigrations._applyToActor(m, actor, 'e2e §42 again');
        const twice = Object.fromEntries(actor.items.map(i => [i.name, i.img]));
        return { once, twice };
      }, '__TEST Icons Migrate');
      expect(stem(r.once.Katana)).toBe('melee-edged');
      expect(r.once.Shuriken).toBe('worlds/test-shadowrun/my-own-star.png');
      expect(r.twice).toEqual(r.once);   // idempotent
    } finally {
      await deleteActors(page, [a.id]);
    }
  });

  test('§42 a weapon dropped onto a character keeps the drawn icon', async ({ janitor }) => {
    const page = janitor.page;
    await sweepTestActors(page);
    const a = await createTestActor(page, { name: '__TEST Icons Drop', withToken: false });
    try {
      const r = await page.evaluate(async n => {
        const actor = game.actors.getName(n);
        const pack = game.packs.get('The2ndChumming3e.sr3e-sr3-melee');
        const entry = pack.index.find(e => e.name === 'Katana');
        const src = await pack.getDocument(entry._id);
        await actor.sheet.render(true);
        await new Promise(res => setTimeout(res, 300));
        // The sheet's own drop path from the document on (a synthetic DOM drop never reaches Foundry's handler):
        // SR3EActorSheet._onDropDocument → core _onDropItem, the code a real drag runs once the data is parsed.
        await actor.sheet._onDropDocument({ target: actor.sheet.element }, src);
        for (let i = 0; i < 20 && !actor.items.getName('Katana'); i++) await new Promise(res => setTimeout(res, 250));
        await new Promise(res => setTimeout(res, 500));
        await actor.sheet.close();
        return { want: src.img, got: actor.items.getName('Katana')?.img ?? null };
      }, '__TEST Icons Drop');
      expect(stem(r.want)).toBe('melee-edged');
      expect(r.got).toBe(r.want);
    } finally {
      await deleteActors(page, [a.id]);
    }
  });

  // TESTING §117 (TODO 185): the named implants, served, on one board.
  const IMPLANTS = [
    ['sr3e-sr3-cyberware', /^Datajack$/, 'cyber-datajack'],
    ['sr3e-sr3-cyberware', /^Wired Reflexes/, 'cyber-spine'],
    ['sr3e-sr3-cyberware', /^Bone Lace, Titanium/, 'cyber-torso'],
    ['sr3e-sr3-cyberware', /^Obvious Cyberarm/, 'cyber-arm'],
    ['sr3e-sr3-cyberware', /^Hand Razors/, 'melee-cyber'],
    ['sr3e-mm-bioware', /^Muscle Toner/, 'bio-muscle'],
    ['sr3e-mm-bioware', /^Synthacardium/, 'bio-heart'],
    ['sr3e-mm-bioware', /^Tracheal Filter/, 'bio-lung'],
    ['sr3e-mm-bioware', /^Cerebral Booster/, 'bio-brain'],
  ];
  test('§117 cyberware and bioware examples — icon path, and the file is served', async ({ janitor }) => {
    const page = janitor.page;
    const board = [];
    for (const [pack, re, want] of IMPLANTS) {
      const docs = await packDocs(page, pack);
      expect(docs, `${pack} installed`).not.toBeNull();
      const doc = docs.find(d => re.test(d.name));
      expect(doc, `${re} in ${pack}`).toBeTruthy();
      expect(stem(doc.img), doc.name).toBe(want);
      const status = await page.evaluate(async src => (await fetch(src, { method: 'HEAD' })).status, doc.img);
      expect(status, doc.img).toBe(200);
      board.push({ label: doc.name, img: doc.img });
    }
    const sel = await iconBoard(page, board);
    await expect(page.locator(sel)).toHaveScreenshot('implant-icons.png', SHOT);
    await removeBoard(page);
  });

  test('§117 owned implant: the 0.10.0 pictures migration switches a stock picture and keeps a chosen one', async ({ janitor }) => {
    const page = janitor.page;
    await sweepTestActors(page);
    const tex = 'systems/The2ndChumming3e/styles/textures';
    const a = await createTestActor(page, {
      name: '__TEST Implant Icons', withToken: false,
      items: [
        { name: 'Obvious Cyberarm', type: 'cyberware', img: `${tex}/cyberware-default.webp`, system: { cyberwareCategory: 'Cyberlimbs' } },
        { name: 'Muscle Toner', type: 'bioware', img: `${tex}/bioware-default.webp`, system: { biowareCategory: 'Standard' } },
        { name: 'Datajack', type: 'cyberware', img: 'worlds/test-shadowrun/my-own-jack.png', system: { cyberwareCategory: 'Headware' } },
      ],
    });
    try {
      await loadModule(page, 'scripts/data/item-icons.mjs', 'icons');
      await loadModule(page, 'scripts/data/implant-icons.mjs', 'implants');
      const r = await page.evaluate(async ({ n, tex }) => {
        const actor = game.actors.getName(n);
        // Put the stock textures back in case createTestActor's own hooks restocked them already.
        await actor.items.getName('Obvious Cyberarm').update({ img: `${tex}/cyberware-default.webp` });
        await actor.items.getName('Muscle Toner').update({ img: `${tex}/bioware-default.webp` });
        // The entry is module-private: this is its rule verbatim (the unit suite pins the entry to it).
        const { restockImage } = window.__sr3eMod.icons, { ImplantIcons } = window.__sr3eMod.implants;
        const m = { version: '0.10.0', fixItem: item => ImplantIcons.fixItem(item, restockImage) };
        await game.sr3e.SR3EMigrations._applyToActor(m, actor, 'e2e §117');
        const once = Object.fromEntries(actor.items.map(i => [i.name, i.img]));
        await game.sr3e.SR3EMigrations._applyToActor(m, actor, 'e2e §117 again');
        const twice = Object.fromEntries(actor.items.map(i => [i.name, i.img]));
        return { once, twice };
      }, { n: '__TEST Implant Icons', tex });
      expect(stem(r.once['Obvious Cyberarm'])).toBe('cyber-arm');
      expect(stem(r.once['Muscle Toner'])).toBe('bio-muscle');
      expect(r.once.Datajack).toBe('worlds/test-shadowrun/my-own-jack.png');
      expect(r.twice).toEqual(r.once);
    } finally {
      await deleteActors(page, [a.id]);
    }
  });

  // TESTING §118 (TODO 181): the new silhouettes are picked and served (no shipped gun is coded Carb or VHP).
  test('§118 a carbine and a very heavy pistol get their own silhouettes, and the files are served', async ({ janitor }) => {
    const page = janitor.page;
    await loadModule(page, 'scripts/data/item-icons.mjs', 'icons');
    const r = await page.evaluate(async () => {
      const { itemIcon } = window.__sr3eMod.icons;
      const out = {};
      for (const category of ['Carb', 'VHP', 'HMG']) {
        const img = itemIcon({ type: 'firearm', name: 'X', system: { category } });
        out[category] = { img, status: (await fetch(img, { method: 'HEAD' })).status };
      }
      return out;
    });
    expect(stem(r.Carb.img)).toBe('firearm-carbine');
    expect(stem(r.VHP.img)).toBe('firearm-pistol-very-heavy');
    expect(stem(r.HMG.img)).toBe('firearm-heavy-mg');
    for (const v of Object.values(r)) expect(v.status, v.img).toBe(200);
    const sel = await iconBoard(page, Object.entries(r).map(([label, v]) => ({ label, img: v.img })));
    await expect(page.locator(sel)).toHaveScreenshot('firearm-new-silhouettes.png', SHOT);
    await removeBoard(page);
  });

  // TESTING §119 (TODO 180): drugs by kind, served, on one board.
  test('§119 drug examples — icon path, and the file is served', async ({ janitor }) => {
    const page = janitor.page;
    await loadModule(page, 'scripts/data/item-icons.mjs', 'icons');
    const board = [];
    for (const pack of ['sr3e-sr3-drugs', 'sr3e-tal-drugs']) {
      const docs = await packDocs(page, pack);
      expect(docs, `${pack} installed`).not.toBeNull();
      for (const doc of docs.filter(d => d.type === 'drug')) {
        if (board.some(b => b.img === doc.img)) continue;
        const status = await page.evaluate(async src => (await fetch(src, { method: 'HEAD' })).status, doc.img);
        expect(status, doc.img).toBe(200);
        board.push({ label: doc.name, img: doc.img });
      }
    }
    expect(board.length, 'several drug kinds shipped').toBeGreaterThanOrEqual(5);
    expect(board.every(b => stem(b.img).startsWith('drug-')), board.map(b => b.img).join(', ')).toBe(true);
    const sel = await iconBoard(page, board);
    await expect(page.locator(sel)).toHaveScreenshot('drug-icons.png', SHOT);
    await removeBoard(page);
  });

  // TESTING §120 (TODO 186): spell circles — colour by category, ring by Mana/Physical.
  const SPELLS = [
    ['sr3e-sr3-spells', /^Manabolt$/, 'spell-combat-mana'],
    ['sr3e-sr3-spells', /^Powerbolt$/, 'spell-combat-physical'],
    ['sr3e-sr3-spells', /^Detect Life$/, 'spell-detection-mana'],
    ['sr3e-sr3-spells', /^Heal$/, 'spell-health-mana'],
    ['sr3e-sr3-spells', /^Invisibility$/, 'spell-illusion-mana'],
    ['sr3e-sr3-spells', /^Fireball$/, 'spell-elemental-physical'],
    ['sr3e-sr3-spells', /^Levitate$/, 'spell-telekinetic-physical'],
  ];
  test('§120 spell examples — circle per category and type, and the file is served', async ({ janitor }) => {
    const page = janitor.page;
    const board = [];
    for (const [pack, re, want] of SPELLS) {
      const docs = await packDocs(page, pack);
      expect(docs, `${pack} installed`).not.toBeNull();
      const doc = docs.find(d => re.test(d.name));
      expect(doc, `${re} in ${pack}`).toBeTruthy();
      expect(stem(doc.img), doc.name).toBe(want);
      const status = await page.evaluate(async src => (await fetch(src, { method: 'HEAD' })).status, doc.img);
      expect(status, doc.img).toBe(200);
      board.push({ label: doc.name, img: doc.img });
    }
    const sel = await iconBoard(page, board);
    await expect(page.locator(sel)).toHaveScreenshot('spell-circles.png', SHOT);
    await removeBoard(page);
  });

  // TESTING §121 (TODO 183): drones carry their movement icon, the token keeps the chassis art; a vehicle keeps its art and
  // its sheet shows the class-and-seats badge.
  test('§121 drones by movement, vehicles keep their art and show a badge', async ({ janitor }) => {
    const page = janitor.page;
    const drones = await packDocs(page, 'sr3e-sr3-drones');
    expect(drones, 'sr3e-sr3-drones installed').not.toBeNull();
    const roto = drones.find(d => /Roto-Drone/.test(d.name));
    expect(stem(roto.img)).toBe('drone-rotor');
    expect(roto.token.src, 'the token keeps the chassis art').toMatch(/textures\/vehicles\/helidrone-/);
    const status = await page.evaluate(async src => (await fetch(src, { method: 'HEAD' })).status, roto.img);
    expect(status, roto.img).toBe(200);
    const cars = await packDocs(page, 'sr3e-sr3-vehicles');
    expect(cars.every(v => !String(v.img).includes('/styles/icons/')), 'no vehicle picture became an icon').toBe(true);

    await sweepTestActors(page);
    const id = await page.evaluate(async () => (await Actor.create({ name: '__TEST Badge Heli', type: 'vehicle', system: { vehicleType: 'helicopter', seating: 3 } })).id);
    try {
      const badge = await page.evaluate(async aid => {
        const a = game.actors.get(aid);
        await a.sheet.render(true);
        for (let i = 0; i < 20 && !a.sheet.element?.querySelector('.sr3e-vehicle-badge'); i++) await new Promise(r => setTimeout(r, 150));
        const el = a.sheet.element?.querySelector('.sr3e-vehicle-badge');
        const out = el ? { src: el.querySelector('img')?.getAttribute('src'), seats: el.querySelector('.sr3e-vehicle-seats')?.textContent } : null;
        await a.sheet.close();
        return out;
      }, id);
      expect(badge).not.toBeNull();
      expect(stem(badge.src)).toBe('vehicle-helicopter');
      expect(badge.seats).toBe('●●●');
    } finally {
      await deleteActors(page, [id]);
    }
  });
});

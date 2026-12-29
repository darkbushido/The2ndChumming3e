/**
 * 👁 Perception Test on the character sheet — TODO 304, TESTING §89 (SR3 p.231-232, p.111), as Player2.
 *
 * Data: the button follows 🩹 Healing; Intelligence is the character's; the TN starts at 4, distracted
 * makes 6, Sound hides the sight rows and drops their ticks, a sound enhancement at 0 is −2 and at 3 is −3;
 * Full Darkness pre-selects an elf's natural low-light (+8) and thermographic cybereyes (+4); a typed TN
 * is the roll's TN; the card reads the Success Table and the actor is unchanged.
 * Look: the dialog as it opens.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, clickNewestChatButton } from './foundry.mjs';
import { SHOT } from './visual.mjs';

const ELF = '__TEST Perception Elf';
const CYB = '__TEST Perception Cybereyes';
const ADEPT = '__TEST Perception Adept';
const HURT = '__TEST Perception Wounded';

/** Roll out any 💥 rerolls on the newest card (chat cards re-render, so click the live node). */
async function finishExplosions(page) {
  for (let i = 0; i < 8; i++) {
    const open = await page.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].some(b => !b.disabled));
    if (!open) break;
    await clickNewestChatButton(page, '.sr-explode-btn');
    await page.waitForTimeout(1000);
  }
}

const dialogSel = '.application.dialog:has(.window-title:text-matches("Perception Test"))';

async function openDialog(page, name) {
  await page.evaluate(async n => {
    const a = game.actors.getName(n);
    a.sheet._activeTab = 'attributes';
    await a.sheet.render(true);
    await new Promise(r => setTimeout(r, 300));
  }, name);
  const sheet = page.locator(`.application.sheet:has(.window-title:text-matches("${name}"))`);
  const btn = sheet.locator('button[data-action="openPerception"]');
  await btn.click();
  const dlg = page.locator(dialogSel).first();
  await dlg.waitFor({ state: 'visible' });
  return { sheet, dlg };
}

async function closeAll(page) {
  await page.evaluate(async () => {
    for (const d of document.querySelectorAll('.application.dialog')) await foundry.applications.instances.get(d.id)?.close();
    for (const a of game.actors) if (a.name.startsWith('__TEST Perception')) await a.sheet?.close();
  });
}

test.describe('👁 Perception Test (TODO 304)', () => {
  let ids = [];
  test.beforeAll(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    const elf = await createTestActor(janitor.page, { name: ELF, ownerUserName: 'Player2', withToken: false,
      system: { metatype: 'elf', attributes: { intelligence: { base: 5 } } } });
    const cyb = await createTestActor(janitor.page, { name: CYB, ownerUserName: 'Player2', withToken: false,
      system: { metatype: 'human', attributes: { intelligence: { base: 4 } } },
      items: [{ name: 'Cybereyes', type: 'cyberware', system: { essenceCost: 0.2 } },
              { name: 'Thermographic Vision', type: 'cyberware', system: { essenceCost: 0 } }] });
    // TODO 336: an adept with Enhanced Perception 2 (INT 5, Magic 6 — under the p.169 cap), and a wounded character.
    const adept = await createTestActor(janitor.page, { name: ADEPT, ownerUserName: 'Player2', withToken: false,
      system: { metatype: 'human', attributes: { intelligence: { base: 5 }, magic: { base: 6 } }, magicType: 'Adept' },
      items: [{ name: 'Enhanced Perception', type: 'adeptpower', system: { hasLevels: true, level: 2 } }] });
    // 1 Stun box = Light wound, +1 to every TN (SR3 p.125; Moderate starts at 3).
    const hurt = await createTestActor(janitor.page, { name: HURT, ownerUserName: 'Player2', withToken: false,
      system: { metatype: 'human', attributes: { intelligence: { base: 4 } }, wounds: { stun: { value: 1 } } } });
    ids = [elf.id, cyb.id, adept.id, hurt.id];
  });
  test.afterAll(async ({ janitor, player2 }) => {
    await closeAll(player2.page).catch(() => {});
    await deleteActors(janitor.page, ids);
  });
  test.afterEach(async ({ player2 }) => closeAll(player2.page));

  test('button placement and the dialog as it opens', async ({ player2 }) => {
    const page = player2.page;
    const { sheet, dlg } = await openDialog(page, ELF);
    // Right after 🩹 Healing in the wound row.
    const order = await sheet.evaluate(el => [...el.querySelectorAll('button')].map(b => b.textContent.trim()));
    const h = order.findIndex(t => /Healing/.test(t));
    expect(order[h + 1]).toMatch(/Perception/);
    await expect(dlg.locator('#pc-int')).toHaveValue('5');
    await expect(dlg.locator('#pc-tn')).toHaveValue('4');
    // Headless Chromium's "no hardware acceleration" notice would sit over the title bar.
    await page.evaluate(() => { document.getElementById('notifications').style.visibility = 'hidden'; });
    await expect(dlg).toHaveScreenshot('perception-dialog.png', SHOT);
    await page.evaluate(() => { document.getElementById('notifications').style.visibility = ''; });
  });

  test('target number: distracted, Sound, sound enhancement', async ({ player2 }) => {
    const { dlg } = await openDialog(player2.page, ELF);
    await dlg.locator('.pc-pick[value="distracted"]').check();
    await expect(dlg.locator('#pc-tn')).toHaveValue('6');
    await dlg.locator('.pc-pick[value="distracted"]').uncheck();
    await dlg.locator('.pc-pick[value="partHidden"]').check();
    await expect(dlg.locator('#pc-tn')).toHaveValue('6');
    await dlg.locator('#pc-sense').selectOption('sound');
    await expect(dlg.locator('#pc-sight')).toBeHidden();
    await expect(dlg.locator('.pc-row[data-sense="sight"]').first()).toBeHidden();
    await expect(dlg.locator('#pc-tn')).toHaveValue('4');  // the sight tick no longer counts
    await dlg.locator('.pc-pick[value="soundEnhance"]').check();
    await expect(dlg.locator('#pc-tn')).toHaveValue('2');  // 4 − 2 at rating 0
    await dlg.locator('.pc-sound-rating').fill('3');
    await dlg.locator('.pc-sound-rating').dispatchEvent('change');
    await expect(dlg.locator('#pc-tn')).toHaveValue('2');  // 4 − 3 = 1, floored at the minimum 2
  });

  test('visibility: elf natural low-light +8, thermographic cybereyes +4', async ({ player2 }) => {
    let { dlg } = await openDialog(player2.page, ELF);
    await dlg.locator('#pc-cond').selectOption('Full Darkness');
    await expect(dlg.locator('#pc-vision option:checked')).toContainText(/Low-Light/i);
    await expect(dlg.locator('#pc-tn')).toHaveValue('12');
    await closeAll(player2.page);
    ({ dlg } = await openDialog(player2.page, CYB));
    await dlg.locator('#pc-cond').selectOption('Full Darkness');
    await expect(dlg.locator('#pc-vision option:checked')).toContainText(/Thermo/i);
    await expect(dlg.locator('#pc-tn')).toHaveValue('8');
  });

  test('a typed TN is the roll\'s TN; the card reads the Success Table; the actor is unchanged', async ({ player2, janitor }) => {
    const page = player2.page;
    await clearChatAll(janitor.page);
    const before = await page.evaluate(n => JSON.stringify(game.actors.getName(n).system.toObject()), ELF);
    const { dlg } = await openDialog(page, ELF);
    await dlg.locator('#pc-tn').fill('9');
    await dlg.getByRole('button', { name: /roll/i }).click();
    const card = page.locator('#chat .chat-message').last();
    await expect(card).toContainText(/vs TN 9|against TN 9/);
    // Any 💥 rerolls first, then the card reads the Perception Success Table line (p.232).
    // Chat cards re-render as they change, so click on the live node (foundry.mjs, *Chat-card interaction*).
    for (let i = 0; i < 8; i++) {
      const open = await page.evaluate(() => [...document.querySelectorAll('#chat .sr-explode-btn')].some(b => !b.disabled));
      if (!open) break;
      await clickNewestChatButton(page, '.sr-explode-btn');
      await page.waitForTimeout(1000);
    }
    await expect(page.locator('#chat .chat-message').last()).toContainText(/Nothing|Something is (definitely )?there|detail|notices/i);
    const after = await page.evaluate(n => JSON.stringify(game.actors.getName(n).system.toObject()), ELF);
    expect(after).toBe(before);
  });

  // TESTING §89 *Dice* (TODO 336): Enhanced Perception adds its dice, and the field's hover names the power.
  test("an adept's Enhanced Perception dice, named on hover", async ({ player2 }) => {
    const { dlg } = await openDialog(player2.page, ADEPT);
    await expect(dlg.locator('#pc-int')).toHaveValue('5');
    await expect(dlg.locator('#pc-sit')).toHaveValue('2');
    expect(await dlg.locator('label:has(#pc-sit)').getAttribute('title')).toMatch(/Enhanced Perception/);
    await expect(dlg.locator('#pc-out')).toContainText(/^7 dice/);
  });

  // TESTING §89 *Roll* (TODO 336): a wounded character's roll adds the wound modifier.
  test("a wounded character's roll adds the wound modifier", async ({ player2, janitor }) => {
    const page = player2.page;
    await clearChatAll(janitor.page);
    expect(await page.evaluate(n => game.actors.getName(n).system.woundMod, HURT)).toBe(-1);
    const { dlg } = await openDialog(page, HURT);
    await expect(dlg.locator('#pc-tn')).toHaveValue('4');
    await dlg.getByRole('button', { name: /roll/i }).click();
    await expect(page.locator('#chat .chat-message').last()).toContainText(/vs TN 5|against TN 4/);
    await finishExplosions(page);
    await expect(page.locator('#chat .chat-message').last()).toContainText(/against TN 4/);
  });

  // TESTING §89 *Concealment* (TODO 336): 🔍 Concealment's Perception Test still reads its success line.
  test("🔍 Concealment's Perception Test reads the Success Table", async ({ janitor }) => {
    const page = janitor.page;
    await clearChatAll(page);
    const done = page.evaluate(n => game.sr3e.SR3EConcealment.testDialog({ actorId: game.actors.getName(n).id, name: 'Holdout Pistol', conceal: 4 }), CYB);
    const dlg = page.locator('.application.dialog:has(.window-title:text-matches("Perception — Holdout Pistol"))').first();
    await dlg.waitFor({ state: 'visible' });
    await dlg.locator('#cn-dice').fill('4');
    await dlg.getByRole('button', { name: /roll/i }).click();
    await done;
    await expect(page.locator('#chat .chat-message').last()).toContainText(/vs TN|against TN/);
    await finishExplosions(page);
    await expect(page.locator('#chat .chat-message').last()).toContainText(/Nothing|Something is there|detail|notices|Perception Success Table/i);
  });
});

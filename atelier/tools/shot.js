/* Charge l'app dans un navigateur sans tête (taille iPhone), lance les auto-tests, prend des captures. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '../build/index.html'));
  await page.waitForTimeout(500);
  const tests = await page.evaluate(() => EA.runTests());
  tests.forEach(t => console.log(t[0].padEnd(5), t[1]));
  await page.screenshot({ path: path.resolve(__dirname, '../shots/home.png') });
  // entre dans le profil d'Amicie sans l'histoire ni le cadeau pour voir la carte
  await page.evaluate(() => { const p = EA.state().profiles[0]; p.intro = true; p.gift.day = dayKey(); S.active = p.id; renderMap(p); });
  await page.waitForTimeout(400); await page.screenshot({ path: path.resolve(__dirname, '../shots/map-ami.png') });
  await page.evaluate(() => { const p = EA.state().profiles[1]; p.intro = true; p.gift.day = dayKey(); S.active = p.id; for (let i = 0; i < 11; i++) Game.complete(p, Game.node(p, i), { ok: 5, total: 6 }); p.coins = 80; renderMap(p); });
  await page.waitForTimeout(400); await page.screenshot({ path: path.resolve(__dirname, '../shots/map-bas.png') });
  console.log('ERREURS JS :', errors.length ? errors : 'aucune');
  await browser.close();
})();

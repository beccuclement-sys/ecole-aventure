/* Capture chaque jeu à chaque niveau (taille iPhone) pour le contrôle visuel énoncé ↔ image. */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
  const out = path.resolve(__dirname, process.env.GOUT || '../shots/g'); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '../build/index.html'));
  await page.evaluate(() => { S.sound.voice = false; S.sound.fx = false; S.profiles.forEach(p => { p.intro = true; }); });
  const skills = await page.evaluate(() => SKILL_LIST.map(s => ({ id: s.id, band: s.band })));
  let n = 0;
  for (const s of skills){
    if (only && !only.test(s.id)) continue;
    for (let L = 1; L <= 3; L++){
      await page.evaluate(({ id, band, L }) => { const p = S.profiles[band === 'A' ? 0 : 1]; Overlay.close(); Engine.st(p, id).intro = 1; Play.start(p, { id:'free-g', z:0, kind:'m', sk:[id] }, { free:true, skills:[id, id, id], level: L + 1 }); }, { id: s.id, band: s.band, L });
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(out, s.id + '_' + L + '.png') }); n++;
    }
  }
  console.log(n, 'captures ; erreurs JS :', errors.length ? [...new Set(errors)] : 'aucune');
  await browser.close();
})();

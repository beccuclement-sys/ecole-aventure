/* Captures du déroulé réel (sans mode rapide) : histoire, cadeau, mission, récompenses, sur plusieurs écrans. */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const browser = await chromium.launch(); const errors = []; const C = (page, sel) => page.evaluate(s => document.querySelector(s).click(), sel);
  const shots = path.resolve(__dirname, '../shots/flow'); require('fs').mkdirSync(shots, { recursive: true });
  const run = async (name, vp, pid, steps) => {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(name + ': ' + e.message));
    await page.goto('file://' + path.resolve(__dirname, '../build/index.html'));
    await page.evaluate(() => { S.sound.voice = false; S.sound.fx = false; S.sync.on = false; });
    let i = 0; const snap = async tag => { await page.screenshot({ path: path.join(shots, name + '-' + String(i++).padStart(2, '0') + '-' + tag + '.png') }); };
    await steps(page, snap, pid); await ctx.close();
  };
  const full = async (page, snap, pid) => {
    await snap('accueil');
    await C(page, '.who-card[data-id="' + pid + '"]'); await page.waitForTimeout(500); await snap('histoire1');
    for (let k = 0; k < 3; k++){ await C(page, '#st-next'); await page.waitForTimeout(350); if (k === 1) await snap('histoire3'); }
    await C(page, '#st-next'); await page.waitForTimeout(500); await snap('cadeau');
    await C(page, '#rw-pack'); await page.waitForTimeout(500); await snap('cadeau-ouvert');
    await C(page, '#rw-next'); await page.waitForTimeout(400); await snap('carte');
    await C(page, '#m-play'); await page.waitForTimeout(500); await snap('mission');
    await page.evaluate(() => { const b = document.querySelector('.opt:not(.okk)'); if (b) b.click(); }); await page.waitForTimeout(600); await snap('erreur');
    for (let k = 0; k < 12; k++){
      const st = await page.evaluate(() => ({ scr: currentScreen, ov: Overlay.isOpen(), busy: Play.busy, type: Play.act && Play.act.type }));
      if (st.scr !== 'scr-play' || st.ov) break;
      if (!st.busy){ await page.evaluate(() => { const a = Play.act; const q = s => [...document.querySelectorAll('#p-body ' + s)];
        if (a.type === 'pick') q('.opt.okk')[0].click(); else if (a.type === 'multi') a.items.forEach((x, i) => { if (x.ok) q('.multi .opt')[i].click(); }); else if (a.type === 'count') q('.tok').forEach(t => t.click()); else Play.right(null); });
        await page.waitForTimeout(250); if (k === 0) await snap('reussi'); }
      await page.waitForTimeout(1100);
    }
    await page.waitForTimeout(1800); await snap('fin-mission');
    await C(page, '#rw-next'); await page.waitForTimeout(500); await snap('paquet');
    await C(page, '#rw-pack'); await page.waitForTimeout(600); await snap('carte-gagnee');
    await C(page, '#rw-next'); await page.waitForTimeout(500); await snap('carte-apres');
  };
  await run('iphone-ami', { width: 390, height: 844 }, 'ami', full);
  await run('petit-bas', { width: 375, height: 667 }, 'bas', full);
  await run('ipad-bas', { width: 820, height: 1180 }, 'bas', async (page, snap, pid) => {
    await snap('accueil'); await page.evaluate(() => { const p = S.profiles[1]; p.intro = true; p.gift.day = dayKey(); for (let i = 0; i < 20; i++) Game.complete(p, Game.node(p, i), { ok: 6, total: 6 }); S.active = p.id; renderMap(p); });
    await page.waitForTimeout(300); await snap('carte'); await C(page, '#m-play'); await page.waitForTimeout(400); await snap('mission');
    await page.evaluate(() => { Overlay.close(); Play.start(S.profiles[1], { id:'free-g', z:0, kind:'m', sk:['b_stand'] }, { free:true, skills:['b_stand','b_memory','b_chemin'], level: 2 }); }); await page.waitForTimeout(300); await snap('stand');
  });
  await run('paysage-ami', { width: 844, height: 390 }, 'ami', async (page, snap) => {
    await snap('accueil'); await page.evaluate(() => { const p = S.profiles[0]; p.intro = true; p.gift.day = dayKey(); S.active = p.id; renderMap(p); }); await page.waitForTimeout(300); await snap('carte');
    await C(page, '#m-play'); await page.waitForTimeout(400); await snap('mission');
  });
  console.log('erreurs :', errors.length ? errors : 'aucune');
  await browser.close();
})();

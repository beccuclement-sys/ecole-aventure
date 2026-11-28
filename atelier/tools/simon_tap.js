/* Lumières, joué avec de vrais touchers (doigt sur iPhone, puis souris) : chaque toucher doit compter une seule fois.
   Bug de la 4.4.0 : un toucher comptait deux fois (pointerdown + click), donc deux lumières à la suite donnaient une erreur. */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const errors = []; let fail = 0;
  for (const touch of [true, false]){
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: touch, isMobile: touch });
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e)));
    await p.goto('file://' + path.resolve(__dirname, '../build/index.html'));
    await p.evaluate(() => { S.sound.voice = false; S.sound.fx = false; S.sync.on = false; S.profiles.forEach(q => { q.intro = true; q.gift.day = dayKey(); }); save();
      const q = profileById('bas'); q.arc.tok = 1; q.arc.nx = ARC_GAME_IDS.indexOf('simon'); save(); Overlay.close(); renderMap(q); document.getElementById('m-arc').click(); });
    for (const seq of [[0, 1, 2], [3, 3, 1], [2, 0, 2, 1]]){
      // attendre le tour de l'enfant, puis imposer la suite et la rejouer à la main
      await p.waitForFunction(() => EA.Arcade.g && EA.Arcade.g.phase === 'input', null, { timeout: 20000 });
      const before = await p.evaluate(s => { const g = EA.Arcade.g; g.seq = s.slice(); g.pos = 0; return { score: g.score, errors: g.errors }; }, seq);
      for (const i of seq){
        const box = await p.locator(`.spad[data-i="${i}"]`).boundingBox();
        const x = box.x + box.width / 2, y = box.y + box.height / 2;
        if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
        await p.waitForTimeout(260);
      }
      await p.waitForTimeout(300);
      const after = await p.evaluate(() => ({ score: EA.Arcade.g.score, errors: EA.Arcade.g.errors }));
      const ok = after.errors === before.errors && after.score === before.score + 1;
      if (!ok) fail++;
      console.log(`${ok ? 'OK ' : 'ERREUR'} ${touch ? 'doigt ' : 'souris'} suite ${seq.join('-')} : erreurs ${before.errors}→${after.errors}, réussites ${before.score}→${after.score}`);
    }
    await ctx.close();
  }
  console.log('erreurs JS :', errors.length ? [...new Set(errors)] : 'aucune');
  await b.close(); process.exit(fail || errors.length ? 1 : 0);
})();

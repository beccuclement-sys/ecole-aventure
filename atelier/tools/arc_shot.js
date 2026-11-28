/* Captures des jeux d'arcade (choix du jeu, règle en images, partie en cours) pour le contrôle visuel. */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = path.resolve(__dirname, '../shots'); const errors = [];
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const sizes = process.argv[2] === 'ipad' ? [['ami', 1024, 768], ['bas', 820, 1180]] : [['ami', 390, 844], ['bas', 390, 844]];
  for (const [pid, w, h] of sizes){
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: w < 500 });
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e)));
    await p.goto('file://' + path.resolve(__dirname, '../build/index.html'));
    await p.evaluate(id => { S.sound.voice = false; S.sound.fx = false; S.sync.on = false; S.profiles.forEach(q => { q.intro = true; q.gift.day = dayKey(); q.arc.tok = 1; }); save(); enterProfile(id); }, pid);
    await p.waitForTimeout(400);
    const tag = pid + '-' + w;
    for (const game of ['catch', 'simon', 'run', 'mole']){
      await p.evaluate(a => { const q = profileById(a.id); q.arc.tok = 1; q.arc.nx = ARC_GAME_IDS.indexOf(a.game); save(); renderMap(q); document.getElementById('m-arc').click(); }, { id: pid, game });
      await p.waitForTimeout(900); await p.screenshot({ path: `${out}/arcx-${tag}-${game}-1.png` });
      await p.waitForTimeout(game === 'simon' ? 3300 : 5200);
      for (let i = 0; i < 12; i++){ await p.evaluate(() => EA.Arcade.auto()); await p.waitForTimeout(160); }
      await p.screenshot({ path: `${out}/arcx-${tag}-${game}-2.png` });
      const st = await p.evaluate(() => { const g = EA.Arcade.g; return g && { game: g.game, score: g.score, errors: g.errors, shown: g.shown, t: +g.t.toFixed(1) }; });
      console.log(tag, JSON.stringify(st));
      await p.evaluate(() => { EA.Arcade.end(); }); await p.waitForTimeout(700);
      if (game === 'mole') await p.screenshot({ path: `${out}/arcx-${tag}-fin.png` });
      await p.evaluate(() => document.getElementById('rw-next').click()); await p.waitForTimeout(300);
    }
    await ctx.close();
  }
  console.log('erreurs JS :', errors.length ? errors : 'aucune'); await b.close();
})();

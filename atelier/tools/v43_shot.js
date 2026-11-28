/* Captures de contrôle de la 4.3.0 : gros bouton « réécouter », modèle de forme sans couleur, annonce du jeu, onglet Idées. */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const out = path.resolve(__dirname, '../shots/v43'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const errors = [];
  for (const [w, h, tag] of [[375, 667, 'se'], [390, 844, 'ip'], [820, 1180, 'ipad']]){
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: w < 500 });
    const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e)));
    await p.goto('file://' + path.resolve(__dirname, '../build/index.html'));
    await p.evaluate(() => { S.sound.voice = false; S.sound.fx = false; S.sync.on = false; S.profiles.forEach(q => { q.intro = true; q.gift.day = dayKey(); }); save(); });
    for (const [id, band] of [['a_formes', 'A'], ['b_syllabe', 'B'], ['a_compter', 'A'], ['b_monnaie', 'B']]){
      const ok = await p.evaluate(({ id, band }) => { const s = SKILL_LIST.find(x => x.id === id) || SKILL_LIST.find(x => x.band === band); const q = S.profiles[band === 'A' ? 0 : 1]; Overlay.close(); Engine.st(q, s.id).intro = 1; Play.start(q, { id:'free-g', z:0, kind:'m', sk:[s.id] }, { free:true, skills:[s.id, s.id, s.id], level: 2 }); return s.id; }, { id, band });
      await p.waitForTimeout(350); await p.screenshot({ path: `${out}/${tag}-jeu-${ok}.png` });
    }
    // attrape, formes, niveau 2 : le modèle doit être blanc
    await p.evaluate(() => { const q = S.profiles[0]; Overlay.close(); q.arc.tok = 1; q.arc.nx = 0; q.arc.g.catch.lvl = 2; q.arc.g.catch.seen = 1; const r0 = Arc.round; Arc.round = function(pp, av){ for (let i = 0; i < 200; i++){ const r = r0.call(Arc, pp, null); if (r.mode === 'forme') return r; } return r0.call(Arc, pp, av); }; save(); enterProfile('ami'); });
    await p.waitForTimeout(300); await p.evaluate(() => { document.getElementById('m-arc').click(); });
    await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${tag}-arc-forme-1.png` });
    await p.waitForTimeout(4200); await p.screenshot({ path: `${out}/${tag}-arc-forme-2.png` });
    await p.evaluate(() => { EA.Arcade.end(); }); await p.waitForTimeout(500);
    await p.evaluate(() => { Overlay.close(); const q = S.profiles[1]; q.arc.tok = 1; q.arc.nx = 2; void EA.Arcade.offer(q); }); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${tag}-offre.png` });
    await p.evaluate(() => { Overlay.close(); S.ideas = []; EA.Ideas.add('La voix va encore trop vite sur les syllabes.', 'bas'); EA.Ideas.add('Ajouter un jeu sur les jours de la semaine.', ''); EA.Ideas.markSent([S.ideas[0]]); Parent.tab = 'idees'; Parent.render(); });
    await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${tag}-idees.png`, fullPage: false });
    await ctx.close();
  }
  console.log('erreurs JS :', errors.length ? [...new Set(errors)] : 'aucune');
  await b.close();
})();

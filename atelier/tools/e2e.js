/* Parcours complet joué par un « enfant automatique » : toute l'aventure des deux enfants,
   tous les mini-jeux, les récompenses, les trésors, la salle de jeux, l'espace parents. */
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.goto('file://' + path.resolve(__dirname, '../build/index.html'));
  await page.evaluate(() => { EA.debug.fast = true; S.sound.voice = false; S.sound.fx = false; S.sync.on = false; save(); renderHome(); });
  const sleep = ms => page.waitForTimeout(ms);
  // l'enfant automatique : résout l'exercice affiché (avec parfois une erreur d'abord)
  const solve = () => page.evaluate(async () => {
    const a = Play.act, body = document.getElementById('p-body'), q = s => [...body.querySelectorAll(s)], w = ms => new Promise(r => setTimeout(r, ms));
    const oops = Math.random() < 0.25;
    if (a.type === 'pick'){ if (oops){ const bad = q('.opt:not(.okk)')[0]; if (bad) bad.click(); await w(20); } q('.opt.okk')[0].click(); }
    else if (a.type === 'apick'){ q('.aopt .ear')[0].click(); if (oops){ const bad = q('.aopt:not(.okk) .pickme')[0]; if (bad) bad.click(); await w(20); } q('.aopt.okk .pickme')[0].click(); }
    else if (a.type === 'multi'){ const os = q('.multi .opt'); if (oops){ const i = a.items.findIndex(x => !x.ok); os[i].click(); await w(20); } a.items.forEach((x, i) => { if (x.ok) os[i].click(); }); }
    else if (a.type === 'count'){ for (const t of q('.field .tok')){ t.click(); await w(8); } await w(30); const o = q('.opt.okk')[0]; if (o) o.click(); }
    else if (a.type === 'give'){
      const toks = q('.field .tok'); let need = a.n;
      if (oops){ document.querySelector('.btn.go').click(); await w(20); }
      if (a.values){ const vals = toks.map(t => t.querySelector('.c2') ? 2 : 1); for (let pass = 0; pass < 2; pass++) vals.forEach((v, i) => { if (need >= v && !toks[i].classList.contains('hit') && (pass === 1 || v === 2)){ toks[i].click(); need -= v; } }); }
      else for (let i = 0; i < a.n; i++) toks[i].click();
      await w(10); document.querySelector('.btn.go').click();
    }
    else if (a.type === 'sort'){ const bins = q('.bin'); for (const it of a.items){ if (oops && it === a.items[0]){ bins[a.bins.findIndex(b => b.k !== it.k)].click(); await w(10); } bins[a.bins.findIndex(b => b.k === it.k)].click(); await w(10); } }
    else if (a.type === 'memory'){ const cs = q('.mcard'); if (oops){ const x = cs[0], y = cs.find(c => c.dataset.p !== x.dataset.p); x.click(); y.click(); await w(40); }
      const ids = [...new Set(cs.map(c => c.dataset.p))]; for (const id of ids){ for (const c of cs.filter(c => c.dataset.p === id)){ c.click(); await w(8); } } }
    else if (a.type === 'order' || a.type === 'build'){
      const tiles = () => q('.tile:not(.used)');
      if (oops && a.answer.length > 1 && new Set(a.answer).size > 1){ for (const k of a.answer.slice().reverse()){ const t = tiles().find(t => t.dataset.k === String(k)); if (t) t.click(); } await w(40); }
      for (let guard = 0; guard < 4 && !Play.busy && Play.act === a; guard++){ const sl = q('.slot'); if (sl.length !== a.answer.length) break; const need = a.answer.map((k, i) => sl[i].classList.contains('full') ? null : k); for (const k of need){ if (k === null) continue; const t = tiles().find(t => t.dataset.k === String(k)); if (t) t.click(); } await w(40); }
    }
    else if (a.type === 'path'){ const btn = d => document.querySelector('.pad [data-d="' + d + '"]'); if (oops && !a.program){ btn('U').click(); btn('U').click(); btn('U').click(); btn('U').click(); btn('L').click(); btn('L').click(); btn('L').click(); btn('L').click(); }
      if (a.program){ a.solution.forEach(d => btn(d).click()); btn('go').click(); }
      else { /* après des faux pas éventuels, on repart de la position courante : on rejoue un plus court chemin */
        const cells = q('.pcell'), n = a.size, hero = cells.findIndex(c => c.textContent && !['🥚', '🌵'].includes(c.textContent));
        const dist = {}, prev = {}; const queue = [hero]; dist[hero] = 0; const goal = a.gy * n + a.gx;
        while (queue.length){ const c = queue.shift(), x = c % n, y = Math.floor(c / n); [[1,0,'R'],[-1,0,'L'],[0,1,'D'],[0,-1,'U']].forEach(([dx, dy, d]) => { const nx = x + dx, ny = y + dy, k = ny * n + nx; if (nx < 0 || ny < 0 || nx >= n || ny >= n || a.rocks.includes(k) || k in dist) return; dist[k] = dist[c] + 1; prev[k] = [c, d]; queue.push(k); }); }
        const pathD = []; let c = goal; while (c !== hero){ pathD.unshift(prev[c][1]); c = prev[c][0]; } pathD.forEach(d => btn(d).click()); } }
    else if (a.type === 'trace'){
      const svg = body.querySelector('svg'), r = svg.getBoundingClientRect(), strokes = TRACE_GLYPHS[a.glyph];
      const ev = (type, p) => svg.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: r.left + p[0] / 100 * r.width, clientY: r.top + p[1] / 100 * r.height, pointerId: 1 }));
      if (oops){ ev('pointerdown', [5, 5]); ev('pointermove', [9, 9]); ev('pointerup', [9, 9]); }
      for (const s of strokes){ const pts = EA.Trace.resamplePath(s, 3); ev('pointerdown', pts[0]); pts.forEach(p => ev('pointermove', p)); ev('pointerup', pts[pts.length - 1]); await w(5); }
    }
    return a.type + ':' + a.skill;
  });
  const arc = { offers: 0, games: 0, hits: 0 };
  /* le jeu d'arcade : l'enfant automatique touche les bons objets (et parfois un mauvais) jusqu'à la fin de la partie */
  const arcade = async () => {
    if (await page.evaluate(() => currentScreen) !== 'scr-arcade') return false;
    arc.games++; const game = await page.evaluate(() => EA.Arcade.g && EA.Arcade.g.game); arc[game] = (arc[game] || 0) + 1;
    for (let i = 0; i < 600; i++){
      const st = await page.evaluate(() => { if (currentScreen !== 'scr-arcade' || Overlay.isOpen()) return null; return { did: EA.Arcade.auto() }; });
      if (!st) break; if (st.did) arc.hits++;
      await sleep(30);
    }
    return true;
  };
  const overlays = async () => { for (let i = 0; i < 80; i++){ const done = await page.evaluate(() => { const o = document.getElementById('overlay'); if (!o.classList.contains('on')) return currentScreen === 'scr-arcade' ? 'arcade' : true; const go = o.querySelector('#a-go'); if (go){ (Math.random() < 0.6 ? go : o.querySelector('#a-later')).click(); return 'offer'; } if (o.querySelector('.arc-pick')) throw new Error('écran de choix du jeu encore présent'); const b = o.querySelector('#rw-pack') || o.querySelector('#rw-next') || o.querySelector('#st-next') || o.querySelector('#gv-yes') || o.querySelector('#q-no'); if (b) b.click(); return false; }); if (done === 'offer'){ arc.offers++; await sleep(40); continue; } if (done === 'arcade'){ await arcade(); continue; } if (done) return; await sleep(25); } };
  const seen = {}; const types = {};
  for (const pid of ['ami', 'bas']){
    await page.evaluate(id => document.querySelector('.who-card[data-id="' + id + '"]').click(), pid);
    await sleep(60); await overlays(); await sleep(60); await overlays();
    const total = await page.evaluate(id => Game.path(profileById(id)).length, pid);
    for (let n = 0; n < total + 2; n++){
      await overlays();
      const before = await page.evaluate(id => profileById(id).pos, pid);
      await page.evaluate(() => document.getElementById('m-play').click());
      await sleep(30);
      for (let guard = 0; guard < 60; guard++){
        const st = await page.evaluate(() => ({ scr: currentScreen, ov: Overlay.isOpen(), busy: Play.busy, act: Play.act && Play.act.sig, idx: Play.idx }));
        if (st.scr !== 'scr-play' || st.ov) break;
        if (!st.busy){ const t = await solve(); seen[t.split(':')[1]] = 1; types[t.split(':')[0]] = (types[t.split(':')[0]] || 0) + 1; }
        await sleep(45);
      }
      await sleep(40); await overlays(); await sleep(30); await overlays();
      const after = await page.evaluate(id => profileById(id).pos, pid);
      if (after !== before + 1){ errors.push(pid + ' : étape ' + before + ' non franchie (pos ' + after + ', écran ' + await page.evaluate(() => currentScreen + ' / ' + (Play.act && Play.act.type + ' ' + Play.act.sig)) + ')'); break; }
    }
    const r = await page.evaluate(id => { const p = profileById(id); return { pos: p.pos, stars: Game.stars(p), coins: p.coins, cards: Object.keys(p.cards).length, missions: p.stats.missions, evo: Game.evo(p), trophies: p.trophies.length, loops: p.loops, zones: Game.zonesDone(p), given: p.given, skills: Object.keys(p.skills).length }; }, pid);
    console.log(pid, JSON.stringify(r));
    await page.screenshot({ path: path.resolve(__dirname, '../shots/e2e-map-' + pid + '.png') });
    // trésors, boutique, tirelire, salle de jeux
    await page.evaluate(() => document.getElementById('m-treasure').click()); await sleep(40);
    await page.screenshot({ path: path.resolve(__dirname, '../shots/e2e-album-' + pid + '.png') });
    await page.evaluate(() => { document.querySelector('.card:not(.miss)').click(); document.querySelector('.tab[data-t="shop"]').click(); }); await sleep(40);
    await page.evaluate(() => { const b5 = document.getElementById('bk20'); if (b5) b5.click(); }); await sleep(30);
    await page.evaluate(() => { document.querySelectorAll('.item')[0].click(); }); await sleep(40);
    await page.evaluate(() => { document.querySelectorAll('.item')[2].click(); }); await sleep(40);
    await page.screenshot({ path: path.resolve(__dirname, '../shots/e2e-shop-' + pid + '.png') });
    await page.evaluate(() => { document.querySelector('.tab[data-t="trophy"]').click(); }); await sleep(30);
    await page.screenshot({ path: path.resolve(__dirname, '../shots/e2e-trophy-' + pid + '.png') });
    await page.evaluate(() => { document.getElementById('t-back').click(); document.getElementById('m-games').click(); }); await sleep(40);
    await page.screenshot({ path: path.resolve(__dirname, '../shots/e2e-games-' + pid + '.png') });
    await page.evaluate(() => document.querySelector('.game:not(.lock)').click()); await sleep(40);
    for (let guard = 0; guard < 20; guard++){ const st = await page.evaluate(() => ({ scr: currentScreen, ov: Overlay.isOpen(), busy: Play.busy })); if (st.scr !== 'scr-play' || st.ov) break; if (!st.busy) await solve(); await sleep(45); }
    await sleep(40); await overlays(); await sleep(30);
    await page.evaluate(() => document.getElementById('m-home').click()); await sleep(40);
  }
  // espace parents
  await page.evaluate(() => { document.getElementById('btn-parent').click(); }); await sleep(30);
  await page.evaluate(() => { const q = document.querySelector('.gate .q').textContent.match(/(\d+) \+ (\d+)/); const s = String(Number(q[1]) + Number(q[2])); [...s].forEach(d => document.querySelector('.keys [data-k="' + d + '"]').click()); }); await sleep(40);
  await page.screenshot({ path: path.resolve(__dirname, '../shots/e2e-parent-suivi.png'), fullPage: false });
  for (const t of ['reglages', 'outils']){ await page.evaluate(t => document.querySelector('#scr-parent .tab[data-t="' + t + '"]').click(), t); await sleep(40); await page.screenshot({ path: path.resolve(__dirname, '../shots/e2e-parent-' + t + '.png') }); }
  await page.evaluate(() => document.getElementById('t-run').click()); await sleep(300);
  console.log('auto-tests :', await page.evaluate(() => document.getElementById('t-out').textContent));
  const all = await page.evaluate(() => SKILL_LIST.map(s => s.id));
  console.log('jeux joués :', Object.keys(seen).length + '/' + all.length, '| jamais joués :', all.filter(id => !seen[id]).join(' ') || 'aucun');
  console.log('types :', JSON.stringify(types));
  // une partie d'arcade lancée depuis la carte (bouton 🕹️), jouée jusqu'au bout
  const arcMap = await page.evaluate(() => { const p = S.profiles[1]; p.arc.tok = 1; save(); enterProfile('bas'); return true; }); await sleep(80); await overlays();
  await page.evaluate(() => document.getElementById('m-arc').click()); await sleep(60); await overlays(); await sleep(60); await overlays();
  const arcSt = await page.evaluate(() => S.profiles.map(p => ({ id: p.id, parties: p.arc.plays, record: p.arc.best, niveau: p.arc.lvl, jetons: p.arc.tok })));
  console.log('arcade :', JSON.stringify(arc), JSON.stringify(arcSt));
  if (!arc.games || !arc.hits) errors.push('arcade : aucune partie jouée ou aucun objet attrapé');
  ['catch', 'simon', 'run', 'mole'].forEach(id => { if (!arc[id]) errors.push('arcade : le jeu « ' + id + ' » n’a jamais été joué'); });
  const arcPts = await page.evaluate(() => S.profiles.map(p => Object.keys(p.arc.g).map(id => id + ':' + p.arc.g[id].best).join(' ')));
  console.log('arcade, records par jeu :', JSON.stringify(arcPts));
  if (arcPts.some(s => /:0( |$)/.test(s))) errors.push('arcade : un jeu n’a marqué aucun point (' + arcPts.join(' | ') + ')');
  if (arcSt.some(a => !a.parties)) errors.push('arcade : un enfant n’a jamais joué');
  console.log('phrases dites sans enregistrement :', JSON.stringify(await page.evaluate(() => Object.keys(EA.Sound.absent))));
  console.log('ERREURS :', errors.length ? '\n' + [...new Set(errors)].slice(0, 12).join('\n') : 'aucune');
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();

/* Captures de contrôle de la 4.4.0 : équipements dessinés dans la mascotte (chaque objet seul, tenue complète
   à chaque taille de mascotte), et boutique avec le petit « ⇄ » de l'objet remplacé. */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const out = path.resolve(__dirname, '../shots/v44'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const errors = [];
  const ctx = await b.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e)));
  await p.goto('file://' + path.resolve(__dirname, '../build/index.html'));
  await p.evaluate(() => { S.sound.voice = false; S.sound.fx = false; S.sync.on = false; S.profiles.forEach(q => { q.intro = true; q.gift.day = dayKey(); }); save(); });
  for (const id of ['ami', 'bas']){
    await p.evaluate(id => {
      const q = S.profiles.find(x => x.id === id);
      const draw = (worn, st, mood) => { const qq = Object.assign({}, q, { worn }); const svg = q.theme === 'licorne' ? unicornSvg(st, mood, qq) : dinoSvg(st, mood, qq);
        return `<div style="display:inline-block;margin:6px;text-align:center;font:12px sans-serif"><div class="mascot st${st} ${mood}" data-theme="${q.theme}" style="--ms:150px;background:#f3f0ff;border-radius:16px">${svg}</div><div>${worn.join(' + ') || 'rien'}${st !== 2 ? ' · taille ' + st : ''}</div></div>`; };
      const by = {}; SHOP[id].forEach(it => { (by[it.at] = by[it.at] || []).push(it.id); });
      const full = Object.values(by).map(a => a[0]), full2 = Object.values(by).map(a => a[a.length - 1]);
      let h = '<div style="background:#fff;padding:8px">';
      h += SHOP[id].map(it => draw([it.id], 2, 'happy')).join('');
      h += '<hr>' + [0, 2, 4].map(st => draw(full, st, 'happy')).join('') + draw(full2, 4, 'happy') + draw(full, 3, 'cheer');
      document.body.innerHTML = h + '</div>';
    }, id);
    await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${id}-objets.png`, fullPage: true });
  }
  await b.close();
  // boutique, sur iPhone
  const b2 = await chromium.launch();
  const c2 = await b2.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const q = await c2.newPage(); q.on('pageerror', e => errors.push(String(e)));
  await q.goto('file://' + path.resolve(__dirname, '../build/index.html'));
  for (const id of ['ami', 'bas']){
    await q.evaluate(id => { S.sound.voice = false; S.sound.fx = false; S.sync.on = false; S.profiles.forEach(x => { x.intro = true; x.gift.day = dayKey(); });
      const p = S.profiles.find(x => x.id === id); p.coins = 300; p.owned = SHOP[id].slice(0, 6).map(x => x.id); p.worn = []; SHOP[id].slice(0, 4).forEach(it => Game.wear(p, it, true)); save();
      Overlay.close(); enterProfile(id); }, id);
    await q.waitForTimeout(400);
    await q.evaluate(id => { Treasure.open(S.profiles.find(x => x.id === id), 'shop'); }, id);
    await q.waitForTimeout(600); await q.screenshot({ path: `${out}/${id}-boutique.png` });
  }
  console.log('erreurs JS :', errors.length ? [...new Set(errors)] : 'aucune');
  await b2.close();
})();

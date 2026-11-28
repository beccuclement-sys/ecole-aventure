/* Synchronisation entre deux appareils, avec un faux serveur qui se comporte comme Firebase
   (il supprime les listes vides et les valeurs nulles, comme le vrai). */
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
let db = null; const prune = v => { if (v === null || v === undefined) return undefined; if (Array.isArray(v)){ const a = v.map(prune).filter(x => x !== undefined); return a.length ? a : undefined; } if (typeof v === 'object'){ const o = {}; Object.keys(v).forEach(k => { const x = prune(v[k]); if (x !== undefined) o[k] = x; }); return Object.keys(o).length ? o : undefined; } return v; };
const html = fs.readFileSync(path.resolve(__dirname, '../build/index.html'), 'utf8');
const server = http.createServer((req, res) => {
  const u = req.url.split('?')[0];
  if (u === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(html); }
  if (u === '/save.json'){
    if (req.method === 'GET'){ res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(db === undefined ? null : db)); }
    let body = ''; req.on('data', c => body += c); req.on('end', () => { db = prune(JSON.parse(body)); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{}'); }); return;
  }
  res.writeHead(404); res.end();
});
(async () => {
  await new Promise(r => server.listen(8791, r));
  const browser = await chromium.launch(); const errors = [];
  const mk = async name => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage(); page.on('pageerror', e => errors.push(name + ': ' + e.message)); page.on('dialog', d => d.accept());
    await page.goto('http://localhost:8791/'); await page.evaluate(() => { EA.debug.fast = true; S.sound.voice = false; S.sound.fx = false; S.sync.url = 'http://localhost:8791/save.json'; S.sync.on = true; save(); }); return page; };
  const A = await mk('A'), B = await mk('B');
  // A : Basile fait 3 étapes, achète un objet
  await A.evaluate(async () => { const p = S.profiles[1]; for (let i = 0; i < 3; i++) Game.complete(p, Game.node(p, i), { ok: 6, total: 6 }); Engine.record(p, 'b_lettres', true, 'x', 1); p.coins += 40; Game.buy(p, SHOP.bas[0]); touch(p); await Sync.run('test'); });
  // B (appareil neuf) : récupère tout, puis Amicie joue, et Basile dépense sur B
  const b1 = await B.evaluate(async () => { await Sync.run('test'); const p = S.profiles[1]; return { pos: p.pos, coins: p.coins, owned: p.owned.length, skills: Object.keys(p.skills).length, last: Sync.state.last }; });
  console.log('B après 1re synchro (doit reprendre Basile) :', JSON.stringify(b1));
  if (b1.pos !== 3 || b1.owned !== 1) errors.push('B n’a pas récupéré la progression de A');
  const coinsA = await A.evaluate(() => S.profiles[1].coins);
  if (b1.coins !== coinsA) errors.push('pièces différentes après synchro : A ' + coinsA + ' / B ' + b1.coins);
  await B.evaluate(async () => { const a = S.profiles[0]; Game.complete(a, Game.node(a, 0), { ok: 4, total: 4 }); const p = S.profiles[1]; Game.complete(p, Game.node(p, 3), { ok: 6, total: 6 }); touch(p); await Sync.run('test'); });
  // A (pendant ce temps hors-ligne) a aussi joué : étape 3 avec moins d'étoiles
  const a2 = await A.evaluate(async () => { const p = S.profiles[1]; const before = p.coins; Game.complete(p, Game.node(p, 3), { ok: 3, total: 6 }); const gainA = p.coins - before; await Sync.run('test'); const q = S.profiles[1]; return { pos: q.pos, stars3: q.nodes['0-3'].stars, coins: q.coins, ami: S.profiles[0].pos, gainA, cards: Object.keys(q.cards).length, last: Sync.state.last }; });
  console.log('A après fusion :', JSON.stringify(a2));
  if (a2.pos !== 4 || a2.stars3 !== 3 || a2.ami !== 1) errors.push('fusion incorrecte sur A');
  const b3 = await B.evaluate(async () => { await Sync.run('test'); const q = S.profiles[1]; return { pos: q.pos, coins: q.coins, cards: Object.keys(q.cards).length }; });
  console.log('B après fusion :', JSON.stringify(b3));
  if (b3.coins !== a2.coins) errors.push('les deux appareils ne tombent pas d’accord sur les pièces : A ' + a2.coins + ' / B ' + b3.coins);
  // remise à zéro parentale sur A : doit l'emporter partout
  await A.evaluate(async () => { const f = FAMILY[0], fresh = newProfile(f); fresh.wiped = now(); S.profiles[0] = fresh; touch(fresh); await Sync.run('test'); });
  const b4 = await B.evaluate(async () => { await Sync.run('test'); return S.profiles[0].pos; });
  if (b4 !== 0) errors.push('la remise à zéro ne s’est pas propagée');
  // rechargement : tout est conservé
  await B.reload(); const b5 = await B.evaluate(() => ({ pos: S.profiles[1].pos, v: APP_VERSION }));
  console.log('B après rechargement :', JSON.stringify(b5)); if (b5.pos !== 4) errors.push('progression perdue au rechargement');
  console.log('ERREURS :', errors.length ? errors : 'aucune');
  await browser.close(); server.close(); process.exit(errors.length ? 1 : 0);
})();

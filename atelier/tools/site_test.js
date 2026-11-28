/* Sert un dossier (copie du dépôt GitHub) en local et vérifie : démarrage, version, auto-tests,
   service worker (hors-ligne, mise à jour légère), et que le manifeste / l'icône sont bien dans <head>. */
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = path.resolve(process.argv[2]); let hits = [];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, s) => {
  let f = q.url.split('?')[0]; if (f.endsWith('/')) f += 'index.html';
  const p = path.join(dir, f); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  const buf = fs.readFileSync(p), etag = '"' + crypto.createHash('md5').update(buf).digest('hex') + '"';
  if (q.headers['if-none-match'] === etag) { hits.push('304 ' + f); s.writeHead(304, { ETag: etag }); return s.end(); }
  hits.push('200 ' + f); s.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', ETag: etag, 'Cache-Control': 'max-age=600' }); s.end(buf);
});
(async () => {
  await new Promise(r => srv.listen(8766, r)); const errors = [];
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto('http://localhost:8766/'); await p.waitForSelector('.home-ver');
  const info = await p.evaluate(() => ({ version: document.querySelector('.home-ver').textContent, mode: document.compatMode, title: document.title,
    manifestDansHead: !!document.head.querySelector('link[rel="manifest"]'), iconeDansHead: !!document.head.querySelector('link[rel="apple-touch-icon"]'), capableDansHead: !!document.head.querySelector('meta[name="apple-mobile-web-app-capable"]'),
    viewports: [...document.querySelectorAll('meta[name="viewport"]')].map(m => (m.parentNode.nodeName + ':' + m.content).slice(0, 60)), tests: EA.runTests().filter(r => r[0] !== 'OK').length }));
  console.log(JSON.stringify(info));
  await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await p.waitForTimeout(1500);
  hits = []; await p.reload(); await p.waitForSelector('.home-ver'); await p.waitForTimeout(800); console.log('rechargé :', hits.join(' ; '));
  await ctx.setOffline(true); await p.reload(); await p.waitForSelector('.home-ver'); console.log('hors-ligne :', await p.evaluate(() => document.querySelector('.home-ver').textContent + ' · ' + Object.keys(window.__EA_AUDIO).length + ' clips'));
  console.log('erreurs JS :', errors.length ? errors : 'aucune'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });

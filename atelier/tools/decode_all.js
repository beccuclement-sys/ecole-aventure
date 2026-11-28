// Vérifie dans le navigateur que TOUS les clips se décodent et ont une durée plausible.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.resolve(__dirname, '../build/index.html'));
  await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const S = EA.Sound; S.init(); const keys = Object.keys(window.__EA_AUDIO); let bad = [], tot = 0, min = 9, max = 0;
    for (const k of keys){ const buf = await S.decode(k); if (!buf || !(buf.duration > 0.15)) bad.push([k, buf && buf.duration]); else { tot += buf.duration; min = Math.min(min, buf.duration); max = Math.max(max, buf.duration); } }
    return { n: keys.length, bad, tot: Math.round(tot), min, max };
  });
  console.log(JSON.stringify(r), 'erreurs JS :', errs.length ? errs : 'aucune');
  await b.close();
})();

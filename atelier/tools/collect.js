/* Exécute les contenus sous Node : vérifie chaque générateur (des milliers de tirages)
   et dresse la liste exhaustive des phrases à enregistrer. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = path.join(__dirname, '..', 'src');
const files = ['00_core.js','10_vocab.js','20_gfx.js','21_gen_A.js','22_gen_B_math.js','23_gen_B_lire.js','24_gen_B_autres.js','30_engine.js','40_game.js','45_arcade.js'];
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') +
  '\n;globalThis.__X = { SKILL_LIST, SKILLS, SPEECH_STATIC, VOCAB_LIST, FAMILY, newProfile, ADVENTURES, PATHS, Engine, Game, S, NB, FEEDBACK, GS, SHOP, Arc, ARC_MODES, ARC_SAY };';
const ctx = { console, Math, Date, JSON, globalThis: {} }; ctx.globalThis = ctx;
vm.createContext(ctx); vm.runInContext(code, ctx, { filename: 'ea-content.js' });
const X = ctx.__X;
const N = Number(process.argv[2] || 3000);
const speech = new Map(); const errors = []; const stats = {};
const add = (x, src) => {
  if (x === null || x === undefined || x === '') return;
  if (Array.isArray(x)) return x.forEach(y => add(y, src));
  let l = 'fr', t = x, kind = 'p';
  if (typeof x === 'object'){ if (x.en){ l = 'en'; t = x.en; } else { errors.push('parole invalide dans ' + src + ' : ' + JSON.stringify(x)); return; } }
  if (typeof t !== 'string'){ errors.push('parole non texte dans ' + src); return; }
  if (t[0] === '§'){ kind = 's'; }
  const key = l + '|' + t;
  if (!speech.has(key)) speech.set(key, { l, t, kind, src });
};
X.SPEECH_STATIC.forEach(t => add(t, 'static'));
X.NB.forEach(t => add(t, 'nombres'));
const strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, '').replace(/\p{Extended_Pictographic}|️|‍/gu, '').trim();
const profiles = {}; X.FAMILY.forEach(f => profiles[f.band] = X.newProfile(f));
for (const sk of X.SKILL_LIST){
  add(sk.intro, sk.id + '.intro');
  if (!sk.intro) errors.push(sk.id + ' : pas de phrase d’introduction');
  const p = profiles[sk.band];
  const types = new Set(), sigs = [new Set(), new Set(), new Set()];
  for (let L = 1; L <= 3; L++) for (let i = 0; i < N; i++){
    let a;
    try { a = sk.gen(L, p); } catch(e){ errors.push(sk.id + ' L' + L + ' : exception ' + e.message); break; }
    const where = sk.id + ' L' + L;
    if (!a || !a.type || !a.sig || !a.text){ errors.push(where + ' : exercice incomplet'); break; }
    if (!a.say || !a.say.length) errors.push(where + ' : consigne non dite');
    types.add(a.type); sigs[L - 1].add(a.sig);
    add(a.say, where); add(a.repeat, where); if (a.hint) add(a.hint.say, where); if (a.done) add(a.done.say, where);
    add(a.countSay, where); add(a.tooMany, where); add(a.tooFew, where);
    const checkOpts = (opts, w) => {
      if (!Array.isArray(opts) || opts.length < 2){ errors.push(w + ' : moins de 2 choix (' + a.sig + ')'); return; }
      const oks = opts.filter(o => o.ok).length;
      if (oks !== 1) errors.push(w + ' : ' + oks + ' bonnes réponses (' + a.sig + ')');
      if (a.type !== 'apick'){
        const hs = opts.map(o => o.h);
        if (new Set(hs).size !== hs.length && !(a.sig.startsWith('intrus'))) errors.push(w + ' : deux choix identiques (' + a.sig + ')');
        hs.forEach(h => { if (h === undefined || String(h).includes('undefined')) errors.push(w + ' : choix « undefined » (' + a.sig + ')'); });
        if (sk.band === 'A' && !a.reading) hs.forEach(h => { if (/[a-zA-Zàâäéèêëîïôöùûüç]{3,}/.test(strip(h))) errors.push(w + ' : réponse à lire pour un pré-lecteur « ' + strip(h) + ' »'); });
      }
      opts.forEach(o => add(o.say, w));
    };
    if (a.type === 'pick' || a.type === 'apick') checkOpts(a.opts, where);
    if (a.ask){ add(a.ask.say, where); checkOpts(a.ask.opts, where + ' (question finale)'); }
    if (a.type === 'multi'){ if (!a.items.some(x => x.ok) || !a.items.some(x => !x.ok)) errors.push(where + ' : multi sans cible ou sans piège'); a.items.forEach(x => add(x.say, where)); }
    if (a.type === 'sort'){ a.items.forEach(x => { add(x.say, where); if (!a.bins.some(b => b.k === x.k)) errors.push(where + ' : objet sans panier'); }); }
    if (a.type === 'memory'){ if (a.pairs.length < 2) errors.push(where + ' : mémory trop petit'); a.pairs.forEach(x => add(x.say, where)); }
    if (a.type === 'order'){ if (a.tokens.length !== a.answer.length || a.tokens.length < 3) errors.push(where + ' : ordre invalide ' + a.sig); const ks = a.tokens.map(t => t.k); if (new Set(ks).size !== ks.length) errors.push(where + ' : jetons en double'); a.answer.forEach(k => { if (!ks.includes(k)) errors.push(where + ' : réponse hors jetons'); }); }
    if (a.type === 'build'){ const ts = a.tiles.filter(t => !t.extra).map(t => t.t).sort().join(); if (ts !== a.answer.slice().sort().join()) errors.push(where + ' : tuiles ≠ réponse ' + a.sig); }
    if (a.type === 'give'){ if (a.values){ if (a.values.reduce((x, y) => x + y, 0) < a.n) errors.push(where + ' : somme impossible'); } else if (a.pool < a.n) errors.push(where + ' : pas assez d’objets'); }
    if (a.type === 'path'){ let x = a.sx, y = a.sy; a.solution.forEach(d => { if (d === 'R') x++; if (d === 'L') x--; if (d === 'D') y++; if (d === 'U') y--; if (a.rocks.includes(y * a.size + x)) errors.push(where + ' : la solution traverse un rocher'); }); if (x !== a.gx || y !== a.gy) errors.push(where + ' : solution fausse'); }
    if (String(a.stage || '').includes('undefined') || a.text.includes('undefined')) errors.push(where + ' : « undefined » dans l’énoncé (' + a.sig + ')');
  }
  stats[sk.id] = { types: [...types].join('/'), variety: sigs.map(s => s.size).join('/') };
  if (sigs.some(s => s.size < 2)) errors.push(sk.id + ' : trop peu de variété ' + stats[sk.id].variety);
}
// chemins : toutes les compétences citées existent et sont de la bonne bande ; chacune est sur un chemin
for (const pid of Object.keys(X.PATHS)){
  const band = X.FAMILY.find(f => f.id === pid).band, used = new Set();
  X.PATHS[pid].forEach(n => n.sk.forEach(id => { used.add(id); if (!X.SKILLS[id]) errors.push('chemin ' + pid + ' : compétence inconnue ' + id); else if (X.SKILLS[id].band !== band) errors.push('chemin ' + pid + ' : ' + id + ' n’est pas de la bonne tranche d’âge'); }));
  X.SKILL_LIST.filter(s => s.band === band && !used.has(s.id)).forEach(s => errors.push('compétence jamais placée sur le chemin : ' + s.id));
  X.Game.allCards({ id: pid }).forEach(c => { add(c.w.nom, 'carte'); });
}
X.VOCAB_LIST.forEach(w => add(w.nom, 'vocab'));
// jeu d'arcade : chaque manche a une cible, des pièges distincts de la cible, et une consigne dite
let arcRounds = 0;
for (const mode of Object.keys(X.ARC_MODES)) for (let L = 1; L <= 3; L++) for (let i = 0; i < Math.min(N, 600); i++){
  const where = 'arcade ' + mode + ' L' + L; let r;
  try { r = X.ARC_MODES[mode].make(L); } catch(e){ errors.push(where + ' : exception ' + e.message); break; }
  arcRounds++;
  if (!r.goods.length || r.bads.length < 2) errors.push(where + ' : pas assez de cibles ou de pièges (' + r.sig + ')');
  const gk = new Set(r.goods.map(o => o.k)), gh = new Set(r.goods.map(o => o.h));
  r.bads.forEach(o => { if (gk.has(o.k) || gh.has(o.h)) errors.push(where + ' : un piège est identique à la cible (' + r.sig + ')'); if (String(o.h).includes('undefined')) errors.push(where + ' : dessin « undefined »'); });
  if (!r.say || !r.say.length) errors.push(where + ' : consigne non dite');
  add(r.say, where);
  if (X.ARC_MODES[mode].band === 'A') r.goods.concat(r.bads).forEach(o => { if (/[a-zA-Zàâäéèêëîïôöùûüç]{2,}/.test(strip(o.h))) errors.push(where + ' : quelque chose à lire pour un pré-lecteur « ' + strip(o.h) + ' »'); });
}
const list = [...speech.values()];
fs.mkdirSync(path.join(__dirname, '..', 'build'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'build', 'speech.json'), JSON.stringify(list, null, 0));
const chars = list.reduce((a, x) => a + x.t.length, 0);
console.log('compétences :', X.SKILL_LIST.length, '(A', X.SKILL_LIST.filter(s => s.band === 'A').length, '/ B', X.SKILL_LIST.filter(s => s.band === 'B').length + ')');
console.log('phrases à enregistrer :', list.length, '| fr', list.filter(x => x.l === 'fr').length, '| en', list.filter(x => x.l === 'en').length, '| syllabes', list.filter(x => x.kind === 's').length, '| caractères', chars, '| durée estimée ~', Math.round(chars / 14 + list.length * 0.25), 's');
if (process.argv.includes('--stats')) Object.keys(stats).forEach(k => console.log(' ', k.padEnd(20), stats[k].types.padEnd(12), stats[k].variety));
console.log(errors.length ? 'ERREURS (' + errors.length + ') :\n' + [...new Set(errors)].slice(0, 60).join('\n') : 'Aucune erreur de contenu.');
process.exit(errors.length ? 1 : 0);

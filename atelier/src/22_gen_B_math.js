/* ═════════════════════════════════════════════════════════════
   EXERCICES DE BASILE (5-6 ans, grande section → début CP)
   1) NOMBRES, CALCUL, GRANDEURS, HEURE, ARGENT, STAND
   Progression « concret → imagé → abstrait » (méthode de Singapour) :
   niveau 1 = objets, niveau 2 = boîtes de dix / dés, niveau 3 = chiffres.
   ═════════════════════════════════════════════════════════════ */
const B_COMPTABLES = ['pomme','etoile','ballon','poisson','coccinelle','biscuit','papillon','carotte','poussin','banane','oeuf','fraise','bonbon','citron','champignon','voiture'].map(V);
/* distracteurs numériques proches et distincts */
function numBads(n, cands, k, min, max){
  min = min === undefined ? 0 : min; max = max === undefined ? 99 : max;
  const out = [];
  for (const c of shuffle(cands)){ if (c !== n && c >= min && c <= max && !out.includes(c)) out.push(c); if (out.length === k) break; }
  let d = 1;
  while (out.length < k){ for (const c of [n + d, n - d]) if (c >= min && c <= max && c !== n && !out.includes(c) && out.length < k) out.push(c); d++; }
  return out;
}
const numOptions = (n, bads, render) => options(n, bads, render || (x => num(x)), x => NB[x] !== undefined ? NB[x] : null);
const qty = (L, e, n) => L === 1 ? group(e, n) : n <= 6 && rnd(3) === 0 ? dice(n) : rnd(2) ? tenframe(n) : group(e, n);

/* ---- Dénombrer ---- */
SK('b_denombrer', { subj:'math', icon:'🔢', name:'Compter une collection (jusqu’à 20)', intro:'On compte, et on trouve le bon nombre !',
  gen(L){
    const n = L === 1 ? rndInt(3, 6) : L === 2 ? rndInt(5, 10) : rndInt(9, 20), w = pick(B_COMPTABLES);
    if (L >= 2 && rnd(3) === 0){ // nombre → collection
      const bads = numBads(n, [n - 1, n + 1, n + 2, n - 2], 2, 1, 20);
      return { type:'pick', text:'Où y en a-t-il autant ?', say:['Regarde ce nombre.', 'Où y en a-t-il autant ?'], stage: num(n, 'xl'),
        opts: options(n, bads, x => x > 10 || rnd(2) ? tenframe(x) : group(w.e, x), null), hint:{ say:[PH.compte] }, sig: sig('den2', n) };
    }
    return { type:'pick', text:PH.combien, say:[PH.combien], stage: n > 10 ? tenframe(n) : qty(L, w.e, n),
      opts: numOptions(n, numBads(n, [n - 1, n + 1, n + 2, n - 2], 2, 1, 20)), hint:{ say:[PH.compte] }, sig: sig('den', n, w.id) };
  } });

/* ---- Reconnaître les nombres dits ---- */
SK('b_nombres', { subj:'math', icon:'🔟', name:'Lire les nombres (0 à 30)', intro:'Écoute le nombre, et touche-le !',
  gen(L){
    const n = L === 1 ? rndInt(0, 10) : L === 2 ? rndInt(10, 20) : rndInt(20, 30);
    const rev = n >= 12 && n % 11 !== 0 ? Number(String(n).split('').reverse().join('')) : n + 3;
    const bads = numBads(n, L === 1 ? [n + 1, n - 1, n + 2, 6, 9] : [rev, n - 10, n + 10, n + 1, n - 1], 3, 0, 31);
    const q = 'Écoute, et touche le bon nombre.';
    return { type:'pick', text:q, say:[q, NB[n]], repeat:[NB[n]], stage:'', opts: numOptions(n, bads), sig: sig('nb', n) };
  } });

/* ---- Comparer ---- */
SK('b_comparer', { subj:'math', icon:'⚖️', name:'Comparer deux nombres', intro:'Lequel est le plus grand ?',
  gen(L){
    const grand = pick([true, false]);
    const max = L === 3 ? 30 : 10, k = L === 3 ? 3 : 2;
    const vals = sample(Array.from({ length: max }, (_, i) => i + 1), k);
    const good = grand ? Math.max(...vals) : Math.min(...vals);
    const q = grand ? 'Touche le plus grand nombre.' : 'Touche le plus petit nombre.';
    const w = pick(B_COMPTABLES);
    return { type:'pick', text:q, say:[q], stage:'',
      opts: vals.map(x => ({ h: L === 1 ? `<div class="stack">${tenframe(x)}${num(x, 'sm')}</div>` : num(x), ok: x === good, say:[NB[x]] })), sig: sig('cmp', vals.join(','), grand) };
  } });

/* ---- La suite des nombres ---- */
const apres = n => 'Quel nombre vient juste après ' + NB[n] + ' ?';
const avant = n => 'Quel nombre vient juste avant ' + NB[n] + ' ?';
SK('b_suite_nb', { subj:'math', icon:'➡️', name:'Avant, après, le nombre qui manque', intro:'On range les nombres dans l’ordre.',
  gen(L){
    const tpl = L === 1 ? 'apres' : pick(['apres','avant','manque']);
    const max = L === 3 ? 28 : 9;
    if (tpl === 'manque'){
      const a = rndInt(L === 3 ? 8 : 1, max - 2), hole = rndInt(1, 2), seq = [a, a + 1, a + 2, a + 3], n = seq[hole];
      const q = 'Quel nombre manque ?';
      return { type:'pick', text:q, say:[q], stage: `<div class="seq">${seq.map((x, i) => i === hole ? '<span class="hole">?</span>' : num(x, 'sm')).join('')}</div>`,
        opts: numOptions(n, numBads(n, [n - 1, n + 1, n + 2, n - 2].filter(x => !seq.includes(x) || x === n), 2, 0, 31)), sig: sig('mq', a, hole) };
    }
    const n = tpl === 'apres' ? rndInt(L === 3 ? 10 : 0, max) : rndInt(L === 3 ? 10 : 1, max + 1);
    const ans = tpl === 'apres' ? n + 1 : n - 1, q = tpl === 'apres' ? apres(n) : avant(n);
    const stage = `<div class="seq">${tpl === 'apres' ? num(n, 'sm') + '<span class="arrow">➜</span><span class="hole">?</span>' : '<span class="hole">?</span><span class="arrow">➜</span>' + num(n, 'sm')}</div>`;
    return { type:'pick', text:q, say:[q], stage, opts: numOptions(ans, numBads(ans, [n, tpl === 'apres' ? n + 2 : n - 2, n + 1, n - 1], 2, 0, 31)), sig: sig(tpl, n) };
  } });

/* ---- Ranger des nombres ---- */
SK('b_ranger_nb', { subj:'math', icon:'📶', name:'Ranger des nombres', intro:'Range les nombres, du plus petit au plus grand.',
  gen(L){
    const k = L === 1 ? 3 : L === 2 ? 4 : 5, max = L === 1 ? 6 : L === 2 ? 10 : 30;
    const vals = sample(Array.from({ length: max }, (_, i) => i + 1), k).sort((a, b) => a - b);
    const q = 'Range les nombres, du plus petit au plus grand.';
    return { type:'order', text:q, say:[q], tokens: vals.map(x => ({ h: num(x, 'sm'), k: String(x) })), answer: vals.map(String), sig: sig('rng', vals.join(',')) };
  } });

/* ---- Compléments à 5 et à 10 ---- */
SK('b_complement', { subj:'math', icon:'🧩', name:'Compléter pour faire 5, pour faire 10', intro:'Combien en manque-t-il ?',
  gen(L){
    const total = L === 1 ? 5 : 10, a = rndInt(1, total - 1), ans = total - a;
    const q = total === 5 ? 'Combien en manque-t-il pour faire cinq ?' : 'Combien en manque-t-il pour faire dix ?';
    let frame = '';
    if (L === 1){ for (let i = 0; i < 5; i++) frame += `<i class="${i < a ? 'on' : ''}"></i>`; frame = `<div class="tenf five" style="--tf:#2e8b57">${frame}</div>`; }
    const stage = L === 1 ? frame : L === 2 ? tenframe(a, '#2e8b57') : `<div class="op">${num(a, 'sm')}<b>+</b><span class="hole">?</span><b>=</b>${num(10, 'sm')}</div>`;
    return { type:'pick', text:q, say:[q], stage, opts: numOptions(ans, numBads(ans, [ans + 1, ans - 1, a, ans + 2], 2, 0, 10)),
      hint:{ say:['Compte les cases vides.'] }, sig: sig('cpl', total, a) };
  } });

/* ---- Petites histoires de calcul (phrases à UN nombre chacune, enregistrées une à une) ---- */
const HIST = {
  add: [
    { o:'pomme',   s1: a => 'Le petit dinosaure a ' + NB[a] + ' pommes.',  s2: b => 'Il en trouve encore ' + NB[b] + '.',       q:'Combien en a-t-il maintenant ?' },
    { o:'oiseau',  s1: a => 'Il y a ' + NB[a] + ' oiseaux sur la branche.', s2: b => 'Il en arrive encore ' + NB[b] + '.',      q:'Combien y en a-t-il maintenant ?' },
    { o:'ballon',  s1: a => 'Tu as ' + NB[a] + ' ballons.',                s2: b => 'On t’en donne encore ' + NB[b] + '.',     q:'Combien en as-tu maintenant ?' },
    { o:'biscuit', s1: a => 'Il y a ' + NB[a] + ' biscuits dans la boîte.', s2: b => 'Papa en ajoute ' + NB[b] + '.',           q:'Combien y en a-t-il maintenant ?' },
  ],
  sub: [
    { o:'pomme',   s1: a => 'Le petit dinosaure a ' + NB[a] + ' pommes.',  s2: b => 'Il en mange ' + NB[b] + '.',               q:'Combien lui en reste-t-il ?' },
    { o:'oiseau',  s1: a => 'Il y a ' + NB[a] + ' oiseaux sur la branche.', s2: b => 'Il y en a ' + NB[b] + ' qui s’envolent.', q:'Combien en reste-t-il ?' },
    { o:'ballon',  s1: a => 'Tu as ' + NB[a] + ' ballons.',                s2: b => 'Il y en a ' + NB[b] + ' qui s’envolent.', q:'Combien t’en reste-t-il ?' },
    { o:'biscuit', s1: a => 'Il y a ' + NB[a] + ' biscuits dans la boîte.', s2: b => 'Tu en manges ' + NB[b] + '.',             q:'Combien en reste-t-il ?' },
  ],
};
function genCalc(op){
  return function(L){
    const max = L === 1 ? 5 : 10;
    let a, b;
    if (op === 'add'){ a = rndInt(2, max - 1); b = rndInt(1, max - a); if (b === 1 && rnd(2)) b = Math.min(2, max - a) || 1; }
    else { a = rndInt(3, max); b = rndInt(1, a - 1); }
    if (b < 2 && a > 3 && op === 'sub') b = 2;
    const res = op === 'add' ? a + b : a - b, sym = op === 'add' ? '+' : '−';
    const h = pick(HIST[op]), w = V(h.o);
    const story = L >= 2 && b >= 2 && rnd(2) === 0;
    let stage;
    if (L === 3 && !story) stage = `<div class="op">${num(a, 'sm')}<b>${sym}</b>${num(b, 'sm')}<b>=</b><span class="hole">?</span></div>`;
    else if (op === 'add') stage = `<div class="op">${group(w.e, a)}<b>+</b>${group(w.e, b)}</div>`;
    else { let g = ''; for (let i = 0; i < a; i++) g += `<span class="em ${i >= a - b ? 'gone' : ''}">${w.e}</span>`; stage = `<div class="grp" style="--c:${a <= 3 ? a : a === 4 ? 2 : a <= 6 ? 3 : 5}">${g}</div>`; }
    const q = story ? null : op === 'add' ? 'Combien y en a-t-il en tout ?' : 'Combien en reste-t-il ?';
    const say = story ? [h.s1(a), h.s2(b), h.q] : [q];
    return { type:'pick', text: story ? h.s1(a) + ' ' + h.s2(b) + ' ' + h.q : q, say, repeat: story ? say : null, stage,
      opts: numOptions(res, numBads(res, [res + 1, res - 1, a, op === 'add' ? b : a + b, res + 2], 2, 0, 20)),
      hint:{ say:[op === 'add' ? 'Compte-les tous ensemble.' : 'Compte ceux qui restent.'] }, done:{ say:['Ça fait', NB[res]] }, sig: sig(op, a, b, story) };
  };
}
SK('b_addition',     { subj:'math', icon:'➕', name:'Ajouter (jusqu’à 10)',  intro:'On ajoute : ça fait combien en tout ?', gen: genCalc('add') });
SK('b_soustraction', { subj:'math', icon:'➖', name:'Enlever (jusqu’à 10)',  intro:'On enlève : combien en reste-t-il ?', gen: genCalc('sub') });

/* ---- Doubles ---- */
const doubleDe = n => 'Combien font ' + NB[n] + ' plus ' + NB[n] + ' ?';
SK('b_doubles', { subj:'math', icon:'👯', name:'Les doubles', intro:'Les doubles : deux fois le même nombre !',
  gen(L){
    const n = L === 1 ? rndInt(1, 3) : L === 2 ? rndInt(2, 5) : rndInt(4, 10), res = 2 * n;
    const stage = n <= 6 ? `<div class="op">${dice(n)}<b>+</b>${dice(n)}</div>` : `<div class="op">${num(n, 'sm')}<b>+</b>${num(n, 'sm')}</div>`;
    return { type:'pick', text: doubleDe(n), say:[doubleDe(n)], stage, opts: numOptions(res, numBads(res, [res + 1, res - 1, res + 2, n], 2, 1, 21)), done:{ say:['Ça fait', NB[res]] }, sig: sig('dbl', n) };
  } });

/* ---- Formes et couleurs combinées ---- */
const B_FORMES = ['rond','carre','triangle','rectangle','etoile'], B_COULS = ['rouge','bleu','jaune','vert','orange'];
const formeCouleur = (s, c) => 'Touche ' + SHAPE[s].nom + ' ' + (SHAPE[s].g === 'f' && c === 'vert' ? 'verte' : SHAPE[s].g === 'f' && c === 'bleu' ? 'bleue' : c) + '.';
SK('b_formes', { subj:'math', icon:'🔷', name:'Formes et couleurs', intro:'Regarde bien la forme, et la couleur !',
  gen(L){
    if (L === 1){
      const set = ['rond','carre','triangle','rectangle','losange','etoile','coeur'].map(s => SHAPE[s]), s = pick(set), hex = pick(COLORS.slice(0, 6)).hex;
      return { type:'pick', text: toucheForme(s), say:[toucheForme(s)], stage:'', opts: options(s, distract(set, s, 3, x => x.id), x => shapeSvg(x.id, hex), x => x.nom), sig: sig('bf1', s.id) };
    }
    const s = pick(B_FORMES), c = pick(B_COULS), good = s + '/' + c;
    const bads = new Set();
    bads.add(s + '/' + pick(B_COULS.filter(x => x !== c)));              // bonne forme, mauvaise couleur
    bads.add(pick(B_FORMES.filter(x => x !== s)) + '/' + c);              // bonne couleur, mauvaise forme
    while (bads.size < (L === 2 ? 2 : 3)) bads.add(pick(B_FORMES.filter(x => x !== s)) + '/' + pick(B_COULS.filter(x => x !== c)));
    const q = formeCouleur(s, c);
    return { type:'pick', text:q, say:[q], stage:'', opts: options(good, [...bads], x => { const [f, k] = x.split('/'); return shapeSvg(f, COLOR[k].hex); }, null), sig: sig('bf', good) };
  } });

/* ---- Longueurs ---- */
SK('b_longueur', { subj:'math', icon:'📏', name:'Le plus long, le plus court', intro:'Lequel est le plus long ?',
  gen(L){
    const k = L + 1, long = pick([true, false]);
    const lens = sample([30, 42, 54, 66, 78, 92], k), good = long ? Math.max(...lens) : Math.min(...lens);
    const q = long ? 'Touche le plus long.' : 'Touche le plus court.';
    const cols = shuffle(COLORS.slice(0, 6));
    return { type:'pick', text:q, say:[q], stage:'', layout:'rows',
      opts: lens.map((x, i) => ({ h: `<div class="bar" style="width:${x}%;margin-left:${L === 3 ? rnd(Math.max(1, 100 - x)) : 0}%;background:${cols[i].hex}"></div>`, ok: x === good, say: [] })), sig: sig('long', lens.join(','), long) };
  } });

/* ---- L'heure ---- */
const ilEst = (h, demi) => 'Il est ' + (h === 1 ? 'une heure' : NB[h] + ' heures') + (demi ? ' et demie.' : '.');
SK('b_heure', { subj:'math', icon:'🕒', name:'Lire l’heure', intro:'La petite aiguille rouge montre l’heure.',
  gen(L){
    const h = rndInt(1, 12), demi = L === 3;
    if (L === 1){
      const q = 'Quelle heure est-il ? Regarde la petite aiguille rouge.';
      return { type:'pick', text:q, say:[q], stage: clock(h, 0), opts: numOptions(h, numBads(h, [h + 1, h - 1, 12, 6, 3], 2, 1, 12)), done:{ say:[ilEst(h, false)] }, sig: sig('h1', h) };
    }
    const q = ilEst(h, demi), q2 = 'Trouve la bonne horloge.';
    const others = demi ? [[h, 0], [h % 12 + 1, 30]] : [[h % 12 + 1, 0], [(h + 5) % 12 + 1, 0]];
    const all = shuffle([[h, demi ? 30 : 0]].concat(others));
    return { type:'pick', text:q + ' ' + q2, say:[q, q2], repeat:[q], stage:'', opts: all.map(x => ({ h: clock(x[0], x[1]), ok: x[0] === h && x[1] === (demi ? 30 : 0), say: [] })), sig: sig('h', h, demi) };
  } });

/* ---- La monnaie ---- */
const toucheArgent = v => 'Touche ' + MONEY_NAME[v] + '.';
const paie = n => 'Paie exactement ' + NB[n] + ' euros.';
const euros = n => `<span class="num sm">${n} €</span>`;
SK('b_monnaie', { subj:'argent', icon:'🪙', name:'Les pièces et les billets', intro:'On apprend à reconnaître l’argent.',
  gen(L){
    if (L === 1){
      const v = pick([1, 2, 5, 10]), bads = [1, 2, 5, 10].filter(x => x !== v);
      return { type:'pick', text: toucheArgent(v), say:[toucheArgent(v)], stage:'', opts: options(v, sample(bads, 2), x => coin(x), x => MONEY_NAME[x]), sig: sig('mon1', v) };
    }
    if (L === 2){
      const k = rndInt(2, 4), cs = Array.from({ length: k }, () => pick([1, 1, 2])), tot = cs.reduce((a, b) => a + b, 0);
      const q = 'Combien d’euros y a-t-il en tout ?';
      return { type:'pick', text:q, say:[q], stage: `<div class="coins">${cs.sort((a, b) => b - a).map(coin).join('')}</div>`,
        opts: options(tot, numBads(tot, [tot + 1, tot - 1, k, tot + 2], 2, 1, 12), x => euros(x), x => NB[x]), hint:{ say:['La pièce de deux euros compte pour deux.'] }, sig: sig('mon2', cs.join('')) };
    }
    const n = rndInt(3, 7);
    return { type:'give', text: paie(n), say:[paie(n)], values:[2, 2, 2, 1, 1, 1], n, render:'coin', target:'💰',
      tooMany:'C’est trop ! Reprends une pièce.', tooFew:'Ce n’est pas assez.', done:{ say:['Le compte est bon !'] }, sig: sig('mon3', n) };
  } });

/* ---- Le stand de boissons (comme le vrai : petit 1 €, grand 2 €) ---- */
const CUPS = [['bissap', false], ['bissap', true], ['citron', false], ['citron', true]];
const cupName = c => DRINKS[c[0]][c[1] ? 'grand' : 'petit'];
const voudrait = c => 'Il voudrait ' + cupName(c) + '.';
const coute = n => n === 1 ? 'Ça coûte un euro.' : 'Ça coûte ' + NB[n] + ' euros.';
SK('b_stand', { subj:'argent', icon:'🥤', name:'Au stand de boissons', intro:'Bienvenue au stand ! Un petit gobelet coûte un euro. Un grand gobelet coûte deux euros.',
  gen(L){
    if (L === 1){
      const c = pick(CUPS), bads = CUPS.filter(x => x !== c);
      return { type:'pick', text:'Un client arrive ! ' + voudrait(c), say:['Un client arrive !', voudrait(c)], repeat:[voudrait(c)], stage: em('🧑', 'xl'),
        opts: options(c, bads, x => cup(x[0], x[1]), null), sig: sig('st1', c.join()) };
    }
    const order = Array.from({ length: L === 2 ? rndInt(1, 2) : rndInt(2, 3) }, () => pick(CUPS));
    const tot = order.reduce((a, c) => a + (c[1] ? 2 : 1), 0);
    const cups = `<div class="coins">${order.map(c => cup(c[0], c[1])).join('')}</div>`;
    if (L === 2 || tot >= 5){
      const q = 'Combien le client doit-il payer ?', rappel = 'Un petit gobelet coûte un euro. Un grand gobelet coûte deux euros.';
      return { type:'pick', text:q, say:[q], stage: cups, opts: options(tot, numBads(tot, [tot + 1, tot - 1, order.length, tot + 2], 2, 1, 9), x => euros(x), x => NB[x]),
        hint:{ say:[rappel] }, done:{ say:[coute(tot)] }, sig: sig('st2', order.map(c => c.join('')).join('+')) };
    }
    const q = 'Combien dois-tu lui rendre ?', ans = 5 - tot;
    return { type:'pick', text: coute(tot) + ' Le client te donne cinq euros. ' + q, say:[coute(tot), 'Le client te donne cinq euros.', q], repeat:[coute(tot), 'Le client te donne cinq euros.', q],
      stage: `<div class="op">${coin(5)}<b>−</b>${euros(tot)}<b>=</b><span class="hole">?</span></div>`,
      opts: options(ans, numBads(ans, [ans + 1, ans - 1, tot, 5], 2, 0, 6), x => euros(x), x => NB[x]), hint:{ say:['Pars de cinq, et enlève le prix.'] }, sig: sig('st3', tot) };
  } });

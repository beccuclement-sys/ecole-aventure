/* ═════════════════════════════════════════════════════════════
   EXERCICES DE BASILE — 2) ENTRER DANS LA LECTURE
   Lettres → sons (ceux de ses cartes : CH, OU, ON, AN…) → syllabes → mots.
   Ici les lettres, syllabes et mots écrits sont l'objet même de l'exercice ;
   la consigne, elle, est toujours dite à voix haute.
   ═════════════════════════════════════════════════════════════ */
const lower = s => s.toLowerCase();
const noAcc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe');
const shown = (t, p) => (p && p.settings && p.settings.upper) ? t.toUpperCase() : t;

/* ---- Le nom des lettres ---- */
const B_LET1 = ['A','E','I','O','U','M','L','S','R','P','T'];
const commeMot = l => l + ', comme ' + letterWord(l) + '.';
SK('b_lettres', { subj:'lire', icon:'🔤', name:'Le nom des lettres', intro:'On apprend le nom des lettres !',
  gen(L){
    const set = L === 1 ? B_LET1 : ALPHA, l = pick(set);
    const confus = { B:['D','P','R'], D:['B','P','O'], P:['B','R','D'], M:['N','W'], N:['M','H'], E:['F','B'], F:['E','P'], O:['Q','C','D'], Q:['O','G'], C:['G','O'], G:['C','Q'], I:['L','J','T'], L:['I','T'], U:['V','N'], V:['U','W','Y'], W:['M','V'], S:['Z'], Z:['S','N'], K:['X','R'], X:['K','Y'], T:['I','L','F'], J:['I','L'], Y:['V','X'], H:['N','A'], A:['H','V'], R:['P','B','K'] };
    const bads = distract((L === 1 ? [] : confus[l] || []).concat(shuffle(set)), l, L === 1 ? 2 : 3);
    const disp = L === 3 ? lower : (x => x);
    return { type:'pick', text: toucheLettre(l), say:[toucheLettre(l)], stage:'', opts: options(l, bads, x => ltr(disp(x)), null), done:{ say:[commeMot(l)] }, reading:true, sig: sig('let', l, L === 3) };
  } });

/* ---- La chasse aux lettres : toucher toutes les mêmes ---- */
const toutesLes = 'Il y en a plusieurs. Trouve-les toutes !';
SK('b_chasse', { subj:'lire', icon:'🔎', name:'La chasse aux lettres', intro:'C’est la chasse aux lettres ! Trouve toutes les lettres demandées.',
  gen(L){
    const set = L === 1 ? B_LET1 : ALPHA, l = pick(set), nOui = L === 1 ? 2 : 3, nTot = L === 1 ? 6 : 9;
    const voisins = { B:'DPR', D:'BPO', P:'BRD', M:'NW', N:'MH', E:'FB', F:'EP', O:'QCD', Q:'OG', C:'GO', G:'CQ', I:'LJT', L:'IT', U:'VN', V:'UWY', W:'MV', S:'Z', Z:'SN', K:'XR', X:'KY', T:'ILF', J:'IL', Y:'VX', H:'NA', A:'HV', R:'PBK' };
    const autres = distract((voisins[l] || '').split('').concat(shuffle(set)), l, nTot - nOui);
    const cas = x => L === 2 ? lower(x) : L === 3 ? pick([x, lower(x)]) : x;
    const items = shuffle(Array.from({ length: nOui }, () => ({ t: l, ok: true })).concat(autres.map(t => ({ t, ok: false }))));
    return { type:'multi', text: toucheLettre(l) + ' ' + toutesLes, say:[toucheLettre(l), toutesLes], repeat:[toucheLettre(l)], items: items.map(x => ({ h: ltr(cas(x.t)), ok: x.ok, say:[] })), done:{ say:[commeMot(l)] }, reading:true, sig: sig('chasse', l, L) };
  } });

/* ---- Grandes et petites lettres ---- */
SK('b_majmin', { subj:'lire', icon:'🔡', name:'Majuscules et minuscules', intro:'Chaque grande lettre a sa petite lettre.',
  gen(L){
    const set = L === 1 ? B_LET1 : ALPHA, l = pick(set), inv = L === 3 && rnd(2) === 0;
    const conf = { b:['d','p','q'], d:['b','p','q'], p:['q','b','d'], q:['p','d','g'], n:['u','m','h'], u:['n','v'], m:['n','w'], a:['e','o'], e:['a','c'], i:['l','j'], l:['i','t'], f:['t'], t:['f','l'], g:['q','y'], h:['n','b'] };
    const q = inv ? 'Trouve la même lettre, en grand.' : 'Trouve la même lettre, en petit.';
    const f = inv ? (x => x) : lower;
    const bads = distract(((conf[lower(l)] || []).map(x => x.toUpperCase())).concat(shuffle(set)), l, L === 1 ? 2 : 3);
    return { type:'pick', text:q, say:[q], stage: `<div class="model">${ltr(inv ? lower(l) : l, 'xl')}</div>`, opts: options(l, bads, x => ltr(f(x)), null), reading:true, sig: sig('mm', l, inv) };
  } });

/* ---- La première lettre d'un mot ---- */
const INITIALE_NON = /^(ch|ph|ci|ce|cy|gi|ge|h|œ|eau|ai|an|en|au|ou|oi|on|in|em|im|am|qu|l'|les )/;
const B_INIT = VOCAB_LIST.filter(w => !w.pl && !INITIALE_NON.test(lower(w.mot)) && !/ /.test(w.mot) && /^[a-zéèêàâîôûç]/.test(lower(w.mot)));
SK('b_initiale', { subj:'lire', icon:'🅰️', name:'La première lettre d’un mot', intro:'Écoute le début du mot : par quelle lettre commence-t-il ?',
  gen(L){
    const w = pick(B_INIT), l = noAcc(w.mot)[0].toUpperCase();
    if (L === 3 && rnd(2)){ // lettre → image
      const bads = distract(B_INIT.filter(x => noAcc(x.mot)[0].toUpperCase() !== l), w, 2, x => x.e);
      const q = 'Quel mot commence par cette lettre ?';
      return { type:'pick', text:q, say:[q], stage: `<div class="model">${ltr(l, 'xl')}</div>`, opts: options(w, bads, x => emW(x), x => x.mot), reading:true, sig: sig('ini2', w.id) };
    }
    const q = 'Par quelle lettre commence ce mot ?';
    const voy = 'AEIOU', pool = L === 1 ? ALPHA.filter(x => voy.includes(x) !== voy.includes(l) || x === l) : ALPHA;
    const bads = distract(pool, l, L === 1 ? 2 : 3);
    return { type:'pick', text:q, say:[w.mot, q], repeat:[w.mot], stage: `<div class="model">${emW(w, 'xl')}</div>`, opts: options(l, bads, x => ltr(x), null), done:{ say:[commeMot(l)] }, reading:true, sig: sig('ini', w.id) };
  } });

/* ---- Les sons complexes (cartes de sons) ---- */
const SYL = t => '§' + t;      // « § » = son ou syllabe isolé (enregistré à part des mots)
const sonComme = s => [SYL(s.snd), 'Comme dans ' + (VOCAB[s.rep] ? VOCAB[s.rep].mot : s.rep) + '.'];
const sonMots = s => s.mots.map(V);
const sansSon = s => VOCAB_LIST.filter(w => !w.pl && !s.non.test(lower(w.mot)) && !/[ ']/.test(w.mot));
const hl = (mot, g) => { const i = lower(mot).indexOf(g); return i < 0 ? esc(mot) : esc(mot.slice(0, i)) + '<b class="son">' + esc(mot.slice(i, i + g.length)) + '</b>' + esc(mot.slice(i + g.length)); };
SK('b_sons', { subj:'lire', icon:'👂', name:'Les sons : ch, ou, on, an, oi, in…', intro:'Deux lettres ensemble font un nouveau son !',
  gen(L){
    const set = SONS.slice(0, L === 1 ? 4 : L === 2 ? 8 : SONS.length), s = pick(set), w = pick(sonMots(s));
    if (rnd(2)){ // le son → l'image
      const q = 'Dans quel mot entends-tu ce son ?';
      const bads = distract(sansSon(s), w, L === 1 ? 1 : 2, x => x.e);
      return { type:'pick', text:q, say:[sonComme(s), q].flat(), repeat: sonComme(s), stage: `<div class="model">${ltr(s.g, 'xl son')}</div>`,
        opts: options(w, bads, x => emW(x), x => x.mot), done:{ say:[w.mot], h: `<div class="wrd">${hl(w.mot, s.g)}</div>` }, reading:true, sig: sig('son', s.g, w.id) };
    }
    const q = 'Quel son entends-tu dans ce mot ?';
    const autres = set.filter(x => x !== s && !x.non.test(lower(w.mot)) && !s.non.test(x.g));
    const bads = sample(autres, Math.min(autres.length, 2));
    return { type:'pick', text:q, say:[w.mot, q], repeat:[w.mot], stage: `<div class="model">${emW(w, 'xl')}</div>`,
      opts: options(s, bads, x => ltr(x.g, 'son'), null), done:{ say: sonComme(s), h: `<div class="wrd">${hl(w.mot, s.g)}</div>` }, reading:true, sig: sig('son2', s.g, w.id) };
  } });

/* ---- Écouter une syllabe ---- */
SK('b_syllabe', { subj:'lire', icon:'🗣️', name:'Écouter et trouver la syllabe', intro:'Une consonne et une voyelle font une syllabe. Écoute bien !',
  gen(L){
    const list = sylList(L), s = pick(list);
    const c = s.slice(0, s.startsWith('ch') ? 2 : 1), v = s.slice(c.length);
    /* jamais deux syllabes que l'oreille confond facilement (p/b, t/d, f/v, m/n, s/ch, on/an, o/ou) */
    const proche = (x, y) => SYL_PROCHES.some(g => g.includes(x) && g.includes(y));
    const cOf = x => x.slice(0, x.startsWith('ch') ? 2 : 1);
    const memeV = list.filter(x => x !== s && x.endsWith(v) && cOf(x) !== c && x.slice(cOf(x).length) === v && !proche(cOf(x), c));
    const memeC = list.filter(x => x !== s && cOf(x) === c && x.slice(c.length) !== v && !proche(x.slice(c.length), v));
    const loin = list.filter(x => !x.startsWith(c) && !x.endsWith(v));
    const bads = L === 1 ? distract(loin, s, 2) : [pick(memeV), pick(memeC)].filter(Boolean);
    const q = 'Écoute, et touche la bonne syllabe.';
    return { type:'pick', text:q, say:[q, SYL(s)], repeat:[SYL(s)], stage:'', opts: options(s, uniq(bads), x => ltr(x, 'syl'), x => [SYL(x)]), reading:true, sig: sig('syl', s) };
  } });

/* ---- Une syllabe → le mot qui commence comme ça ---- */
SK('b_syl_image', { subj:'lire', icon:'🧩', name:'Lire une syllabe', intro:'Lis la syllabe, et trouve le mot qui commence comme ça.',
  gen(L){
    const bank = LIRE_IMG.filter(x => x[1].length > 1 && x[2] <= L + 1), it = pick(bank), w = V(it[0]), syl = it[1][0];
    const bads = distract(bank.filter(x => noAcc(x[1][0])[0] !== noAcc(syl)[0]).map(x => V(x[0])), w, 2, x => x.e);
    const q = 'Quel mot commence par cette syllabe ?';
    return { type:'pick', text:q, say:[q], stage: `<div class="model">${ltr(syl, 'xl syl')}</div>`, opts: options(w, bads, x => emW(x), x => x.mot),
      done:{ say:[w.mot], h: `<div class="wrd">${it[1].map((s, i) => i === 0 ? '<b class="son">' + esc(s) + '</b>' : esc(s)).join('')}</div>` }, reading:true, sig: sig('sylimg', w.id) };
  } });

/* ---- Construire un mot avec ses syllabes ---- */
SK('b_construire', { subj:'lire', icon:'🧱', name:'Construire un mot', intro:'Remets les syllabes dans l’ordre pour écrire le mot.',
  gen(L){
    const bank = LIRE_IMG.filter(x => x[1].length > 1 && (L === 1 ? x[2] === 1 && x[1].length === 2 : x[2] <= L)), it = pick(bank), w = V(it[0]);
    const tiles = it[1].map((t, i) => ({ t, k: t + i }));
    if (L === 3){ const autre = pick(LIRE.filter(x => x !== it))[1][0]; if (!it[1].includes(autre)) tiles.push({ t: autre, k: 'x', extra: true }); }
    const q = 'Remets les syllabes dans l’ordre.';
    return { type:'build', text:q, say:[w.mot, q], repeat:[w.mot], stage: emW(w, 'xl'), tiles: shuffle(tiles), answer: it[1], done:{ say:[w.mot] }, reading:true, sig: sig('cons', w.id) };
  } });

/* ---- Lire un mot → trouver l'image ---- */
SK('b_lire_mot', { subj:'lire', icon:'📖', name:'Lire un mot', intro:'Lis le mot tout seul, et trouve son image.',
  gen(L, p){
    const bank = LIRE_IMG.filter(x => x[2] <= L), it = pick(bank), w = V(it[0]);
    const ini = x => noAcc(x.mot)[0];
    const meme = bank.map(x => V(x[0])).filter(x => ini(x) === ini(w)), autres = bank.map(x => V(x[0])).filter(x => ini(x) !== ini(w));
    const bads = distract((L >= 2 ? meme : []).concat(autres), w, 2, x => x.e);
    const q = 'Lis ce mot, et touche la bonne image.';
    return { type:'pick', text:q, say:[q], stage: `<div class="model">${word(shown(w.mot, p), 'xl')}</div>`, opts: options(w, bads, x => emW(x), null), done:{ say:[w.mot] }, reading:true, sig: sig('lire', w.id) };
  } });

/* ---- Une image → trouver le mot écrit ---- */
SK('b_mot_image', { subj:'lire', icon:'🏷️', name:'Trouver le bon mot', intro:'Regarde l’image, et trouve le mot qui va avec.',
  gen(L, p){
    const bank = LIRE_IMG.filter(x => x[2] <= L), it = pick(bank), w = V(it[0]);
    const cand = LIRE.filter(x => x[2] <= L + 1 && x[0] !== it[0]).map(x => VOCAB[x[0]] ? V(x[0]).mot : x[1].join(''));
    const proche = cand.filter(m => noAcc(m)[0] === noAcc(w.mot)[0]);
    const bads = distract((L >= 2 ? proche : []).concat(shuffle(cand)), w.mot, 2);
    const q = 'Quel mot va avec cette image ?';
    return { type:'pick', text:q, say:[q], stage: `<div class="model">${emW(w, 'xl')}</div>`, layout:'rows', opts: options(w.mot, bads, x => word(shown(x, p)), null), done:{ say:[w.mot] }, reading:true, sig: sig('motimg', w.id) };
  } });

/* ---- Rimes ---- */
const rimeAvec = m => 'Qu’est-ce qui rime avec ' + m + ' ?';
SK('b_rimes', { subj:'lire', icon:'🎵', name:'Les rimes', intro:'Deux mots riment quand ils finissent pareil.',
  gen(L){
    const r = pick(RIMES), cible = V(r[0]), w = V(pick(r[1]));
    const autres = RIMES.filter(x => x !== r && x[2] !== r[2]).flatMap(x => x[1].concat([x[0]])).filter(id => !r[1].includes(id) && id !== r[0]).map(V);
    const bads = distract(autres, w, L === 1 ? 1 : 2, x => x.e);
    const q = rimeAvec(cible.mot);
    return { type:'pick', text:q, say:[q], stage: `<div class="model">${emW(cible, 'xl')}</div>`, opts: options(w, bads, x => emW(x), x => x.mot), done:{ say:[cible.mot, w.mot] }, sig: sig('rime', r[0], w.id) };
  } });

/* ---- Compter les syllabes (mots sans « e » muet final : pas d'ambiguïté) ---- */
const B_SYLCOUNT = LIRE_IMG.filter(x => !/e$/.test(x[1][x[1].length - 1]));
SK('b_syl_compter', { subj:'lire', icon:'👏', name:'Compter les syllabes', intro:'Tape dans tes mains pour compter les syllabes !',
  gen(L){
    const it = pick(B_SYLCOUNT.filter(x => L > 1 || x[1].length <= 2)), w = V(it[0]), n = it[1].length;
    const q = 'Combien de syllabes entends-tu dans ce mot ?';
    const dots = k => `<span class="claps">${'👏'.repeat(k)}</span>`;
    return { type:'pick', text:q, say:[w.mot, q], repeat:[w.mot], stage: `<div class="model">${emW(w, 'xl')}</div>`,
      opts: [1, 2, 3].map(k => ({ h: dots(k), ok: k === n, say: [] })), hint:{ say:['Tape dans tes mains en disant le mot.'] },
      done:{ say:[w.mot], h: `<div class="wrd">${it[1].map(esc).join('<i class="dot">·</i>')}</div>` }, sig: sig('sylc', w.id) };
  } });

/* ---- Écrire un mot connu avec des lettres ---- */
const ECRIRE = [['BASILE','Écris ton prénom : Basile.'],['PAPA','Écris le mot : papa.'],['MAMAN','Écris le mot : maman.'],['AMICIE','Écris le prénom de ta sœur : Amicie.'],['REX','Écris le nom de ton dinosaure : Rex.'],['MOTO','Écris le mot : moto.'],['VÉLO','Écris le mot : vélo.'],['LUNE','Écris le mot : lune.']];
SK('b_ecrire', { subj:'lire', icon:'✏️', name:'Écrire un mot avec des lettres', intro:'On écrit un mot, lettre après lettre.',
  gen(L){
    const e = pick(L === 1 ? ECRIRE.slice(0, 3) : ECRIRE), letters = e[0].split('');
    const tiles = letters.map((t, i) => ({ t, k: t + i }));
    if (L === 3) sample(ALPHA.filter(x => !letters.map(noAcc).includes(x)), 2).forEach((t, i) => tiles.push({ t, k: 'x' + i, extra: true }));
    return { type:'build', text: e[1], say:[e[1]], stage: L === 1 ? word(e[0], 'model-word') : L === 2 ? word(e[0], 'model-word faded') : '', tiles: shuffle(tiles), answer: letters, letters:true, reading:true, sig: sig('ecr', e[0]) };
  } });

/* ---- Tracer ---- */
function genTrace(set, tag){
  return function(L){
    const g = pick(set), q = 'Commence au point vert.', t = /\d/.test(g) ? traceChiffre(Number(g)) : traceLettre(g);
    return { type:'trace', text: t + ' ' + q, say:[t, q], repeat:[t], glyph: g, mode: L === 1 ? 'guide' : L === 2 ? 'faint' : 'free', sig: sig(tag, g, L) };
  };
}
SK('b_tracer_chiffres', { subj:'trace', icon:'✍️', name:'Tracer les chiffres', intro:'On trace les chiffres avec le doigt.', gen: genTrace('0123456789'.split(''), 'trc') });
SK('b_tracer_lettres',  { subj:'trace', icon:'🖊️', name:'Tracer les lettres majuscules', intro:'On trace les lettres avec le doigt.', gen: genTrace(ALPHA, 'trl') });

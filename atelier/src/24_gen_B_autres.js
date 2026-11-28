/* ═════════════════════════════════════════════════════════════
   EXERCICES DE BASILE — 3) ANGLAIS, LOGIQUE, DÉCOUVRIR LE MONDE
   ═════════════════════════════════════════════════════════════ */

/* ---- Anglais ---- */
const EN_ANIMAUX_B = ['chat','chien','vache','cochon','cheval','poisson','oiseau','canard','lapin','souris','lion','singe','elephant','serpent','tortue','grenouille','ours','mouton','abeille','papillon'].map(V);
const EN_ALIMENTS_B = ['pomme','banane','orange','fraise','pain','fromage','oeuf','lait','eau','gateau','glace','carotte','tomate','chocolat','citron','pizza'].map(V);
const EN_OBJETS_B = ['maison','voiture','bateau','avion','velo','ballon','livre','soleil','lune','etoile','arbre','fleur','chapeau','chaussure','lit','porte','cle','main','pied','nez'].map(V);
SK('b_en_animaux',  { subj:'en', icon:'🐶', name:'Anglais : les animaux', intro:'On écoute des mots en anglais !', gen: genEnglish(EN_ANIMAUX_B, 'ani') });
SK('b_en_aliments', { subj:'en', icon:'🍎', name:'Anglais : à table', intro:'Ce qui se mange, en anglais !', gen: genEnglish(EN_ALIMENTS_B, 'ali') });
SK('b_en_objets',   { subj:'en', icon:'🏠', name:'Anglais : autour de moi', intro:'Les choses autour de toi, en anglais !', gen: genEnglish(EN_OBJETS_B, 'obj') });
SK('b_en_couleurs', { subj:'en', icon:'🌈', name:'Anglais : les couleurs', intro:'Les couleurs en anglais !', gen: genEnglish(COLORS, 'col') });
SK('b_en_nombres', { subj:'en', icon:'🔟', name:'Anglais : compter jusqu’à dix', intro:'On compte en anglais !',
  gen(L){
    const max = L === 1 ? 5 : 10, n = rndInt(1, max);
    const bads = numBads(n, [n + 1, n - 1, n + 2, n - 2], L === 1 ? 2 : 3, 1, 10);
    return { type:'pick', text:'🇬🇧 ' + NB_EN[n], say:[ecouteAnglais, EN(NB_EN[n])], repeat:[EN(NB_EN[n])], stage:'',
      opts: options(n, bads, x => L === 3 ? num(x) : `<div class="stack">${dice(Math.min(x, 6))}${x > 6 ? dice(x - 6) : ''}${num(x, 'sm')}</div>`, x => [EN(NB_EN[x])]),
      done:{ say:[EN(NB_EN[n]), NB[n]] }, sig: sig('en', 'nb', n) };
  } });
/* petites phrases utiles en voyage : la question est en français, les réponses s'écoutent */
const EN_PHRASES = [['hello','bonjour'],['goodbye','au revoir'],['thank you','merci'],['please','s’il te plaît'],['yes','oui'],['no','non'],['good night','bonne nuit'],['sorry','pardon'],['my name is Basile','je m’appelle Basile'],['how are you?','comment ça va'],['I am hungry','j’ai faim'],['I am thirsty','j’ai soif']];
const commentDit = fr => 'Comment dit-on « ' + fr + ' » en anglais ?';
SK('b_en_phrases', { subj:'en', icon:'👋', name:'Anglais : les petites phrases du voyage', intro:'On apprend à parler anglais, pour le voyage ! Touche les boutons pour écouter.',
  gen(L){
    const set = L === 1 ? EN_PHRASES.slice(0, 6) : EN_PHRASES, p = pick(set);
    const bads = distract(set, p, L === 1 ? 1 : 2, x => x[0]);
    const q = commentDit(p[1]);
    return { type:'apick', text:q, say:[q], stage:'', opts: shuffle([p].concat(bads)).map(x => ({ say:[EN(x[0])], ok: x === p })), done:{ say:[EN(p[0])] }, sig: sig('enp', p[0]) };
  } });

/* ---- Logique ---- */
SK('b_suites', { subj:'logic', icon:'🔁', name:'Les suites logiques', intro:'Regarde bien la suite, et trouve ce qui vient après.', gen: genSuite([['AB','AAB'], ['ABB','ABC'], ['AABB','ABC']]) });

const INTRUS_B = [
  { fam:['pomme','poire','banane','fraise','orange','citron','raisin','ananas'], intrus:['carotte','brocoli','mais','aubergine'], pq:'C’est un légume. Les autres sont des fruits.' },
  { fam:['vache','cochon','mouton','poule','cheval','canard'], intrus:['lion','girafe','elephant','crocodile','singe'], pq:'Il vit dans la savane. Les autres vivent à la ferme.' },
  { fam:['poisson','dauphin','baleine','requin','pieuvre','crabe'], intrus:['chat','vache','lapin','poule','cheval'], pq:'Il ne vit pas dans la mer.' },
  { fam:['oiseau','hibou','aigle','papillon','abeille'], intrus:['chien','tortue','escargot','poisson','vache'], pq:'Il ne vole pas.' },
  { fam:['voiture','bus','camion','moto','velo','tracteur'], intrus:['avion','helicoptere','fusee'], pq:'Il vole dans le ciel. Les autres roulent sur la route.' },
  { fam:['chapeau','gants','echarpe','manteau','pantalon','robe','chaussure'], intrus:['pomme','livre','ballon','cle'], pq:'On ne peut pas le porter comme un habit.' },
  { fam:['guitare','tambour','trompette','piano'], intrus:['marteau','cuillere','livre','ballon'], pq:'Ce n’est pas un instrument de musique.' },
  { fam:['soleil','lune','etoile','nuage','arcenciel'], intrus:['arbre','fleur','maison','poisson'], pq:'On ne le voit pas dans le ciel.' },
  { fam:['gateau','bonbon','chocolat','glace','sucette','biscuit'], intrus:['carotte','brocoli','tomate','fromage'], pq:'Ce n’est pas sucré.' },
  { fam:['oeil','nez','bouche','oreille','main','pied'], intrus:['chapeau','cle','pomme','ballon'], pq:'Ce n’est pas une partie du corps.' },
];
SK('b_intrus', { subj:'logic', icon:'🕵️', name:'Trouver l’intrus', intro:'Trouve l’intrus, et écoute pourquoi.',
  gen(L){
    const s = pick(INTRUS_B), intru = V(pick(s.intrus)), same = sample(s.fam, L === 1 ? 2 : 3).map(V);
    const q = 'Trouve l’intrus.';
    return { type:'pick', text:q, say:[q], stage:'', opts: shuffle(same.map(w => ({ h: emW(w), ok:false, say:[w.nom] })).concat([{ h: emW(intru), ok:true, say:[] }])),
      hint:{ say:['Cherche celui qui ne va pas avec les autres.'] }, done:{ say:[intru.nom, s.pq] }, sig: sig('intrusB', intru.id) };
  } });

SK('b_memory', { subj:'logic', icon:'🃏', name:'Mémory', intro:'Retourne les cartes pour trouver les paires !',
  gen(L){
    const kind = L === 1 ? 'img' : pick(['img','nb','let']), n = L === 1 ? 3 : L === 2 ? 4 : 6, q = 'Retrouve les paires !';
    let pairs;
    if (kind === 'nb') pairs = sample([1,2,3,4,5,6,7,8,9,10], n).map(x => ({ a: num(x, 'sm'), b: x <= 6 ? dice(x) : tenframe(x), say:[NB[x]] }));
    else if (kind === 'let') pairs = sample(ALPHA.filter(x => !'COSVWXZ'.includes(x)), n).map(x => ({ a: ltr(x), b: ltr(lower(x)), say:[] }));
    else pairs = sample(pick([A_ANIMAUX2, A_ALIMENTS, A_VEHICULES, A_OBJETS]), n).map(w => ({ a: emW(w), b: emW(w), say:[w.nom] }));
    return { type:'memory', text:q, say:[q], pairs, reading: kind === 'let', sig: sig('memB', kind, n, pairs.map(x => x.a.replace(/<[^>]*>/g, '')).join('')) };
  } });

/* le chemin : on guide Rex case par case, puis on programme ses déplacements */
SK('b_chemin', { subj:'logic', icon:'🧭', name:'Le chemin de Rex (premiers pas de code)', intro:'Guide Rex jusqu’à son œuf avec les flèches. Attention aux cactus !',
  gen(L){
    const size = L === 1 ? 3 : 4, nRocks = L === 1 ? 0 : L === 2 ? 2 : 3;
    for (let tries = 0; tries < 60; tries++){
      const cells = shuffle(Array.from({ length: size * size }, (_, i) => i));
      const s = cells[0], g = cells[1], rocks = cells.slice(2, 2 + nRocks);
      const sx = s % size, sy = Math.floor(s / size), gx = g % size, gy = Math.floor(g / size);
      if (Math.abs(sx - gx) + Math.abs(sy - gy) < 2) continue;
      // plus court chemin (parcours en largeur) pour garantir une solution et connaître sa longueur
      const dist = new Array(size * size).fill(-1), prev = {}; dist[s] = 0; const queue = [s];
      while (queue.length){
        const c = queue.shift(), x = c % size, y = Math.floor(c / size);
        [[1,0,'R'],[-1,0,'L'],[0,1,'D'],[0,-1,'U']].forEach(([dx, dy, d]) => {
          const nx = x + dx, ny = y + dy, n = ny * size + nx;
          if (nx < 0 || ny < 0 || nx >= size || ny >= size || rocks.includes(n) || dist[n] >= 0) return;
          dist[n] = dist[c] + 1; prev[n] = [c, d]; queue.push(n);
        });
      }
      if (dist[g] < 2 || dist[g] > (L === 3 ? 5 : 6)) continue;
      const path = []; let c = g; while (c !== s){ path.unshift(prev[c][1]); c = prev[c][0]; }
      const q = L === 3 ? 'Prépare le chemin de Rex avec les flèches, puis appuie sur le bouton vert.' : 'Guide Rex jusqu’à son œuf avec les flèches.';
      return { type:'path', text:q, say:[q], size, sx, sy, gx, gy, rocks, program: L === 3, solution: path, sig: sig('chemin', size, s, g, rocks.join('.')) };
    }
    return { type:'path', text:'Guide Rex jusqu’à son œuf avec les flèches.', say:['Guide Rex jusqu’à son œuf avec les flèches.'], size:3, sx:0, sy:0, gx:2, gy:2, rocks:[], program:false, solution:['R','R','D','D'], sig:'chemin|def' };
  } });

/* tableau à double entrée : une forme par ligne, une couleur par colonne */
SK('b_matrice', { subj:'logic', icon:'🧮', name:'Le tableau à compléter', intro:'Chaque ligne a sa forme, chaque colonne a sa couleur.',
  gen(L){
    const n = L === 1 ? 2 : 3, shapes = sample(['rond','carre','triangle','etoile','coeur'], n), cols = sample(B_COULS, n);
    const hr = rnd(n), hc = rnd(n), good = shapes[hr] + '/' + cols[hc];
    let h = `<div class="matrix" style="--n:${n}">`;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) h += (r === hr && c === hc) ? '<span class="hole">?</span>' : `<span>${shapeSvg(shapes[r], COLOR[cols[c]].hex)}</span>`;
    h += '</div>';
    const bads = uniq([shapes[hr] + '/' + cols[(hc + 1) % n], shapes[(hr + 1) % n] + '/' + cols[hc], shapes[(hr + 1) % n] + '/' + cols[(hc + 1) % n]]).filter(x => x !== good).slice(0, L === 1 ? 2 : 3);
    const q = 'Quelle image manque dans le tableau ?';
    return { type:'pick', text:q, say:[q], stage:h, opts: options(good, bads, x => { const [f, k] = x.split('/'); return shapeSvg(f, COLOR[k].hex); }, null),
      hint:{ say:['Regarde la forme de la ligne, et la couleur de la colonne.'] }, sig: sig('mat', n, good) };
  } });

/* remettre dans l'ordre */
const ORDRES = [
  { q:'Remets dans l’ordre : de l’œuf à la poule.', seq:['🥚','🐣','🐥','🐔'] },
  { q:'Remets dans l’ordre : de la graine à l’arbre.', seq:['🌰','🌱','🌳'] },
  { q:'Remets ta journée dans l’ordre : le petit déjeuner, l’école, le bain, le lit.', seq:['🥣','🏫','🛁','🛏️'] },
  { q:'Remets le triathlon dans l’ordre : nager, pédaler, courir.', seq:['🏊','🚴','🏃'] },
  { q:'Remets dans l’ordre : du bébé au grand-père.', seq:['👶','🧒','👨','👴'] },
  { q:'Remets dans l’ordre : la lune grandit.', seq:['🌑','🌒','🌓','🌕'] },
  { q:'Remets dans l’ordre : du plus petit animal au plus gros.', seq:['🐜','🐭','🐱','🐴','🐘'] },
  { q:'Remets dans l’ordre : du plus petit au plus gros.', seq:['🍒','🍎','🍍','🍉'] },
];
SK('b_ordre', { subj:'logic', icon:'⏳', name:'Remettre dans l’ordre', intro:'Qu’est-ce qui vient en premier ? Et ensuite ?',
  gen(L){
    const o = pick(ORDRES), n = Math.min(o.seq.length, L === 1 ? 3 : L === 2 ? 4 : 5);
    let seq = o.seq;
    if (seq.length > n){ // on garde le premier, le dernier, et des étapes régulièrement espacées
      const idx = Array.from({ length: n }, (_, i) => Math.round(i * (o.seq.length - 1) / (n - 1)));
      seq = uniq(idx).map(i => o.seq[i]);
    }
    return { type:'order', text:o.q, say:[o.q], tokens: seq.map(e => ({ h: em(e), k: e })), answer: seq, sig: sig('ordre', ORDRES.indexOf(o), n) };
  } });

/* ---- Découvrir le monde ---- */
SK('b_devinettes', { subj:'vie', icon:'❓', name:'Devinettes', intro:'Écoute la devinette, et trouve la réponse !', gen: genDevinette(3) });

const SITUATIONS_B = [
  ['Il pleut ! Que prends-tu ?', 'parapluie', ['lunettes','ballon','glace'], 1],
  ['Avant de manger, avec quoi te laves-tu les mains ?', 'savon', ['ballon','livre','bonbon'], 1],
  ['Que mets-tu sur ta tête pour faire du vélo ?', 'casque', ['couronne','echarpe','gants'], 1],
  ['Il fait nuit dans la chambre. Qu’allumes-tu ?', 'ampoule', ['parapluie','savon','cle'], 1],
  ['Tu as soif après le sport. Que bois-tu ?', 'eau', ['bonbon','glace','gateau'], 1],
  ['Avec quoi coupes-tu du papier ?', 'ciseaux', ['cuillere','marteau','crayon'], 1],
  ['Qu’est-ce qui est très chaud, et peut te brûler ?', 'feu', ['glace','neige','eau'], 1],
  ['Avec quoi enfonces-tu un clou ?', 'marteau', ['cuillere','crayon','savon'], 2],
  ['Avec quoi entends-tu les bruits ?', 'oreille', ['nez','pied','main'], 1],
  ['Avec quoi vois-tu les couleurs ?', 'oeil', ['oreille','pied','bouche'], 1],
  ['Avec quoi sens-tu les odeurs ?', 'nez', ['oreille','main','pied'], 1],
  ['Avec quoi marches-tu ?', 'pied', ['oreille','nez','bouche'], 1],
  ['Il fait très froid. Que mets-tu autour de ton cou ?', 'echarpe', ['casquette','teeshirt','lunettes'], 2],
  ['Où vas-tu pour apprendre avec la maîtresse ?', 'ecole', ['lit','bateau','tente'], 2],
  ['Qu’est-ce qui te réveille le matin ?', 'reveil', ['lit','livre','chaussure'], 2],
];
SK('b_situations', { subj:'vie', icon:'🧠', name:'Je me débrouille', intro:'Écoute bien, et choisis la bonne réponse.', gen: genSituation(SITUATIONS_B) });

/* toucher TOUS ceux qui… (listes fermées : aucun cas discutable) */
const CLASSER = [
  { q:'Touche tous les animaux qui volent.', oui:['oiseau','hibou','aigle','papillon','abeille','coccinelle'], non:['chat','chien','vache','poisson','tortue','escargot','serpent','lapin','cheval','elephant','crabe','grenouille'] },
  { q:'Touche tous les animaux de la ferme.', oui:['vache','cochon','mouton','poule','cheval','canard'], non:['lion','tigre','girafe','elephant','singe','crocodile','baleine','requin','pingouin','zebre'] },
  { q:'Touche tous les animaux qui vivent dans la mer.', oui:['poisson','dauphin','baleine','requin','pieuvre','crabe'], non:['chat','chien','vache','lapin','poule','cheval','lion','singe','girafe','papillon'] },
  { q:'Touche tous les fruits.', oui:['pomme','poire','banane','fraise','orange','citron','raisin','ananas','pasteque','kiwi'], non:['carotte','brocoli','pain','fromage','oeuf','chat','voiture','ballon','chapeau','poisson'] },
  { q:'Touche tout ce qui roule.', oui:['voiture','bus','camion','moto','velo','tracteur','train'], non:['bateau','avion','fusee','maison','arbre','poisson','lit','chat','pomme','helicoptere'] },
  { q:'Touche tous les habits.', oui:['chapeau','gants','echarpe','manteau','pantalon','robe','chaussure','teeshirt','chaussettes'], non:['pomme','livre','ballon','cle','chat','voiture','pain','fleur','lit','crayon'] },
  { q:'Touche tout ce qui se mange.', oui:['pomme','banane','pain','fromage','gateau','carotte','glace','pizza','oeuf','chocolat'], non:['chaussure','livre','ballon','cle','voiture','savon','crayon','marteau','chapeau','lit'] },
  { q:'Touche tous les instruments de musique.', oui:['guitare','tambour','trompette','piano'], non:['marteau','cuillere','livre','ballon','cle','chapeau','pomme','lit','crayon','savon'] },
];
SK('b_classer', { subj:'vie', icon:'🗂️', name:'Classer : toucher tous ceux qui…', intro:'Attention, il y a plusieurs bonnes réponses ! Touche-les toutes.',
  gen(L){
    const c = pick(CLASSER), nOui = Math.min(c.oui.length, L === 1 ? 2 : 3), nTot = L === 1 ? 5 : L === 2 ? 6 : 8;
    const items = shuffle(sample(c.oui, nOui).map(id => ({ w: V(id), ok: true })).concat(sample(c.non, nTot - nOui).map(id => ({ w: V(id), ok: false }))));
    return { type:'multi', text:c.q, say:[c.q], items: items.map(x => ({ h: emW(x.w), ok: x.ok, say:[x.w.nom] })), sig: sig('classer', CLASSER.indexOf(c)) };
  } });

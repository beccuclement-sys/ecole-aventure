/* ═════════════════════════════════════════════════════════════
   EXERCICES D'AMICIE (3-4 ans, petite section)
   Tout est dit à voix haute ; les réponses sont des images, des couleurs,
   des formes ou des quantités — jamais un mot à lire.
   Niveaux : 1 = découverte (2 choix), 2 = 3 choix, 3 = 4 choix / plus fin.
   ═════════════════════════════════════════════════════════════ */

/* mots dont l'image est évidente pour une petite de 3 ans, par famille */
const A_ANIMAUX1 = ['chat','chien','lapin','vache','cochon','cheval','mouton','poule','canard','poisson','oiseau','souris'].map(V);
const A_ANIMAUX2 = ['lion','tigre','ours','singe','elephant','girafe','zebre','crocodile','serpent','tortue','grenouille','renard','hibou','pingouin','dauphin','baleine','papillon','abeille','escargot','coccinelle'].map(V);
const A_ALIMENTS = ['pomme','poire','banane','fraise','orange','citron','carotte','tomate','pain','fromage','oeuf','gateau','glace','lait','chocolat','raisin','pasteque','ananas'].map(V);
const A_VEHICULES = ['voiture','bus','train','avion','fusee','velo','bateau','tracteur','camion','moto','helicoptere','pompiers'].map(V);
const A_VETEMENTS = ['chapeau','chaussure','chaussettes','gants','echarpe','teeshirt','pantalon','robe','casquette','manteau','botte'].map(V);
const A_OBJETS = ['maison','ballon','cadeau','nounours','livre','crayon','cle','lit','porte','soleil','lune','etoile','nuage','arbre','fleur','parapluie','tambour','guitare','cuillere','telephone'].map(V);
const A_TOUS = [A_ANIMAUX1, A_ANIMAUX2, A_ALIMENTS, A_VEHICULES, A_VETEMENTS, A_OBJETS];
const famOf = w => A_TOUS.find(f => f.includes(w));

function genVocab(fam, tag){
  return function(L){
    const w = pick(fam);
    const n = nChoices(L, 1, 2, 3);
    // niveau 1 : distracteurs d'une AUTRE famille (très différents) ; ensuite, même famille
    const pool = L === 1 ? A_TOUS.filter(f => f !== fam && !(fam === A_ANIMAUX1 && f === A_ANIMAUX2) && !(fam === A_ANIMAUX2 && f === A_ANIMAUX1)).flat() : fam;
    const bads = distract(pool, w, n, x => x.e);
    return { type:'pick', text: ouEst(w), say:[ouEst(w)], stage:'',
      opts: options(w, bads, x => emW(x), x => x.nom),
      sig: sig(tag, w.id) };
  };
}
SK('a_animaux',  { subj:'lang', icon:'🐮', name:'Les animaux de la ferme et de la maison', intro:'On cherche les animaux !', gen: genVocab(A_ANIMAUX1, 'an1') });
SK('a_animaux2', { subj:'lang', icon:'🦁', name:'Les animaux sauvages',                    intro:'On cherche les animaux sauvages !', gen: genVocab(A_ANIMAUX2, 'an2') });
SK('a_aliments', { subj:'lang', icon:'🍎', name:'Ce qui se mange',                         intro:'Miam ! On cherche ce qui se mange.', gen: genVocab(A_ALIMENTS, 'ali') });
SK('a_vehicules',{ subj:'lang', icon:'🚗', name:'Ce qui roule, vole ou flotte',            intro:'Vroum ! On cherche les véhicules.', gen: genVocab(A_VEHICULES, 'veh') });
SK('a_vetements',{ subj:'lang', icon:'👕', name:'Les vêtements',                           intro:'On cherche les habits !', gen: genVocab(A_VETEMENTS, 'vet') });
SK('a_objets',   { subj:'lang', icon:'🏠', name:'Les objets de tous les jours',            intro:'On cherche les objets !', gen: genVocab(A_OBJETS, 'obj') });

/* ---- Les cris des animaux ---- */
const CRIS = [
  ['vache', 'Qui fait meuh ?'], ['chat', 'Qui fait miaou ?'], ['chien', 'Qui fait ouaf ouaf ?'],
  ['canard', 'Qui fait coin coin ?'], ['poule', 'Qui fait cot cot cot ?'], ['cochon', 'Qui fait groin groin ?'],
  ['hibou', 'Qui fait hou hou ?'], ['grenouille', 'Qui fait croa croa ?'], ['lion', 'Qui rugit très fort ?'],
];
SK('a_cris', { subj:'lang', icon:'📣', name:'Les cris des animaux', intro:'Écoute le cri, et trouve l’animal !',
  gen(L){
    const [id, q] = pick(CRIS), w = V(id);
    const pool = CRIS.map(c => V(c[0])).concat(['lapin','poisson','tortue','cheval','mouton','souris'].map(V));
    const bads = distract(pool, w, nChoices(L, 1, 2, 3), x => x.e);
    return { type:'pick', text:q, say:[q], stage:'', opts: options(w, bads, x => emW(x), x => x.nom), sig: sig('cri', id) };
  } });

/* ---- Devinettes (réponse = une image ; distracteurs choisis pour qu'aucun ne soit défendable) ---- */
const DEVINETTES = [
  ['Qui donne du lait ?', 'vache', ['poule','poisson','serpent','papillon','crocodile'], 1],
  ['Qui pond des œufs ?', 'poule', ['vache','chat','chien','lapin','cheval','mouton'], 1],
  ['Qui vole dans le ciel ?', 'oiseau', ['poisson','vache','tortue','chien','escargot'], 1],
  ['Qui nage dans la mer ?', 'poisson', ['chat','poule','lapin','girafe','cheval'], 1],
  ['Qui a une longue trompe ?', 'elephant', ['souris','chat','poule','poisson','lapin'], 1],
  ['Qui a un très long cou ?', 'girafe', ['cochon','souris','grenouille','crabe','chat'], 1],
  ['Qui porte sa maison sur son dos ?', 'escargot', ['chat','oiseau','poisson','cheval','abeille'], 2],
  ['Qui fabrique le miel ?', 'abeille', ['vache','poule','mouton','chien','poisson'], 2],
  ['Qu’est-ce qui roule sur la route ?', 'voiture', ['bateau','avion','poisson','pomme','maison'], 1],
  ['Qu’est-ce qui vole très haut dans le ciel ?', 'avion', ['voiture','velo','train','camion','tracteur'], 1],
  ['Qu’est-ce qui flotte sur l’eau ?', 'bateau', ['voiture','train','velo','camion','tracteur'], 1],
  ['Avec quoi manges-tu ta soupe ?', 'cuillere', ['marteau','crayon','cle','ciseaux'], 1],
  ['Où dors-tu la nuit ?', 'lit', ['voiture','porte','arbre','piano'], 1],
  ['Que mets-tu à tes pieds ?', 'chaussure', ['chapeau','gants','echarpe','lunettes'], 1],
  ['Que mets-tu sur ta tête ?', 'chapeau', ['chaussure','gants','pantalon','chaussettes'], 1],
  ['Avec quoi dessines-tu ?', 'crayon', ['cuillere','marteau','cle','savon'], 1],
  ['Avec quoi te laves-tu les mains ?', 'savon', ['crayon','livre','chapeau','bonbon'], 1],
  ['Qu’est-ce qui sonne pour te réveiller ?', 'reveil', ['lit','livre','chaussure','pomme'], 2],
  ['Qu’est-ce qu’on ouvre avec une clé ?', 'porte', ['lit','arbre','ballon','banane'], 2],
  ['Avec quoi te protèges-tu de la pluie ?', 'parapluie', ['lunettes','crayon','ballon','cuillere'], 1],
  ['Quel fruit jaune les singes adorent-ils ?', 'banane', ['pomme','fraise','carotte','tomate'], 2],
  ['Quel animal a une carapace ?', 'tortue', ['chat','lapin','oiseau','cheval','souris'], 2],
  ['Quel animal vert saute dans la mare ?', 'grenouille', ['vache','chat','poule','mouton'], 2],
  ['Qui est le roi des animaux ?', 'lion', ['souris','lapin','poule','escargot'], 2],
  ['Quel animal a des rayures noires et blanches ?', 'zebre', ['lion','girafe','elephant','singe'], 2],
  ['Quel camion éteint le feu ?', 'pompiers', ['voiture','tracteur','velo','bus'], 2],
  ['Qu’est-ce qu’on lit ?', 'livre', ['ballon','chaussure','cuillere','tambour'], 1],
  ['Quel animal a huit bras ?', 'pieuvre', ['chat','poule','poisson','cheval'], 3],
  ['Quel oiseau ne vole pas et vit sur la glace ?', 'pingouin', ['hibou','aigle','oiseau','canard'], 3],
  ['Quel animal a une bosse et vit dans le désert ?', 'chameau', ['vache','mouton','pingouin','grenouille'], 3],
  ['Qui tisse une toile ?', 'araignee', ['fourmi','abeille','escargot','coccinelle'], 3],
  ['Quel animal se transforme en papillon ?', 'chenille', ['fourmi','escargot','araignee','abeille'], 3],
];
function genDevinette(maxDiff){
  return function(L){
    const d = pick(DEVINETTES.filter(x => x[3] <= Math.min(maxDiff, maxDiff > 2 ? L + 1 : L)));
    const w = V(d[1]);
    const bads = sample(d[2], Math.min(d[2].length, nChoices(L, 1, 2, 3))).map(V);
    return { type:'pick', text:d[0], say:[d[0]], stage:'', opts: options(w, bads, x => emW(x), x => x.nom), sig: sig('dev', d[1]) };
  };
}
SK('a_devinettes', { subj:'lang', icon:'❓', name:'Devinettes', intro:'Écoute la devinette, et trouve la réponse !', gen: genDevinette(2) });

/* ---- Couleurs ---- */
const A_COL1 = ['rouge','bleu','jaune','vert'], A_COL2 = A_COL1.concat(['orange','rose']), A_COL3 = A_COL2.concat(['violet','marron','noir']);
const COULEUR_DE = [['fraise','rouge'],['banane','jaune'],['grenouille','vert'],['carotte','orange'],['cochon','rose'],['aubergine','violet'],['ours','marron'],['tomate','rouge'],['citron','jaune'],['brocoli','vert'],['poussin','jaune'],['chocolat','marron']];
SK('a_couleurs', { subj:'math', icon:'🎨', name:'Les couleurs', intro:'On joue avec les couleurs !',
  gen(L){
    const set = (L === 1 ? A_COL1 : L === 2 ? A_COL2 : A_COL3).map(c => COLOR[c]);
    if (L >= 2 && rnd(3) === 0){
      const [id, col] = pick(COULEUR_DE), w = V(id), c = COLOR[col];
      const q = 'De quelle couleur est ' + w.nom + ' ?';
      const bads = distract(A_COL2.map(x => COLOR[x]), c, nChoices(L, 1, 2, 3), x => x.id);
      return { type:'pick', text:q, say:[q], stage: emW(w, 'xl'), opts: options(c, bads, x => blob(x.hex), x => x.nom), sig: sig('colde', id) };
    }
    const c = pick(set), q = c.id === 'orange' ? 'Touche la couleur orange.' : 'Touche le ' + c.nom + '.';
    const shape = L === 1 ? 'rond' : pick(['rond','carre','coeur','etoile']);
    const bads = distract(set, c, nChoices(L, 1, 2, 3), x => x.id);
    return { type:'pick', text:q, say:[q], stage:'', opts: options(c, bads, x => blob(x.hex, shape), x => x.nom), sig: sig('col', c.id, shape) };
  } });

/* ---- Éclater les ballons d'une couleur ---- */
const BALLONS = { rouge:'rouges', bleu:'bleus', jaune:'jaunes', vert:'verts', orange:'orange', rose:'roses' };
SK('a_ballons', { subj:'math', icon:'🎈', name:'Éclater les ballons de la bonne couleur', intro:'Éclate les ballons de la bonne couleur. Attention, il y en a plusieurs !',
  gen(L){
    const cols = Object.keys(BALLONS), c = pick(L === 1 ? cols.slice(0, 4) : cols), nOui = L === 1 ? 2 : 3, nTot = L === 1 ? 4 : L === 2 ? 6 : 8;
    const autres = sample(cols.filter(x => x !== c), L === 1 ? 1 : L === 2 ? 2 : 3);
    const items = shuffle(Array.from({ length: nOui }, () => c).concat(Array.from({ length: nTot - nOui }, (_, i) => autres[i % autres.length])));
    const q = 'Éclate tous les ballons ' + BALLONS[c] + ' !';
    return { type:'multi', text:q, say:[q], pop:true, items: items.map(x => ({ h: balloon(COLOR[x].hex), ok: x === c, say:[] })), sig: sig('ballons', c, nTot) };
  } });

/* ---- Formes ---- */
const A_FORM1 = ['rond','carre','triangle','etoile','coeur'];
const toucheForme = s => 'Touche ' + s.nom + '.';
SK('a_formes', { subj:'math', icon:'🔺', name:'Les formes', intro:'On cherche les formes !',
  gen(L){
    const set = (L < 3 ? A_FORM1 : A_FORM1.concat(['rectangle','losange'])).map(s => SHAPE[s]);
    const s = pick(set), hex = pick(COLORS.slice(0, 7)).hex;
    const bads = distract(set, s, nChoices(L, 1, 2, 3), x => x.id);
    const mixed = L === 3; // au niveau 3, chaque forme a sa couleur : la couleur n'aide plus
    const cols = shuffle(COLORS.slice(0, 7)).map(c => c.hex);
    let i = 0;
    return { type:'pick', text: toucheForme(s), say:[toucheForme(s)], stage:'',
      opts: options(s, bads, x => shapeSvg(x.id, mixed ? cols[i++] : hex), x => x.nom), sig: sig('forme', s.id) };
  } });

/* ---- Grand / petit ---- */
SK('a_taille', { subj:'math', icon:'🐘', name:'Grand et petit', intro:'Le plus grand, ou le plus petit ?',
  gen(L){
    const w = pick(A_ANIMAUX1.concat(A_ALIMENTS, A_VEHICULES));
    const grand = pick([true, false]);
    const sizes = L === 1 ? ['sz1','sz4'] : L === 2 ? ['sz1','sz2','sz4'] : ['sz1','sz2','sz3','sz4'];
    const good = grand ? sizes[sizes.length - 1] : sizes[0];
    const q = grand ? 'Touche le plus grand.' : 'Touche le plus petit.';
    return { type:'pick', text:q, say:[q], stage:'', align:'end',
      opts: shuffle(sizes).map(s => ({ h: em(w.e, s), ok: s === good, say: [] })), sig: sig('taille', w.id, grand) };
  } });

/* ---- Petites quantités : « Où y en a-t-il deux ? » ---- */
const ouYEnA = n => n === 1 ? 'Où y en a-t-il un seul ?' : 'Où y en a-t-il ' + NB[n] + ' ?';
const A_COMPTABLES = ['pomme','fraise','etoile','ballon','poisson','coccinelle','fleur','biscuit','papillon','carotte','poussin','banane'].map(V);
SK('a_quantite', { subj:'math', icon:'🎲', name:'Les petites quantités (1 à 5)', intro:'On regarde combien il y en a.',
  gen(L){
    const max = L === 1 ? 2 : L === 2 ? 3 : 5;
    const n = rndInt(1, max), w = pick(A_COMPTABLES);
    const others = []; for (let i = 1; i <= Math.max(max, 3); i++) if (i !== n) others.push(i);
    const bads = sample(others, nChoices(L, 1, 2, 2));
    return { type:'pick', text: ouYEnA(n), say:[ouYEnA(n)], stage:'',
      opts: options(n, bads, x => group(w.e, x), null), hint:{ say:[PH.compte] }, sig: sig('qte', n, w.id) };
  } });

/* ---- Compter en touchant : la voix compte avec elle ---- */
const ilYEnA = n => n === 1 ? 'Il y en a un !' : 'Il y en a ' + NB[n] + ' !';
SK('a_compter', { subj:'math', icon:'👆', name:'Compter en touchant (jusqu’à 6)', intro:'Touche chaque image, et on compte ensemble !',
  gen(L){
    const max = L === 1 ? 3 : L === 2 ? 5 : 6;
    const n = rndInt(2, max), w = pick(A_COMPTABLES);
    const q = 'Touche chaque image pour compter.';
    const a = { type:'count', text:q, say:[q], e: w.e, n, countSay: NB.slice(1, n + 1), done:{ say:[ilYEnA(n)] }, sig: sig('cpt', n, w.id) };
    if (L === 3){ // puis on montre le chiffre : premier contact avec l'écriture des nombres
      const bads = sample([1,2,3,4,5,6].filter(x => x !== n), 1);
      a.ask = { text:'Touche le chiffre ' + NB[n] + '.', say:['Touche le chiffre ' + NB[n] + '.'], opts: options(n, bads, x => num(x), null) };
    }
    return a;
  } });

/* ---- Donner : « Donne-m'en deux » ---- */
const donneMoi = n => n === 1 ? 'J’en veux un seul.' : 'J’en veux ' + NB[n] + '.';
SK('a_donner', { subj:'math', icon:'🧺', name:'Donner le bon nombre (1 à 5)', intro:'J’ai faim ! Donne-moi à manger.',
  gen(L){
    const max = L === 1 ? 2 : L === 2 ? 3 : 5;
    const n = rndInt(1, max), w = pick(['pomme','carotte','biscuit','fraise','banane'].map(V));
    return { type:'give', text: donneMoi(n), say:[donneMoi(n)], e: w.e, n, pool: Math.min(max + 2, 7), countSay: NB.slice(1, 8),
      tooMany:'Oh, il y en a trop !', tooFew:'Il n’y en a pas assez.', done:{ say:['Merci ! Miam !'] }, sig: sig('don', n, w.id) };
  } });

/* ---- Le plus / le moins ---- */
SK('a_plus', { subj:'math', icon:'⚖️', name:'Le plus, le moins', intro:'Où y en a-t-il le plus ?',
  gen(L){
    const plus = L < 3 ? true : pick([true, false]);
    let a = rndInt(1, L === 1 ? 2 : 4), b = L === 1 ? a + rndInt(2, 3) : a + rndInt(1, 2);
    if (b > 7) b = 7;
    const w = pick(A_COMPTABLES);
    const q = plus ? 'Où y en a-t-il le plus ?' : 'Où y en a-t-il le moins ?';
    const good = plus ? b : a;
    return { type:'pick', text:q, say:[q], stage:'', opts: shuffle([a, b]).map(x => ({ h: group(w.e, x), ok: x === good, say: [] })), sig: sig('plus', a, b, plus) };
  } });

/* ---- Premiers chiffres ---- */
const toucheChiffre = n => 'Touche le chiffre ' + NB[n] + '.';
SK('a_chiffres', { subj:'math', icon:'🔢', name:'Les chiffres de 1 à 5', intro:'On découvre les chiffres !',
  gen(L){
    const max = L === 1 ? 3 : 5, n = rndInt(1, max);
    const set = []; for (let i = 1; i <= max; i++) set.push(i);
    if (L === 3 && rnd(2)){ // chiffre → quantité
      const w = pick(A_COMPTABLES), bads = sample(set.filter(x => x !== n), 2);
      return { type:'pick', text: ouYEnA(n), say:['Regarde ce chiffre.', ouYEnA(n)], stage: num(n, 'xl'),
        opts: options(n, bads, x => group(w.e, x), null), sig: sig('chq', n) };
    }
    const bads = sample(set.filter(x => x !== n), nChoices(L, 1, 2, 3));
    return { type:'pick', text: toucheChiffre(n), say:[toucheChiffre(n)], stage:'', opts: options(n, bads, x => num(x), x => NB[x]), sig: sig('chf', n) };
  } });

/* ---- Trier dans deux paniers ---- */
const TRIS = [
  { q:'Les animaux d’un côté, les fruits de l’autre.', a:['chat','chien','lapin','vache','cochon','poule','canard','mouton'], b:['pomme','poire','banane','fraise','orange','citron','raisin','pasteque'], ia:'🐾', ib:'🍽️' },
  { q:'Ce qui roule d’un côté, les habits de l’autre.', a:['voiture','bus','train','velo','camion','tracteur','moto'], b:['chapeau','chaussure','gants','echarpe','teeshirt','pantalon','robe','manteau'], ia:'🛣️', ib:'🧺' },
  { q:'Les animaux d’un côté, ce qui roule de l’autre.', a:['chat','chien','lapin','vache','cochon','poule','cheval','mouton'], b:['voiture','bus','train','velo','camion','tracteur','moto'], ia:'🐾', ib:'🛣️' },
  { q:'Ce qui se mange d’un côté, les habits de l’autre.', a:['pomme','banane','fraise','pain','fromage','gateau','carotte','glace'], b:['chapeau','chaussure','gants','echarpe','teeshirt','pantalon','robe','manteau'], ia:'🍽️', ib:'🧺' },
];
SK('a_trier', { subj:'logic', icon:'🧺', name:'Trier par famille', intro:'On range chaque chose à sa place !',
  gen(L){
    const t = pick(TRIS), n = L === 1 ? 4 : L === 2 ? 5 : 6;
    const items = shuffle(sample(t.a, Math.ceil(n / 2)).map(id => ({ w: V(id), k: 'a' })).concat(sample(t.b, Math.floor(n / 2)).map(id => ({ w: V(id), k: 'b' }))));
    return { type:'sort', text:t.q, say:[t.q],
      bins:[{ k:'a', h: t.a.slice(0, 3).map(id => em(V(id).e)).join('') }, { k:'b', h: t.b.slice(0, 3).map(id => em(V(id).e)).join('') }],
      items: items.map(x => ({ h: emW(x.w), k: x.k, say:[x.w.nom] })), sig: sig('tri', TRIS.indexOf(t)) };
  } });

/* ---- Le même ---- */
const SOSIES = [['chat','tigre','lion'],['pomme','tomate','cerises'],['voiture','bus','camion'],['etoile','soleil','fleur'],['chien','loup','renard'],['oiseau','poussin','canard'],['lune','banane','croissant'],['orange','citron','ballon'],['souris','lapin','koala'],['train','tracteur','pompiers']];
SK('a_pareil', { subj:'logic', icon:'👯', name:'Trouver le même', intro:'Regarde bien l’image, et trouve la même !',
  gen(L){
    let w, bads;
    if (L === 3){ const s = pick(SOSIES).map(V); w = pick(s); bads = s.filter(x => x !== w); }
    else { const fam = pick(A_TOUS); w = pick(fam); bads = distract(L === 1 ? A_TOUS.filter(f => f !== fam).flat() : fam, w, nChoices(L, 1, 2, 2), x => x.e); }
    return { type:'pick', text:PH.meme, say:[PH.meme], stage: `<div class="model">${emW(w, 'xl')}</div>`, opts: options(w, bads, x => emW(x), null), sig: sig('meme', w.id) };
  } });

/* ---- L'ombre ---- */
const OMBRES = ['girafe','elephant','tortue','canard','poisson','papillon','escargot','voiture','avion','velo','arbre','maison','etoile','banane','carotte','cle','parapluie','guitare','ciseaux','fusee','bateau','crocodile','chameau','requin','crabe','pieuvre','ballon','couronne','dinosaure','serpent','araignee','ananas','cactus','helicoptere','tracteur','train','licorne','mouton','sapin','botte'].map(V);
SK('a_ombre', { subj:'logic', icon:'👤', name:'À qui est cette ombre ?', intro:'À qui est cette ombre ?',
  gen(L){
    const w = pick(OMBRES), bads = distract(OMBRES, w, nChoices(L, 1, 2, 3), x => x.e);
    const q = 'À qui est cette ombre ?';
    return { type:'pick', text:q, say:[q], stage: `<div class="model">${shadow(w.e)}</div>`, opts: options(w, bads, x => emW(x), x => x.nom), sig: sig('ombre', w.id) };
  } });

/* ---- Mémory ---- */
function genMemory(fams, sizes){
  return function(L){
    const n = sizes[L - 1], ws = sample(pick(fams), n);
    const q = 'Retrouve les paires !';
    return { type:'memory', text:q, say:[q], pairs: ws.map(w => ({ a: emW(w), b: emW(w), say:[w.nom] })), sig: sig('mem', n, ws.map(w => w.id).join('')) };
  };
}
SK('a_memory', { subj:'logic', icon:'🃏', name:'Mémory', intro:'On retourne les cartes pour trouver les paires !', gen: genMemory([A_ANIMAUX1, A_ALIMENTS, A_VEHICULES], [2, 3, 4]) });

/* ---- L'intrus ---- */
SK('a_intrus', { subj:'logic', icon:'🕵️', name:'Trouver l’intrus', intro:'Il y a un intrus ! Trouve-le.',
  gen(L){
    const q = 'Trouve l’intrus.';
    const fams = [A_ANIMAUX1, A_ALIMENTS, A_VEHICULES, A_VETEMENTS];
    const fam = pick(fams), autre = pick(fams.filter(f => f !== fam));
    const intru = pick(autre);
    let same;
    if (L === 1){ const w = pick(fam); same = [w, w]; }          // 2 identiques + 1 différent
    else if (L === 2){ const w = pick(fam); same = [w, w, w]; }  // 3 identiques + 1 différent
    else same = sample(fam, 3);                                   // 3 de la même famille + 1 d'une autre
    const opts = shuffle(same.map(w => ({ h: emW(w), ok:false, say:[] })).concat([{ h: emW(intru), ok:true, say:[intru.nom] }]));
    return { type:'pick', text:q, say:[q], stage:'', opts, hint:{ say:['Cherche celui qui n’est pas comme les autres.'] }, sig: sig('intrus', intru.id, L) };
  } });

/* ---- Suites ---- */
function genSuite(kindsByLevel){
  return function(L){
    const kind = pick(kindsByLevel[L - 1]);
    const useColors = rnd(2) === 0;
    const pool = useColors ? shuffle(COLORS.slice(0, 7)).map(c => ({ h: blob(c.hex), k: c.id })) : sample(A_COMPTABLES.concat(A_VEHICULES), 4).map(w => ({ h: emW(w), k: w.id }));
    const [A, B, C] = pool;
    const unit = { AB:[A,B], AAB:[A,A,B], ABB:[A,B,B], ABC:[A,B,C], AABB:[A,A,B,B] }[kind];
    const len = kind === 'AB' ? 5 : 6;
    const seq = []; for (let i = 0; i <= len; i++) seq.push(unit[i % unit.length]);
    const ans = seq[len], shown = seq.slice(0, len);
    const cands = uniq(unit).filter(x => x !== ans);
    if (cands.length < 2 && L > 1) cands.push(pool[3] || pool[2]);
    const q = 'Qu’est-ce qui vient après ?';
    return { type:'pick', text:q, say:[q], stage: `<div class="seq ${shown.length > 5 ? 'long' : ''}">${shown.map(x => x.h).join('')}<span class="hole">?</span></div>`,
      opts: shuffle([ans].concat(cands)).map(x => ({ h: x.h, ok: x === ans, say: [] })), hint:{ say:['Regarde bien : ça se répète.'] }, sig: sig('suite', kind, unit.map(x => x.k).join('')) };
  };
}
SK('a_suites', { subj:'logic', icon:'🔁', name:'Continuer une suite', intro:'Regarde bien la suite, et trouve ce qui vient après.', gen: genSuite([['AB'], ['AB'], ['AAB','ABB']]) });

/* ---- Ce qui va ensemble ---- */
const ASSOC = [['chien','os'],['poule','oeuf'],['abeille','miel'],['pluie','parapluie'],['pied','chaussure'],['main','gants'],['cle','porte'],['vache','lait'],['singe','banane'],['lapin','carotte'],['souris','fromage'],['oeil','lunettes'],['feu','pompiers'],['crayon','livre'],['lune','etoile']];
SK('a_assoc', { subj:'logic', icon:'🤝', name:'Ce qui va ensemble', intro:'Qu’est-ce qui va ensemble ?',
  gen(L){
    const p = pick(ASSOC), sens = rnd(2), q0 = V(p[sens]), ans = V(p[1 - sens]);
    const autres = ASSOC.filter(x => x !== p).map(x => V(x[1 - sens]));
    const bads = distract(autres, ans, nChoices(L, 1, 2, 3), x => x.e);
    const q = 'Qu’est-ce qui va avec ' + q0.nom + ' ?';
    return { type:'pick', text:q, say:[q], stage: `<div class="model">${emW(q0, 'xl')}</div>`, opts: options(ans, bads, x => emW(x), x => x.nom), sig: sig('assoc', p[0], sens) };
  } });

/* ---- Émotions ---- */
const EMOTIONS = [['😄','Qui est content ?'],['😢','Qui est triste ?'],['😠','Qui est en colère ?'],['😴','Qui dort ?'],['😱','Qui a peur ?']];
SK('a_emotions', { subj:'vie', icon:'😄', name:'Les émotions', intro:'Regarde bien les visages.',
  gen(L){
    const set = L === 1 ? EMOTIONS.slice(0, 4) : EMOTIONS, m = pick(set);
    const bads = distract(set, m, nChoices(L, 1, 2, 3), x => x[0]);
    return { type:'pick', text:m[1], say:[m[1]], stage:'', opts: options(m, bads, x => em(x[0]), null), sig: sig('emo', m[0]) };
  } });

/* ---- Je me débrouille (météo, quotidien) ---- */
const SITUATIONS = [
  ['Il pleut ! Que prends-tu ?', 'parapluie', ['lunettes','ballon','glace'], 1],
  ['Il fait très froid. Que mets-tu ?', 'manteau', ['teeshirt','robe','casquette'], 1],
  ['Il neige ! Que mets-tu à tes mains ?', 'gants', ['chaussettes','chapeau','lunettes'], 1],
  ['Il y a du soleil. Que mets-tu sur ta tête ?', 'casquette', ['gants','echarpe','botte'], 1],
  ['Il y a des flaques d’eau. Que mets-tu à tes pieds ?', 'botte', ['gants','casquette','robe'], 1],
  ['C’est la nuit, tu es fatiguée. Où vas-tu ?', 'lit', ['ecole','velo','ballon'], 1],
  ['Tu as très soif. Que prends-tu ?', 'eau', ['pain','bonbon','savon'], 1],
  ['Tes mains sont sales. Que prends-tu ?', 'savon', ['bonbon','livre','tambour'], 1],
  ['Tu veux lire une histoire. Que prends-tu ?', 'livre', ['marteau','savon','chaussure'], 1],
  ['Tu veux faire de la musique. Que prends-tu ?', 'tambour', ['cuillere','savon','chaussure'], 1],
];
function genSituation(bank){
  return function(L){
    const d = pick(bank.filter(x => x[3] <= L + 1)), w = V(d[1]);
    const bads = sample(d[2], Math.min(d[2].length, nChoices(L, 1, 2, 3))).map(V);
    return { type:'pick', text:d[0], say:[d[0]], stage:'', opts: options(w, bads, x => emW(x), x => x.nom), sig: sig('situ', d[1]) };
  };
}
SK('a_debrouille', { subj:'vie', icon:'🌦️', name:'Je me débrouille', intro:'Écoute bien, et choisis ce qu’il te faut.', gen: genSituation(SITUATIONS) });

/* ---- Anglais : écoute → image ---- */
const ecouteAnglais = 'Écoute le mot en anglais.';
function genEnglish(list, tag){
  return function(L){
    const w = pick(list), bads = distract(list, w, nChoices(L, 1, 2, 3), x => x.e || x.id);
    return { type:'pick', text:'🇬🇧 ' + w.en, say:[ecouteAnglais, EN(w.en)], stage:'',
      opts: options(w, bads, x => x.hex ? blob(x.hex) : emW(x), x => [EN(x.en)]), done:{ say:[EN(w.en), w.nom] }, sig: sig('en', tag, w.id || w.en) };
  };
}
const EN_ANIMAUX_A = ['chat','chien','vache','cochon','cheval','poisson','oiseau','canard','lapin','souris'].map(V);
SK('a_en_animaux',  { subj:'en', icon:'🐶', name:'Anglais : les animaux', intro:'On écoute des mots en anglais !', gen: genEnglish(EN_ANIMAUX_A, 'ani') });
SK('a_en_couleurs', { subj:'en', icon:'🌈', name:'Anglais : les couleurs', intro:'Les couleurs en anglais !', gen: genEnglish(COLORS.slice(0, 6), 'col') });
SK('a_en_nombres', { subj:'en', icon:'✌️', name:'Anglais : un, deux, trois', intro:'On compte en anglais !',
  gen(L){
    const max = L === 1 ? 2 : L === 2 ? 3 : 5, n = rndInt(1, max), w = pick(A_COMPTABLES);
    const set = []; for (let i = 1; i <= Math.max(3, max); i++) set.push(i);
    const bads = sample(set.filter(x => x !== n), nChoices(L, 1, 2, 2));
    return { type:'pick', text:'🇬🇧 ' + NB_EN[n], say:[ecouteAnglais, EN(NB_EN[n])], stage:'', opts: options(n, bads, x => group(w.e, x), x => [EN(NB_EN[x])]),
      done:{ say:[EN(NB_EN[n]), NB[n]] }, sig: sig('en', 'nb', n, w.id) };
  } });

/* ---- Son prénom et ses lettres ---- */
const toucheLettre = l => 'Touche la lettre ' + l + '.';
const PRENOMS_AUTRES = ['BASILE','MAMAN','PAPA','LILA','REX','LOUIS','EMMA','JULES','ZOÉ','NINA'];
function genPrenom(){
  return function(L, p){
    const name = p.name.toUpperCase();
    const q = 'Touche ton prénom, ' + p.name + ' !';
    const pool = PRENOMS_AUTRES.filter(x => x !== name && (L < 3 || x[0] !== name[0]));
    let bads = sample(pool, nChoices(L, 1, 2, 2));
    if (L === 3) bads = [name[0] + sample(pool, 1)[0].slice(1), sample(pool, 1)[0]]; // même initiale : il faut regarder plus loin
    bads = uniq(bads.filter(x => x !== name));
    return { type:'pick', text:q, say:[q], stage:'', opts: shuffle([name].concat(bads)).map(x => ({ h: word(x), ok: x === name, say: [] })),
      hint:{ say:['Ton prénom commence par la lettre ' + name[0] + '.'] }, reading:true, sig: sig('prenom', L, bads.join('')) };
  };
}
SK('a_prenom', { subj:'lang', icon:'🏷️', name:'Reconnaître son prénom', intro:'On cherche ton prénom !', gen: genPrenom() });
SK('a_lettres', { subj:'lang', icon:'🔤', name:'Les lettres de son prénom', intro:'On découvre les lettres de ton prénom !',
  gen(L, p){
    const mine = uniq(p.name.toUpperCase().split('').filter(c => ALPHA.includes(c)));
    const l = pick(L === 1 ? mine.slice(0, 3) : mine);
    const pool = L === 3 ? ALPHA : uniq(mine.concat(['O','S','T','L','R','B']));
    const bads = distract(pool, l, nChoices(L, 1, 2, 3));
    return { type:'pick', text: toucheLettre(l), say:[toucheLettre(l)], stage:'', opts: options(l, bads, x => ltr(x), null), reading:true, sig: sig('lettre', l) };
  } });

/* ---- Premiers tracés (traits, ronds, lettres du prénom) ---- */
const traceLettre = l => 'Trace la lettre ' + l + '.';
const traceChiffre = n => 'Trace le chiffre ' + NB[n] + '.';
SK('a_tracer', { subj:'trace', icon:'✍️', name:'Premiers tracés', intro:'Avec ton doigt, suis le chemin !',
  gen(L, p){
    const set = L === 1 ? ['_v','_h','_d'] : L === 2 ? ['_o','_x','_z','_v','_h'] : uniq(p.name.toUpperCase().split('').filter(c => ALPHA.includes(c))).concat(['_o','_w']);
    const g = pick(set), q = 'Suis le chemin avec ton doigt.';
    return { type:'trace', text:q, say: g[0] === '_' ? [q] : [traceLettre(g), q], glyph: g, mode: 'guide', sig: sig('trace', g) };
  } });

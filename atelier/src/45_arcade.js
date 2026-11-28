/* ═════════════════════════════════════════════════════════════
   LES JEUX D'ARCADE (sans DOM) : la récompense qui fait encore travailler.
   On y entre avec un JETON, gagné tous les N exercices réussis du premier coup.
   UN jeton = UNE partie : on ne garde jamais plus d'un jeton, et on ne peut
   pas rejouer sans avoir de nouveau réussi des exercices.
   Quatre jeux, au choix de l'enfant :
     • attrape  — toucher seulement ce qui est demandé (attention, réflexes,
                  reconnaissance rapide : couleurs, formes, chiffres, lettres…) ;
     • lumières — refaire une suite de lumières qui s'allonge (mémoire) ;
     • course   — changer de couloir pour ramasser les étoiles et éviter les
                  obstacles (anticipation, repérage gauche / droite) ;
     • coucou   — toucher vite les amis qui sortent, mais pas l'intrus
                  (vitesse de réaction, savoir se retenir).
   ═════════════════════════════════════════════════════════════ */
const ARC_COLORS = ['rouge','bleu','jaune','vert','orange','rose','violet'].map(id => COLOR[id]);
const ARC_IMGS = ['chat','chien','lapin','vache','cochon','poule','canard','tortue','grenouille','poisson','papillon','pomme','banane','fraise','carotte','voiture','avion','bateau','soleil','lune','ballon','fleur','maison','cadeau']
  .filter(id => VOCAB[id]).map(id => VOCAB[id]);
const ARC_SHAPE_HEX = '#7d6be0';
/* lettres qui se ressemblent : de bons pièges pour Basile à partir du niveau 2 */
const ARC_LOOK = { b:'dpq', d:'bpq', p:'bdq', q:'bdp', m:'nw', n:'mu', u:'nv', v:'uw', w:'mv', i:'lj', l:'it', t:'lf', f:'te', e:'fc', c:'eo', o:'ca', a:'oe', g:'qj', j:'ig', h:'nk', k:'hx', r:'nt', s:'zc', x:'kz', y:'vj', z:'sx' };
const ARC_TIME = { A: 30, B: 40 };       // durée d'une partie (secondes)
const ARC_MAX_TOK = 1;                    // un jeton = une partie ; jamais de jetons en réserve
/* les jeux : per = points pour une pièce ; min1 = points pour une première étoile */
const ARC_GAMES = {
  catch: { nom:'Attrape',  icon:{ A:'🎯', B:'🎯' }, per:3, min1:3 },
  simon: { nom:'Lumières', icon:{ A:'🚦', B:'🚦' }, per:1, min1:2 },
  run:   { nom:'Course',   icon:{ A:'🦄', B:'🦖' }, per:5, min1:3 },
  mole:  { nom:'Coucou',   icon:{ A:'🐞', B:'🦕' }, per:5, min1:3 },
};
const ARC_GAME_IDS = Object.keys(ARC_GAMES);
/* « coucou » : les amis à toucher (ceux de l'aventure) et l'intrus à laisser */
const ARC_MOLE = { A: { goods:['🐞','🦊','🐥','🐸','🐬','🦋'], bad:'⛈️' }, B: { goods:['tri','dip','ste','ank','pte','spi','rex'], bad:'🌵' } };
const ARC_RUN = { A: { bad:'⛈️' }, B: { bad:'🌵' } };

const ARC_SAY = {
  tok: reg('Tu as gagné un jeton de jeu !'),
  offer: reg('Tu as gagné une partie de jeu ! On joue ?'),
  none: reg('Réussis des exercices pour gagner un jeton de jeu !'),
  intro: { ami: reg('Attrape vite les bulles ! Mais seulement celles que je te dis.'), bas: reg('Attrape vite les météorites ! Mais seulement celles que je te dis.') },
  catchIt: reg('Voici ce que tu dois attraper.'),
  change: reg('Attention, ça change !'),
  end: [reg('Bien joué ! Quels réflexes !'), reg('Bravo ! Tu as été très rapide.'), reg('Belle partie !')],
  low: reg('Bien essayé ! Tu feras encore mieux la prochaine fois.'),
  record: reg('Nouveau record ! Bravo !'),
  day: reg('C’est fini pour aujourd’hui ! Tu rejoueras demain.'),
  simon: reg('Regarde bien les lumières. Ensuite, refais la même chose.'),
  yourTurn: reg('À toi de jouer !'),
  run: { ami: reg('Touche le chemin pour faire courir Lila. Ramasse les étoiles, et évite les nuages d’orage !'), bas: reg('Touche le chemin pour faire courir Rex. Ramasse les étoiles, et évite les cactus !') },
  mole: { ami: reg('Touche vite les amis de Lila quand ils sortent ! Mais pas le nuage d’orage.'), bas: reg('Touche vite les bébés dinosaures quand ils sortent ! Mais pas les cactus.') },
};
/* tout ce qui peut être annoncé pendant une partie est enregistré */
reg(ARC_COLORS.map(c => c.nom)); reg(ARC_COLORS.map(c => EN(c.en))); reg(SHAPES.map(s => s.nom));
reg(ALPHA.map(toucheLettre)); reg([1,2,3,4,5,6,7,8,9].map(toucheChiffre)); reg(sylList(3).map(s => '§' + s));

/* une forme sans couleur (blanche, contour foncé) : le modèle à imiter quand seule la forme compte */
const arcShapeModel = id => shapeSvg(id, '#ffffff').replace('rgba(0,0,0,.28)', '#3b3663').replace('stroke-width="3"', 'stroke-width="7"');
/* un objet qui traverse l'écran : k = ce que c'est (pour comparer), h = son dessin */
const arcObj = (k, h) => ({ k: String(k), h });
const ARC_MODES = {
  /* ----- Amicie ----- */
  col: { band:'A', make(L){
    const pool = ARC_COLORS.slice(0, L === 1 ? 4 : L === 2 ? 6 : 7), t = pick(pool);
    const o = c => arcObj(c.id, blob(c.hex, 'rond'));
    return { goods:[o(t)], bads: distract(pool, t, L === 1 ? 2 : 3, c => c.id).map(o), say:[ARC_SAY.catchIt, t.nom], sig: t.id };
  } },
  forme: { band:'A', make(L){
    const pool = SHAPES.slice(0, L === 1 ? 3 : L === 2 ? 5 : 7), t = pick(pool);
    /* niveau 1 : tout est de la même couleur (seule la forme compte) ; ensuite les couleurs varient et il faut les ignorer */
    const hexes = L === 1 ? [ARC_SHAPE_HEX] : ARC_COLORS.slice(0, 4).map(c => c.hex);
    const all = s => hexes.map(h => arcObj(s.id, shapeSvg(s.id, h)));
    /* le modèle n'a pas de couleur dès que les couleurs varient : sinon l'enfant ne touche que les formes de la couleur du modèle (remarque de Clément du 28/11/2026) */
    const label = hexes.length > 1 ? arcShapeModel(t.id) : null;
    return { goods: all(t), bads: distract(pool, t, L === 1 ? 2 : 3, s => s.id).reduce((a, s) => a.concat(all(s)), []), say:[ARC_SAY.catchIt, t.nom], sig: t.id, label };
  } },
  img: { band:'A', make(L){
    const t = pick(ARC_IMGS), o = w => arcObj(w.id, emW(w));
    return { goods:[o(t)], bads: distract(ARC_IMGS, t, L === 1 ? 2 : L === 2 ? 3 : 5, w => w.e).map(o), say:[ARC_SAY.catchIt, t.nom], sig: t.id };
  } },
  chiffre: { band:'A', make(L){
    const max = L === 1 ? 3 : L === 2 ? 5 : 9, t = rndInt(1, max), pool = []; for (let i = 1; i <= max; i++) pool.push(i);
    const o = n => arcObj(n, num(n));
    return { goods:[o(t)], bads: distract(pool, t, L === 1 ? 2 : 3).map(o), say:[toucheChiffre(t)], sig: t };
  } },
  /* ----- Basile ----- */
  nb: { band:'B', make(L){
    const lo = L === 3 ? 10 : 0, hi = L === 1 ? 10 : L === 2 ? 20 : 30, t = rndInt(lo, hi);
    /* pièges : les voisins et, quand il existe, le nombre « à l'envers » (12 / 21) */
    const near = [t - 1, t + 1, t + 10, t - 10, Number(String(t).split('').reverse().join(''))].filter(n => n >= 0 && n <= 30 && n !== t);
    const far = []; for (let i = lo; i <= hi; i++) if (i !== t) far.push(i);
    const bads = uniq(L === 1 ? distract(far, t, 3) : shuffle(uniq(near)).slice(0, 3).concat(distract(far, t, 2))).slice(0, L === 1 ? 3 : 4);
    const o = n => arcObj(n, num(n));
    return { goods:[o(t)], bads: bads.map(o), say:[ARC_SAY.catchIt, NB[t]], sig: t };
  } },
  lettre: { band:'B', make(L){
    const t = pick(ALPHA), low = t.toLowerCase(), o = (l, shown) => arcObj(l, ltr(shown));
    /* le « l » minuscule et le « I » majuscule se dessinent pareil : jamais l'un comme piège de l'autre */
    const ban = L === 1 ? [] : ({ I:['L'], L:['I'] }[t] || []);
    const look = (ARC_LOOK[low] || '').toUpperCase().split('').filter(l => !ban.includes(l));
    const others = ALPHA.filter(l => l !== t && !ban.includes(l));
    const badL = uniq(L === 1 ? distract(others, t, 3) : look.concat(distract(others.filter(l => !look.includes(l)), t, 2))).slice(0, L === 1 ? 3 : 4);
    /* niveau 1 : majuscules ; ensuite la lettre compte en majuscule ET en minuscule */
    const forms = l => L === 1 ? [o(l, l)] : [o(l, l), o(l, l.toLowerCase())];
    return { goods: forms(t), bads: badL.reduce((a, l) => a.concat(forms(l)), []), say:[toucheLettre(t)], sig: t, label: L === 1 ? null : ltr(t + ' ' + low) };
  } },
  syl: { band:'B', make(L){
    const list = sylList(L === 1 ? 1 : L === 2 ? 2 : 3), t = pick(list);
    const cOf = x => x.slice(0, x.startsWith('ch') ? 2 : 1), c = cOf(t), v = t.slice(c.length);
    const proche = (x, y) => SYL_PROCHES.some(g => g.includes(x) && g.includes(y));
    /* pièges de lecture : même consonne ou même voyelle, mais jamais deux syllabes que l'oreille confond */
    const memeC = list.filter(x => x !== t && cOf(x) === c && !proche(x.slice(c.length), v));
    const memeV = list.filter(x => x !== t && x.slice(cOf(x).length) === v && !proche(cOf(x), c));
    const bads = uniq(shuffle(memeC).slice(0, 2).concat(shuffle(memeV).slice(0, 2))).slice(0, L === 1 ? 3 : 4);
    const o = s => arcObj(s, ltr(s, 'syl'));
    return { goods:[o(t)], bads: bads.map(o), say:[ARC_SAY.catchIt, '§' + t], sig: t };
  } },
  encol: { band:'B', make(L){
    const pool = ARC_COLORS.slice(0, L === 1 ? 4 : 7), t = pick(pool), o = c => arcObj(c.id, blob(c.hex, 'rond'));
    return { goods:[o(t)], bads: distract(pool, t, L === 1 ? 2 : 3, c => c.id).map(o), say:[ARC_SAY.catchIt, EN(t.en)], sig: t.id };
  } },
};
const arcModesOf = p => Object.keys(ARC_MODES).filter(m => ARC_MODES[m].band === p.band);

const Arc = EA.Arc = {
  st(p){
    if (!p.arc || typeof p.arc !== 'object') p.arc = {};
    const a = p.arc, d = { tok:0, prog:0, best:0, plays:0, lvl:1, seen:0, last:'', day:'', dayN:0, nx:0 };
    Object.keys(d).forEach(k => { if (a[k] === undefined || a[k] === null) a[k] = d[k]; });
    if (!a.g || typeof a.g !== 'object') a.g = {};
    ARC_GAME_IDS.forEach(id => {
      if (!a.g[id] || typeof a.g[id] !== 'object') a.g[id] = id === 'catch' ? { best: a.best || 0, lvl: a.lvl || 1, seen: a.seen || 0 } : { best:0, lvl:1, seen:0 };
      const x = a.g[id]; x.best = x.best || 0; x.lvl = Math.min(3, Math.max(1, x.lvl || 1)); x.seen = x.seen || 0;
    });
    a.nx = ((Number(a.nx) || 0) % ARC_GAME_IDS.length + ARC_GAME_IDS.length) % ARC_GAME_IDS.length;
    if (a.tok > ARC_MAX_TOK) a.tok = ARC_MAX_TOK;          // (la 4.1 gardait jusqu'à 3 jetons)
    return a;
  },
  every: p => Number(p.settings.arcade) || 0,          // un jeton tous les N exercices réussis ; 0 = jeux désactivés
  dayMax: p => Number(p.settings.arcDay) || 0,          // parties par jour au plus ; 0 = pas de limite
  enabled(p){ return this.every(p) > 0; },
  /* appelé après chaque exercice réussi du premier coup ; vrai si un jeton vient d'être gagné */
  earn(p){
    if (!this.enabled(p)) return false;
    const a = this.st(p);
    if (a.tok >= ARC_MAX_TOK) return false;               // un jeton attend déjà : la jauge reste pleine
    a.prog++;
    if (a.prog < this.every(p)) return false;
    a.prog = 0; a.tok++;
    return true;
  },
  playedToday(p){ const a = this.st(p); return a.day === dayKey() ? a.dayN : 0; },
  /* pourquoi on ne peut pas jouer : '' (on peut), 'off', 'none' (pas de jeton), 'day' (assez joué aujourd'hui) */
  blocked(p){
    if (!this.enabled(p)) return 'off';
    if (this.st(p).tok <= 0) return 'none';
    if (this.dayMax(p) > 0 && this.playedToday(p) >= this.dayMax(p)) return 'day';
    return '';
  },
  canPlay(p){ return this.blocked(p) === ''; },
  /* les jeux passent à tour de rôle : l'enfant ne choisit pas (demande de Clément du 28/11/2026) */
  next(p){ return ARC_GAME_IDS[this.st(p).nx]; },
  /* dépense le jeton et rend le jeu du jour ('' si on ne peut pas jouer) ; le tour avance */
  take(p){ const game = this.next(p); if (!this.spend(p)) return ''; const a = this.st(p); a.nx = (a.nx + 1) % ARC_GAME_IDS.length; touch(p); return game; },
  /* le jeton est dépensé au lancement d'une partie */
  spend(p){
    if (!this.canPlay(p)) return false;
    const a = this.st(p), d = dayKey();
    if (a.day !== d){ a.day = d; a.dayN = 0; }
    a.tok--; a.dayN++; touch(p); return true;
  },
  /* « attrape » : une manche = ce qu'il faut attraper, les pièges, la phrase dite */
  round(p, avoid){
    const a = this.st(p), L = a.g.catch.lvl, modes = arcModesOf(p).filter(m => m !== (avoid && avoid.mode));
    for (let i = 0; i < 20; i++){
      const mode = pick(modes), r = ARC_MODES[mode].make(L);
      r.mode = mode; r.sig = mode + ':' + r.sig;
      if (r.sig !== a.last && r.bads.length){ a.last = r.sig; return r; }
    }
    const mode = modes[0], r = ARC_MODES[mode].make(L); r.mode = mode; r.sig = mode + ':' + r.sig; return r;
  },
  /* réglages de chaque jeu selon l'âge et le niveau de jeu (1 à 3) */
  tuning(p, game){
    game = game || 'catch';
    const L = this.st(p).g[game].lvl, A = p.band === 'A', secs = ARC_TIME[p.band], at = (a, b) => (A ? a : b)[L - 1];
    if (game === 'simon') return { secs: secs + 10, start: at([1, 2, 2], [2, 3, 3]), step: at([800, 700, 600], [650, 550, 450]), pads: 4 };
    /* course : cross = secondes pour arriver jusqu'à la mascotte ; gap = secondes entre deux rangées */
    if (game === 'run') return { secs, cross: at([4.2, 3.5, 3.0], [3.4, 2.9, 2.5]), gap: at([1.5, 1.25, 1.05], [1.15, 0.95, 0.8]), pBad: at([0.5, 0.8, 1], [0.7, 1, 1]), twoBad: L === 3 ? 0.4 : 0, pStar: 0.85 };
    /* coucou : life = secondes où le personnage reste sorti ; gap = secondes entre deux sorties */
    if (game === 'mole') return { secs, life: at([2.3, 1.9, 1.6], [1.8, 1.45, 1.15]), gap: at([1.15, 0.95, 0.8], [0.9, 0.72, 0.58]), pGood: 0.7, holes: 6, max: A ? 2 : 3 };
    /* attrape : cross = secondes pour traverser l'écran ; onScreen = objets visibles en même temps */
    return { secs, cross: at([7.5, 6.3, 5.4], [6.4, 5.4, 4.8]), onScreen: at([4, 5, 6], [4.5, 5.5, 6.2]), change: A ? L >= 3 : true, pGood: 0.5 };
  },
  /* fin de partie : pièces, record du jeu, niveau du jeu qui s'ajuste.
     score = points marqués ; errors = erreurs ; shown = points qu'il était possible de marquer */
  finish(p, game, score, errors, shown){
    const a = this.st(p), G = ARC_GAMES[game], x = a.g[game], ratio = score / Math.max(1, shown);
    const coins = Math.min(6, Math.floor(score / G.per)), record = score > x.best && score > 0;
    if (ratio >= 0.8 && errors <= Math.max(2, score / 5)) x.lvl = Math.min(3, x.lvl + 1);
    else if (ratio < 0.4 || errors > score) x.lvl = Math.max(1, x.lvl - 1);
    if (record) x.best = score;
    x.seen = 1; a.plays++; p.coins += coins;
    if (game === 'catch'){ a.best = x.best; a.lvl = x.lvl; a.seen = 1; }       // (anciens champs, lus par la 4.1)
    const stars = ratio >= 0.85 && errors <= 2 ? 3 : ratio >= 0.6 && score >= G.min1 ? 2 : score >= G.min1 ? 1 : 0;
    touch(p);
    return { coins, record, stars, best: x.best, lvl: x.lvl };
  },
};

/* ═════════════════════════════════════════════════════════════
   LE JEU (sans DOM) : aventures, chemin, histoire, cartes à collectionner,
   boutique, tirelire, cadeau du jour, trophées.
   Deux monnaies, comme décidé à la conception :
     • pièces  = récompense de l'EFFORT (chaque mission en donne) → boutique ;
     • étoiles = ce qui est RÉUSSI → fait grandir la mascotte.
   ═════════════════════════════════════════════════════════════ */
const SPEECH_STATIC = [];
const reg = (...t) => { t.flat().forEach(x => SPEECH_STATIC.push(x)); return t.length === 1 ? t[0] : t; };

/* ---------- les deux aventures ---------- */
const ADVENTURES = {
  ami: {
    title: 'Lila et l’arc-en-ciel',
    intro: [
      { art:'@mascot', say:'Voici Lila, la petite licorne.' },
      { art:'☁️😠', say:'Un matin, le nuage grognon a soufflé très, très fort.' },
      { art:'@rainbow0', say:'Pfff ! Toutes les couleurs de l’arc-en-ciel se sont envolées.' },
      { art:'@mascot', say:'Aide Lila à retrouver les couleurs ! Tu es prête ?' },
    ],
    final: [
      { art:'@rainbow7', say:'L’arc-en-ciel est tout entier !' },
      { art:'☁️😊', say:'Le nuage grognon sourit. Il veut devenir ton ami.' },
      { art:'@mascot', say:'Bravo ! Tu es une championne !' },
    ],
    zones: [
      { name:'Le jardin des fraises',     e:'🍓', bg:['#ffe3e3','#ffc9c9'], deco:['🍓','🌷','🐞','🍎'], prize:{ col:'rouge',  e:'🐞', say:'Tu as retrouvé le rouge ! La coccinelle devient ton amie.' },
        nodes:[['a_animaux','a_couleurs'],['a_pareil','a_cris'],['a_quantite','a_taille'],'chest',['a_animaux','a_compter'],['a_ballons','a_pareil'],['a_cris','a_quantite'],'boss'],
        cards:[['fraise','La fraise porte ses petites graines dehors, sur sa peau.'],['coccinelle','La coccinelle aide le jardinier : elle mange les petites bêtes qui abîment les plantes.'],['pomme','La pomme pousse sur un arbre : le pommier.'],['tomate','La tomate pousse au soleil, en été.'],['cerises','Les cerises poussent souvent par deux, accrochées ensemble.'],['piano','Le piano a des touches blanches et des touches noires.'],['tour_eiffel','La tour Eiffel est à Paris. Elle est très, très haute.']] },
      { name:'Le champ de carottes',      e:'🥕', bg:['#ffe8cc','#ffd8a8'], deco:['🥕','🦊','🍊','🌾'], prize:{ col:'orange', e:'🦊', say:'Tu as retrouvé l’orange ! Le renard devient ton ami.' },
        nodes:[['a_aliments','a_formes'],['a_memory','a_compter'],['a_intrus','a_emotions'],'chest',['a_aliments','a_ballons'],['a_formes','a_quantite'],['a_memory','a_animaux'],'boss'],
        cards:[['carotte','La carotte pousse sous la terre.'],['renard','Le renard a une grande queue toute touffue.'],['orange','L’orange se mange en petits quartiers.'],['tigre','Le tigre aime nager dans l’eau.'],['lion','Le papa lion a une grande crinière autour de la tête.'],['fusee','La fusée part très haut, dans l’espace.'],['lune','La nuit, on voit la lune dans le ciel.']] },
      { name:'La prairie du soleil',      e:'🌻', bg:['#fff3bf','#ffec99'], deco:['🌻','🐥','🐝','☀️'], prize:{ col:'jaune',  e:'🐥', say:'Tu as retrouvé le jaune ! Le poussin devient ton ami.' },
        nodes:[['a_vehicules','a_donner'],['a_ombre','a_plus'],['a_trier','a_en_animaux'],'chest',['a_vehicules','a_compter'],['a_donner','a_intrus'],['a_ombre','a_emotions'],'boss'],
        cards:[['soleil','Le soleil nous donne la lumière et la chaleur.'],['poussin','Le poussin sort d’un œuf.'],['banane','Les bananes poussent ensemble, en grappe, sur le bananier.'],['citron','Le citron est très acide : il pique la langue !'],['abeille','L’abeille fabrique le miel.'],['chateau','Il y a très longtemps, les rois et les reines vivaient dans des châteaux.'],['chevalier','Le chevalier porte une armure en métal.']] },
      { name:'La forêt des grenouilles',  e:'🌳', bg:['#d3f9d8','#b2f2bb'], deco:['🌳','🐸','🍄','🌿'], prize:{ col:'vert',   e:'🐸', say:'Tu as retrouvé le vert ! La grenouille devient ton amie.' },
        nodes:[['a_animaux2','a_devinettes'],['a_suites','a_tracer'],['a_debrouille','a_en_couleurs'],'chest',['a_animaux2','a_plus'],['a_devinettes','a_trier'],['a_suites','a_donner'],'boss'],
        cards:[['grenouille','Avant d’être une grenouille, c’était un têtard qui nageait dans l’eau.'],['arbre','En automne, les feuilles de beaucoup d’arbres tombent.'],['tortue','La tortue porte sa maison sur son dos.'],['crocodile','Le crocodile peut rester très longtemps sous l’eau.'],['cactus','Le cactus garde de l’eau à l’intérieur, pour les jours sans pluie.'],['pompier','Le pompier éteint le feu avec de l’eau.'],['docteur','Le docteur nous soigne quand on est malade.']] },
      { name:'Le lac des dauphins',       e:'💧', bg:['#d0ebff','#a5d8ff'], deco:['🐬','💧','🐟','⛵'], prize:{ col:'bleu',   e:'🐬', say:'Tu as retrouvé le bleu ! Le dauphin devient ton ami.' },
        nodes:[['a_vetements','a_chiffres'],['a_objets','a_assoc'],['a_en_nombres','a_tracer'],'chest',['a_vetements','a_debrouille'],['a_chiffres','a_assoc'],['a_objets','a_en_animaux'],'boss'],
        cards:[['dauphin','Le dauphin parle à ses amis en sifflant.'],['baleine','La baleine bleue est le plus gros animal du monde.'],['poisson','Le poisson respire sous l’eau.'],['eau','Il faut boire de l’eau tous les jours.'],['papillon','Avant d’être un papillon, c’était une chenille.'],['terre','Nous habitons tous sur la planète Terre.'],['arcenciel','L’arc-en-ciel apparaît quand il y a du soleil et de la pluie en même temps.']] },
      { name:'La montagne des papillons', e:'🦋', bg:['#e5dbff','#d0bfff'], deco:['🦋','⛰️','🍇','🌸'], prize:{ col:'violet', e:'🦋', say:'Tu as retrouvé le violet ! Le papillon devient ton ami.' },
        nodes:[['a_prenom','a_lettres'],['a_chiffres','a_memory'],['a_devinettes','a_suites'],'chest',['a_lettres','a_compter'],['a_prenom','a_en_couleurs'],['a_assoc','a_ombre'],'boss'],
        cards:[['raisin','Le raisin pousse sur la vigne.'],['aubergine','L’aubergine est un légume tout violet.'],['parapluie','Le parapluie nous garde au sec quand il pleut.'],['pieuvre','La pieuvre a huit bras.'],['licorne','La licorne n’existe que dans les histoires.'],['neige','La neige tombe quand il fait très froid.'],['violon','Le violon chante quand on le frotte avec un archet.']] },
      { name:'Le château des nuages',     e:'🏰', bg:['#ffdeeb','#fcc2d7'], deco:['🏰','☁️','🌸','⭐'], prize:{ col:'rose',   e:'☁️', say:'Tu as retrouvé le rose ! C’était la dernière couleur.' },
        nodes:[['a_lettres','a_chiffres'],['a_donner','a_plus'],['a_trier','a_intrus'],'chest',['a_en_nombres','a_tracer'],['a_devinettes','a_debrouille'],['a_prenom','a_suites'],'boss'],
        cards:[['cochon','Le cochon se roule dans la boue pour avoir frais.'],['fleur','Les abeilles aiment butiner les fleurs.'],['sucette','Après les bonbons, on se brosse les dents !'],['gateau','Pour un anniversaire, on souffle les bougies du gâteau.'],['couronne','Les rois et les reines portent une couronne.'],['livre','Dans les livres, il y a des histoires.'],['etoile','Le soleil est une étoile : c’est la plus proche de nous.']] },
    ],
  },
  bas: {
    title: 'Rex et les œufs perdus',
    intro: [
      { art:'@mascot', say:'Voici Rex, le petit dinosaure.' },
      { art:'🌋💥', say:'Cette nuit, le grand volcan a grondé très fort. Boum !' },
      { art:'🥚🥚🥚', say:'Les œufs des bébés dinosaures ont roulé partout sur l’île.' },
      { art:'@mascot', say:'Aide Rex à retrouver tous les bébés ! Tu es prêt ?' },
    ],
    final: [
      { art:'@babies', say:'Tous les bébés dinosaures sont sauvés !' },
      { art:'🌋😴', say:'Le grand volcan s’est rendormi.' },
      { art:'@mascot', say:'Bravo ! Tu es un vrai champion !' },
    ],
    zones: [
      { name:'La plage des tortues',  e:'🏖️', bg:['#fff4d6','#ffe8a8'], deco:['🌴','🐢','🦀','🐚'], prize:{ dino:'tri', nom:'le bébé tricératops', say:'Tu as sauvé le bébé tricératops ! Le tricératops a trois cornes sur la tête.' },
        nodes:[['b_denombrer','b_lettres'],['b_suites','b_nombres'],['b_initiale','b_memory'],['b_en_animaux','b_devinettes'],'chest',['b_tracer_chiffres','b_denombrer'],['b_chasse','b_nombres'],['b_initiale','b_suites'],'boss'],
        cards:[['tortue','La tortue peut vivre plus de cent ans.'],['crabe','Le crabe marche de côté.'],['dauphin','Le dauphin respire de l’air, comme nous.'],['pieuvre','La pieuvre a huit bras, et trois cœurs.'],['requin','Les dents du requin repoussent toute sa vie.'],['colomb','Il y a très longtemps, Christophe Colomb a traversé tout l’océan sur un bateau à voiles.'],['boussole','La boussole montre toujours le nord : elle aide les marins à ne pas se perdre.']] },
      { name:'La jungle',             e:'🌴', bg:['#d8f5d0','#b7e4a8'], deco:['🌴','🐵','🦜','🌺'], prize:{ dino:'dip', nom:'le bébé diplodocus', say:'Tu as sauvé le bébé diplodocus ! Le diplodocus a un très long cou, pour manger les feuilles des grands arbres.' },
        nodes:[['b_comparer','b_majmin'],['b_rimes','b_addition'],['b_intrus','b_formes'],['b_situations','b_en_couleurs'],'chest',['b_tracer_lettres','b_comparer'],['b_addition','b_chasse'],['b_rimes','b_memory'],'boss'],
        cards:[['singe','Certains singes s’accrochent aux branches avec leur queue.'],['tigre','Chaque tigre a des rayures différentes.'],['serpent','Le serpent sent les odeurs avec sa langue.'],['grenouille','La grenouille boit par la peau.'],['papillon','Le papillon goûte avec ses pattes.'],['vinci','Léonard de Vinci a peint la Joconde, et il a dessiné des machines pour voler.'],['terre','La Terre tourne autour du soleil : un tour complet dure une année.']] },
      { name:'La grande rivière',     e:'🏞️', bg:['#d3f0f7','#a9dff0'], deco:['🌊','🐊','🦆','🌾'], prize:{ dino:'ste', nom:'le bébé stégosaure', say:'Tu as sauvé le bébé stégosaure ! Le stégosaure a de grandes plaques sur le dos.' },
        nodes:[['b_suite_nb','b_syllabe'],['b_syl_compter','b_soustraction'],['b_chemin','b_monnaie'],['b_en_nombres','b_classer'],'chest',['b_syllabe','b_addition'],['b_suite_nb','b_initiale'],['b_soustraction','b_majmin'],'boss'],
        cards:[['crocodile','Le crocodile ne peut pas tirer la langue.'],['canard','Les plumes du canard ne se mouillent pas.'],['poisson','Le poisson respire sous l’eau, avec ses branchies.'],['escargot','L’escargot a des milliers de toutes petites dents.'],['abeille','L’abeille danse pour parler à ses amies.'],['pasteur','Louis Pasteur a inventé un vaccin, pour protéger les gens d’une grave maladie.'],['edison','Thomas Edison a inventé une ampoule qui éclaire très longtemps.']] },
      { name:'Le désert des cactus',  e:'🌵', bg:['#ffe9c7','#ffd59b'], deco:['🌵','🐫','☀️','🏜️'], prize:{ dino:'ank', nom:'le bébé ankylosaure', say:'Tu as sauvé le bébé ankylosaure ! L’ankylosaure a une queue en forme de massue.' },
        nodes:[['b_sons','b_complement'],['b_syl_image','b_ranger_nb'],['b_stand','b_ordre'],['b_longueur','b_en_aliments'],'chest',['b_sons','b_monnaie'],['b_syl_image','b_soustraction'],['b_complement','b_syllabe'],'boss'],
        cards:[['chameau','Le chameau peut rester très longtemps sans boire.'],['araignee','L’araignée a huit pattes.'],['fourmi','La fourmi porte des choses bien plus lourdes qu’elle.'],['aigle','L’aigle voit une souris de très, très loin.'],['renard','Le renard entend une souris cachée sous la neige.'],['petit_prince','Le Petit Prince est un livre écrit par un pilote d’avion, Antoine de Saint-Exupéry.'],['mozart','Mozart a écrit sa première musique quand il avait cinq ans, comme toi !']] },
      { name:'La forêt de sapins',    e:'🌲', bg:['#d5ecd9','#a8d5b0'], deco:['🌲','🐻','🍄','🦉'], prize:{ dino:'pte', nom:'le bébé ptérodactyle', say:'Tu as sauvé le bébé ptérodactyle ! Le ptérodactyle vole avec ses grandes ailes.' },
        nodes:[['b_construire','b_doubles'],['b_lire_mot','b_heure'],['b_matrice','b_ecrire'],['b_en_objets','b_stand'],'chest',['b_construire','b_complement'],['b_lire_mot','b_sons'],['b_doubles','b_chemin'],'boss'],
        cards:[['ours','L’ours dort presque tout l’hiver.'],['hibou','Le hibou peut tourner sa tête presque tout autour.'],['lapin','Le lapin tape du pied quand il a peur.'],['loup','Les loups vivent en famille. On dit : une meute.'],['herisson','Le hérisson se met en boule pour se protéger.'],['chateau','Au Moyen Âge, les chevaliers vivaient dans des châteaux forts.'],['jeanne','Jeanne d’Arc était une jeune fille très courageuse, il y a six cents ans.']] },
      { name:'La grande savane',      e:'🦒', bg:['#fbeec1','#f3d98b'], deco:['🦒','🦁','🌾','🐘'], prize:{ dino:'spi', nom:'le bébé spinosaure', say:'Tu as sauvé le bébé spinosaure ! Le spinosaure a une grande voile sur le dos, et il sait nager.' },
        nodes:[['b_mot_image','b_en_phrases'],['b_heure','b_lire_mot'],['b_stand','b_syl_compter'],['b_matrice','b_ranger_nb'],'chest',['b_mot_image','b_doubles'],['b_ecrire','b_monnaie'],['b_en_phrases','b_construire'],'boss'],
        cards:[['lion','Le lion dort presque toute la journée.'],['girafe','La girafe a une langue bleu foncé.'],['elephant','L’éléphant aspire l’eau avec sa trompe pour boire.'],['zebre','Le zèbre peut dormir debout.'],['koala','Le koala dort presque toute la journée, dans les arbres.'],['armstrong','Neil Armstrong a été le premier homme à marcher sur la lune.'],['fusee','Pour aller dans l’espace, il faut une fusée très puissante.']] },
      { name:'Le grand volcan',       e:'🌋', bg:['#ffd9cc','#ffb199'], deco:['🌋','🔥','⛰️','⭐'], prize:{ dino:'rex', nom:'le bébé tyrannosaure', say:'Tu as sauvé le bébé tyrannosaure ! Le tyrannosaure est le roi des dinosaures.' },
        nodes:[['b_lire_mot','b_addition'],['b_sons','b_soustraction'],['b_stand','b_heure'],['b_en_phrases','b_ordre'],'chest',['b_mot_image','b_complement'],['b_construire','b_suite_nb'],['b_ecrire','b_classer'],'boss'],
        cards:[['dinosaure','Les dinosaures vivaient sur la Terre il y a très, très longtemps.'],['volcan','Dans un volcan, la roche est si chaude qu’elle devient liquide.'],['baleine','La baleine bleue est le plus gros animal du monde.'],['panda','Le panda mange du bambou toute la journée.'],['pingouin','Il ne vole pas, mais il nage très vite.'],['tour_eiffel','La tour Eiffel a été construite à Paris il y a plus de cent ans.'],['curie','Marie Curie était une grande savante. Elle a gagné deux prix Nobel.']] },
    ],
  },
};
/* aplatissement du chemin : une liste de nœuds { id, z, i, kind, sk } */
const PATHS = {};
Object.keys(ADVENTURES).forEach(pid => {
  const out = [];
  ADVENTURES[pid].zones.forEach((z, zi) => {
    z.skills = uniq(z.nodes.filter(n => Array.isArray(n)).flat());
    z.nodes.forEach((n, i) => out.push({ id: zi + '-' + i, z: zi, i, kind: Array.isArray(n) ? 'm' : n, sk: Array.isArray(n) ? n : [] }));
    reg(z.prize.say);
    z.cards.forEach(c => { if (Array.isArray(c)) reg(c[1]); });
  });
  PATHS[pid] = out;
  ADVENTURES[pid].intro.forEach(s => reg(s.say)); ADVENTURES[pid].final.forEach(s => reg(s.say));
});

/* ---------- boutique ---------- */
const SHOP = {
  ami: [
    { id:'noeud',    e:'🎀', nom:'le nœud rose',          prix:25,  at:'head' },
    { id:'fleur',    e:'🌸', nom:'la fleur',              prix:30,  at:'head' },
    { id:'lunettes', e:'🕶️', nom:'les lunettes de star',  prix:40,  at:'eyes' },
    { id:'collier',  e:'📿', nom:'le collier',            prix:45,  at:'neck' },
    { id:'couronne', e:'👑', nom:'la couronne',           prix:80,  at:'head' },
    { id:'etoile',   e:'🌟', nom:'l’étoile magique',      prix:90,  at:'hand' },
    { id:'ballon',   e:'🎈', nom:'le ballon',             prix:35,  at:'hand' },
    { id:'papillon', e:'🦋', nom:'le papillon',           prix:60,  at:'head' },
    { id:'chapeau',  e:'👒', nom:'le chapeau de paille',  prix:50,  at:'head' },
    { id:'doudou',   e:'🧸', nom:'le doudou',             prix:55,  at:'hand' },
    { id:'arc',      e:'🌈', nom:'le petit arc-en-ciel',  prix:110, at:'back' },
    { id:'ailes',    e:'🧚', nom:'la petite fée',         prix:160, at:'back', star:true },
    { id:'magie',    e:'✨', nom:'la poussière d’étoiles',prix:220, at:'back', star:true },
  ],
  bas: [
    { id:'casquette',e:'🧢', nom:'la casquette',          prix:25,  at:'head' },
    { id:'lunettes', e:'🕶️', nom:'les lunettes de soleil',prix:40,  at:'eyes' },
    { id:'echarpe',  e:'🧣', nom:'l’écharpe',             prix:30,  at:'neck' },
    { id:'medaille', e:'🏅', nom:'la médaille',           prix:60,  at:'neck' },
    { id:'ballon',   e:'⚽', nom:'le ballon de foot',     prix:35,  at:'hand' },
    { id:'casque',   e:'⛑️', nom:'le casque de vélo',     prix:45,  at:'head' },
    { id:'chapeau',  e:'🎩', nom:'le chapeau de magicien',prix:70,  at:'head' },
    { id:'couronne', e:'👑', nom:'la couronne du roi',    prix:120, at:'head', star:true },
    { id:'os',       e:'🦴', nom:'l’os de dinosaure',     prix:55,  at:'hand' },
    { id:'guitare',  e:'🎸', nom:'la guitare',            prix:80,  at:'hand' },
    { id:'fusee',    e:'🚀', nom:'la fusée',              prix:200, at:'back', star:true },
    { id:'feu',      e:'🔥', nom:'le feu du dragon',      prix:260, at:'back', star:true },
  ],
};
Object.values(SHOP).flat().forEach(it => reg(it.nom));
const SHOP_SAY = {
  bought: reg('C’est à toi ! Tu l’as bien mérité.'),
  poor: reg('Il te manque encore des pièces. Continue l’aventure !'),
  star: reg('Ce trésor s’achète avec les pièces de ta tirelire.'),
  bankIn: reg('Tu mets des pièces de côté. Bien joué !'),
  bankGrow: reg('Ta tirelire a grandi pendant que tu dormais !'),
  bankIntro: reg('Voici ta tirelire. Les pièces que tu mets de côté font des petits : chaque jour, ta tirelire grandit.'),
};

/* ---------- trophées ---------- */
const TROPHIES = [
  { id:'m1',   e:'🥾', nom:'Premiers pas',        test: p => p.stats.missions >= 1 },
  { id:'m10',  e:'🎒', nom:'10 missions',         test: p => p.stats.missions >= 10 },
  { id:'m25',  e:'🧭', nom:'25 missions',         test: p => p.stats.missions >= 25 },
  { id:'m50',  e:'🏔️', nom:'50 missions',         test: p => p.stats.missions >= 50 },
  { id:'m100', e:'🚀', nom:'100 missions',        test: p => p.stats.missions >= 100 },
  { id:'s3',   e:'🔥', nom:'3 jours de suite',    test: p => p.gift.best >= 3 },
  { id:'s7',   e:'🌟', nom:'7 jours de suite',    test: p => p.gift.best >= 7 },
  { id:'s14',  e:'💫', nom:'14 jours de suite',   test: p => p.gift.best >= 14 },
  { id:'s30',  e:'☄️', nom:'30 jours de suite',   test: p => p.gift.best >= 30 },
  { id:'c10',  e:'🃏', nom:'10 cartes',           test: p => Object.keys(p.cards).length >= 10 },
  { id:'c25',  e:'📒', nom:'25 cartes',           test: p => Object.keys(p.cards).length >= 25 },
  { id:'call', e:'📚', nom:'Album complet',       test: p => Game.allCards(p).every(c => p.cards[c.id]) },
  { id:'k1',   e:'🌱', nom:'1 savoir maîtrisé',   test: p => Game.mastered(p) >= 1 },
  { id:'k5',   e:'🌿', nom:'5 savoirs maîtrisés', test: p => Game.mastered(p) >= 5 },
  { id:'k10',  e:'🌳', nom:'10 savoirs maîtrisés',test: p => Game.mastered(p) >= 10 },
  { id:'k20',  e:'🏆', nom:'20 savoirs maîtrisés',test: p => Game.mastered(p) >= 20 },
  { id:'e3',   e:'⭐', nom:'Mission parfaite',    test: p => Object.values(p.nodes).some(n => n.stars >= 3) },
  { id:'g1',   e:'💝', nom:'Grand cœur',          test: p => p.given >= 5 },
  { id:'b50',  e:'🐷', nom:'50 pièces de côté',   test: p => p.bank >= 50, band:'B' },
  { id:'fin',  e:'🌈', nom:'Aventure terminée',   test: p => p.loops >= 1 },
];
const EVO_STARS = [0, 9, 30, 70, 130];        // étoiles nécessaires pour chaque taille de la mascotte
const EVO_SAY = [null, reg('Regarde ! Ta mascotte a grandi !'), reg('Ta mascotte grandit encore ! Tu travailles bien.'), reg('Ta mascotte est devenue grande et forte !'), reg('Incroyable ! Ta mascotte est devenue légendaire !')];

/* phrases du jeu (toutes enregistrées) */
const GS = {
  hello: { ami: reg('Bonjour Amicie ! On part à l’aventure ?'), bas: reg('Bonjour Basile ! On part à l’aventure ?') },
  again: { ami: reg('Coucou Amicie ! Lila t’attendait.'), bas: reg('Salut Basile ! Rex t’attendait.') },
  who: reg('Qui veut jouer ?'),
  gift: reg('Voici ton cadeau du jour !'),
  streak: reg('Tu es venu plusieurs jours de suite. Bravo !'),
  chest: reg('Un coffre au trésor ! Touche-le pour l’ouvrir.'),
  card: reg('Une nouvelle carte pour ton album !'),
  cardDup: reg('Tu avais déjà cette carte. Voici des pièces à la place !'),
  boss: reg('Voici le grand défi ! Montre tout ce que tu sais.'),
  missionEnd: [reg('Mission réussie !'), reg('Tu as terminé la mission. Bravo pour tes efforts !'), reg('Quel beau travail ! Tu peux être fier de toi.'), reg('Tu n’as pas abandonné. Bravo !')],
  stars3: reg('Trois étoiles ! Tu as très bien réfléchi.'),
  breakTime: reg('Tu as beaucoup joué aujourd’hui. On fait une pause ? Reviens vite !'),
  trophy: reg('Tu as gagné un trophée !'),
  newGame: reg('Nouveau jeu !'),
  zoneNew: reg('Un nouveau pays à explorer !'),
  give: reg('Ton nouvel ami a faim. Veux-tu lui offrir un goûter, pour cinq pièces ?'),
  thanks: reg('Merci ! Tu as un grand cœur.'),
  finAdv: reg('Tu as terminé toute l’aventure ! Maintenant, chaque jour, de nouvelles missions t’attendent.'),
  album: reg('Voici ton album. Touche une carte pour l’écouter.'),
  shop: reg('Bienvenue à la boutique ! Que veux-tu acheter avec tes pièces ?'),
  free: reg('Choisis le jeu que tu veux !'),
  locked: reg('Ce jeu est encore fermé. Continue l’aventure pour l’ouvrir !'),
};
const FEEDBACK = {
  ok: [reg('Bravo !'), reg('Super !'), reg('Oui, c’est ça !'), reg('Bien joué !'), reg('Génial !'), reg('Tu as trouvé !'), reg('Parfait !'), reg('Tu as bien regardé !'), reg('Tu as bien réfléchi !'), reg('Excellent !')],
  ok2: [reg('Tu as réessayé, et tu as trouvé. Bravo !'), reg('Tu n’as pas abandonné, bien joué !'), reg('Voilà, tu as trouvé !')],
  ko: [reg('Essaie encore.'), reg('Presque ! Regarde bien.'), reg('Pas tout à fait. Essaie encore.'), reg('Ce n’est pas celui-là. Cherche encore.')],
  show: [reg('Regarde, c’est celui-ci.'), reg('Je te montre. C’est celui-ci.')],
  showTap: reg('Touche-le pour continuer.'),
  traceOk: reg('Quel beau tracé !'),
  traceKo: reg('Reste bien sur le chemin. On recommence !'),
  orderKo: reg('Ce n’est pas le bon ordre. On recommence !'),
  pathKo: reg('Aïe, ça ne passe pas par là ! Essaie un autre chemin.'),
  pathOk: reg('Rex a retrouvé son œuf !'),
  multiMore: reg('Il en reste encore. Cherche bien !'),
  listen: reg('Touche le haut-parleur pour réécouter.'),
};

const Game = EA.Game = {
  adv: p => ADVENTURES[p.id],
  path: p => PATHS[p.id],
  mastered: p => Object.values(p.skills).filter(k => k.m).length,
  stars: p => Object.values(p.nodes).reduce((a, n) => a + (n.stars || 0), 0),
  evo(p){ const s = this.stars(p); let st = 0; EVO_STARS.forEach((t, i) => { if (s >= t) st = i; }); return st; },
  evoNext(p){ const st = this.evo(p); return st >= EVO_STARS.length - 1 ? null : { need: EVO_STARS[st + 1], have: this.stars(p), from: EVO_STARS[st] }; },
  finished: p => p.pos >= PATHS[p.id].length,
  /* nœud courant ; après la fin de l'aventure : missions du jour sans fin */
  node(p, idx){
    const path = this.path(p);
    if (idx < path.length) return path[idx];
    return { id: 'x' + idx, z: this.adv(p).zones.length - 1, i: idx - path.length, kind: 'm', sk: [], bonus: true };
  },
  zoneOf(p, idx){ return this.adv(p).zones[this.node(p, idx).z]; },
  zoneDone(p, zi){ return this.path(p).filter(n => n.z === zi).every(n => p.nodes[n.id] && p.nodes[n.id].done); },
  zonesDone(p){ let c = 0; this.adv(p).zones.forEach((z, i) => { if (this.zoneDone(p, i)) c++; }); return c; },
  /* compétences déjà rencontrées sur le chemin (pour la salle de jeux) */
  unlocked(p){
    const ids = new Set();
    this.path(p).forEach((n, i) => { if (i <= p.pos) n.sk.forEach(id => ids.add(id)); });
    Object.keys(p.skills).forEach(id => { if (SKILLS[id] && SKILLS[id].band === p.band && p.skills[id].n > 0) ids.add(id); });
    return SKILL_LIST.filter(s => ids.has(s.id));
  },
  /* plan d'une mission pour un nœud */
  plan(p, node){
    const n = p.settings.actsPerMission;
    if (node.kind === 'boss'){ const z = this.adv(p).zones[node.z]; return Engine.plan(p, shuffle(z.skills).slice(0, n + 2), n + 2); }
    return Engine.plan(p, node.sk, n);
  },
  cardsOf(p, zi){ return this.adv(p).zones[zi].cards.map((c, i) => { const id = Array.isArray(c) ? c[0] : c; return { id: zi + ':' + id, w: CW(id), fact: Array.isArray(c) ? c[1] : null, z: zi }; }); },
  allCards(p){ return this.adv(p).zones.flatMap((z, i) => this.cardsOf(p, i)); },
  drawCard(p, zi){
    const zs = []; for (let i = 0; i <= zi; i++) zs.push(i);
    const missing = zs.flatMap(i => this.cardsOf(p, i)).filter(c => !p.cards[c.id]);
    if (!missing.length) return null;                 // toutes les cartes disponibles sont déjà dans l'album
    const fromZone = missing.filter(c => c.z === zi);
    const c = fromZone.length ? pick(fromZone) : pick(missing);
    p.cards[c.id] = 1;
    return { card: c, dup: false };
  },
  /* fin d'un nœud : calcule et applique les récompenses, renvoie la liste des « moments » à fêter */
  complete(p, node, res){
    const out = { coins: 0, stars: 0, events: [] }, today = dayKey();
    const evoBefore = this.evo(p), first = !res.free && !(p.nodes[node.id] && p.nodes[node.id].done);
    const rec = res.free ? { stars: 0, done: 0, plays: 0 } : (p.nodes[node.id] = p.nodes[node.id] || { stars: 0, done: 0, plays: 0 });
    rec.plays++;
    if (node.kind === 'chest'){ out.coins = 12 + rnd(7); out.stars = 0; }
    else {
      const rate = res.total ? res.ok / res.total : 1;
      out.stars = rate >= 0.84 ? 3 : rate >= 0.55 ? 2 : 1;
      out.coins = (node.kind === 'boss' ? 15 : 6) + out.stars + (res.free ? -3 : 0);
      p.stats.missions++;
      const d = p.stats.days[today] = p.stats.days[today] || { m:0, a:0, ok:0, ms:0 };
      d.m++; d.ms += res.ms || 0; p.stats.ms += res.ms || 0;
      if (p.today.day !== today) p.today = { day: today, missions: 0 };
      p.today.missions++;
    }
    if (!res.free){
      rec.stars = Math.max(rec.stars, out.stars); rec.done = 1;
      if (first && this.node(p, p.pos).id === node.id) p.pos++;
    }
    p.coins += Math.max(1, out.coins);
    const zi = node.z;
    if (!res.free || rnd(3) === 0){
      const dc = this.drawCard(p, zi);
      if (dc) out.events.push({ t:'card', card: dc.card, dup: false });
      else { p.coins += 2; out.coins += 2; }
    }
    if (node.kind === 'boss' && first){
      out.events.push({ t:'prize', zone: zi, prize: this.adv(p).zones[zi].prize });
      if (zi === this.adv(p).zones.length - 1){ out.events.push({ t:'final' }); p.loops = Math.max(1, p.loops); }
    }
    const evoAfter = this.evo(p);
    if (evoAfter > evoBefore) out.events.push({ t:'evo', stage: evoAfter });
    TROPHIES.forEach(t => { if ((!t.band || t.band === p.band) && !p.trophies.includes(t.id) && t.test(p)){ p.trophies.push(t.id); out.events.push({ t:'trophy', trophy: t }); } });
    touch(p);
    return out;
  },
  /* cadeau du jour + série de jours + intérêts de la tirelire */
  daily(p){
    const today = dayKey();
    if (p.gift.day === today) return null;
    const gap = p.gift.day ? dayDiff(p.gift.day, today) : 99;
    let streak = p.gift.streak || 0;
    if (gap === 1) streak++;
    else if (gap === 2 && p.gift.shield > 0){ streak++; p.gift.shield--; }   // un jour manqué est pardonné
    else streak = 1;
    if (streak % 7 === 0) p.gift.shield = Math.min(2, (p.gift.shield || 0) + 1);
    const coins = 4 + Math.min(streak, 6);
    let grow = 0;
    if (p.band === 'B' && p.bank > 0 && p.bankDay && p.bankDay !== today){ grow = Math.min(10, Math.max(1, Math.floor(p.bank / 10))); p.bank += grow; }
    p.bankDay = today;
    p.gift.day = today; p.gift.streak = streak; p.gift.best = Math.max(p.gift.best || 0, streak);
    p.coins += coins;
    touch(p);
    return { coins, streak, grow };
  },
  buy(p, item){
    if (p.owned.includes(item.id)) return 'owned';
    if (item.star && p.band === 'B'){ if (p.bank < item.prix) return 'star'; p.bank -= item.prix; }
    else { if (p.coins < item.prix) return 'poor'; p.coins -= item.prix; }
    p.owned.push(item.id); this.wear(p, item, true); touch(p);
    return 'ok';
  },
  /* un seul objet par emplacement (tête, yeux, cou, main, dos), comme dans les jeux vidéo :
     en mettre un nouveau enlève l'ancien du même emplacement */
  wear(p, item, on){
    const shop = SHOP[p.id];
    p.worn = p.worn.filter(id => { const it = shop.find(x => x.id === id); return it && it.at !== item.at && id !== item.id; });
    if (on) p.worn.push(item.id);
    touch(p);
  },
  /* objets portés, un par emplacement (le dernier mis l'emporte ; utile après une synchronisation) */
  wornItems(p){
    const shop = SHOP[p.id] || [], by = {};
    (p.worn || []).forEach(id => { const it = shop.find(x => x.id === id); if (it) by[it.at] = it; });
    return by;
  },
  deposit(p, n){ n = Math.min(n, p.coins); if (n <= 0) return 0; p.coins -= n; p.bank += n; if (!p.bankDay) p.bankDay = dayKey(); touch(p); return n; },
  give(p){ if (p.coins < 5) return false; p.coins -= 5; p.given += 5; touch(p); return true; },
};

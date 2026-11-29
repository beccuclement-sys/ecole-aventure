/* ═════════════════════════════════════════════════════════════
   VOCABULAIRE — source UNIQUE mot ↔ image.
   Toute image nommée dans un exercice vient de cette table : le mot dit
   par la voix et le dessin affiché ne peuvent donc pas diverger.
   Règles de choix des images : un dessin = un seul mot évident pour un
   enfant ; émojis anciens (présents sur tous les iPhone/iPad) ; pas de
   doublons visuels (ex. pas « coq » ET « poule »).
   Format : id | émoji | article + nom | genre | anglais | étiquettes
   ═════════════════════════════════════════════════════════════ */
const VOCAB_SRC = `
chat|🐱|le chat|m|cat|animal familier poil
chien|🐶|le chien|m|dog|animal familier poil
lapin|🐰|le lapin|m|rabbit|animal familier poil
souris|🐭|la souris|f|mouse|animal poil petit
vache|🐮|la vache|f|cow|animal ferme poil
cochon|🐷|le cochon|m|pig|animal ferme
cheval|🐴|le cheval|m|horse|animal ferme poil
mouton|🐑|le mouton|m|sheep|animal ferme poil
poule|🐔|la poule|f|chicken|animal ferme oiseau pond
poussin|🐥|le poussin|m|chick|animal ferme oiseau petit
canard|🦆|le canard|m|duck|animal ferme oiseau nage pond
lion|🦁|le lion|m|lion|animal sauvage poil
tigre|🐯|le tigre|m|tiger|animal sauvage poil
ours|🐻|l'ours|m|bear|animal sauvage poil
singe|🐵|le singe|m|monkey|animal sauvage poil
elephant|🐘|l'éléphant|m|elephant|animal sauvage gros
girafe|🦒|la girafe|f|giraffe|animal sauvage gros
zebre|🦓|le zèbre|m|zebra|animal sauvage
crocodile|🐊|le crocodile|m|crocodile|animal sauvage nage pond
serpent|🐍|le serpent|m|snake|animal sauvage pond
tortue|🐢|la tortue|f|turtle|animal nage pond
grenouille|🐸|la grenouille|f|frog|animal nage pond petit
renard|🦊|le renard|m|fox|animal sauvage poil
loup|🐺|le loup|m|wolf|animal sauvage poil
hibou|🦉|le hibou|m|owl|animal oiseau vole pond
pingouin|🐧|le pingouin|m|penguin|animal oiseau nage pond
oiseau|🐦|l'oiseau|m|bird|animal oiseau vole pond
aigle|🦅|l'aigle|m|eagle|animal oiseau vole pond
poisson|🐟|le poisson|m|fish|animal mer nage pond
dauphin|🐬|le dauphin|m|dolphin|animal mer nage
baleine|🐳|la baleine|f|whale|animal mer nage gros
requin|🦈|le requin|m|shark|animal mer nage
pieuvre|🐙|la pieuvre|f|octopus|animal mer nage
crabe|🦀|le crabe|m|crab|animal mer
escargot|🐌|l'escargot|m|snail|animal bete petit
papillon|🦋|le papillon|m|butterfly|animal bete vole petit
abeille|🐝|l'abeille|f|bee|animal bete vole petit
coccinelle|🐞|la coccinelle|f|ladybug|animal bete vole petit
fourmi|🐜|la fourmi|f|ant|animal bete petit
araignee|🕷️|l'araignée|f|spider|animal bete petit
chenille|🐛|la chenille|f|caterpillar|animal bete petit
koala|🐨|le koala|m|koala|animal sauvage poil
panda|🐼|le panda|m|panda|animal sauvage poil
licorne|🦄|la licorne|f|unicorn|magie
dinosaure|🦕|le dinosaure|m|dinosaur|magie gros
dragon|🐉|le dragon|m|dragon|magie
herisson|🦔|le hérisson|m|hedgehog|animal sauvage petit
chameau|🐫|le chameau|m|camel|animal sauvage
pomme|🍎|la pomme|f|apple|aliment fruit
poire|🍐|la poire|f|pear|aliment fruit
banane|🍌|la banane|f|banana|aliment fruit
fraise|🍓|la fraise|f|strawberry|aliment fruit
cerises|🍒|les cerises|fp|cherries|aliment fruit
raisin|🍇|le raisin|m|grapes|aliment fruit
orange|🍊|l'orange|f|orange|aliment fruit
citron|🍋|le citron|m|lemon|aliment fruit
pasteque|🍉|la pastèque|f|watermelon|aliment fruit
ananas|🍍|l'ananas|m|pineapple|aliment fruit
kiwi|🥝|le kiwi|m|kiwi|aliment fruit
carotte|🥕|la carotte|f|carrot|aliment legume
tomate|🍅|la tomate|f|tomato|aliment legume
mais|🌽|le maïs|m|corn|aliment legume
brocoli|🥦|le brocoli|m|broccoli|aliment legume
aubergine|🍆|l'aubergine|f|eggplant|aliment legume
champignon|🍄|le champignon|m|mushroom|aliment
pain|🍞|le pain|m|bread|aliment
fromage|🧀|le fromage|m|cheese|aliment
oeuf|🥚|l'œuf|m|egg|aliment
gateau|🎂|le gâteau|m|cake|aliment sucre
biscuit|🍪|le biscuit|m|cookie|aliment sucre
chocolat|🍫|le chocolat|m|chocolate|aliment sucre
bonbon|🍬|le bonbon|m|candy|aliment sucre
sucette|🍭|la sucette|f|lollipop|aliment sucre
glace|🍦|la glace|f|ice cream|aliment sucre
pizza|🍕|la pizza|f|pizza|aliment
frites|🍟|les frites|fp|fries|aliment
lait|🥛|le lait|m|milk|aliment boisson
miel|🍯|le miel|m|honey|aliment sucre
croissant|🥐|le croissant|m|croissant|aliment
eau|💧|l'eau|f|water|boisson nature
voiture|🚗|la voiture|f|car|vehicule roule
bus|🚌|le bus|m|bus|vehicule roule
train|🚂|le train|m|train|vehicule roule
avion|✈️|l'avion|m|plane|vehicule vole
fusee|🚀|la fusée|f|rocket|vehicule vole
velo|🚲|le vélo|m|bike|vehicule roule
bateau|⛵|le bateau|m|boat|vehicule nage
helicoptere|🚁|l'hélicoptère|m|helicopter|vehicule vole
tracteur|🚜|le tracteur|m|tractor|vehicule roule
camion|🚚|le camion|m|truck|vehicule roule
pompiers|🚒|le camion de pompiers|m|fire truck|vehicule roule
moto|🏍️|la moto|f|motorbike|vehicule roule
soleil|☀️|le soleil|m|sun|nature ciel
lune|🌙|la lune|f|moon|nature ciel
etoile|⭐|l'étoile|f|star|nature ciel
nuage|☁️|le nuage|m|cloud|nature ciel
pluie|🌧️|la pluie|f|rain|nature ciel
neige|❄️|la neige|f|snow|nature ciel
arcenciel|🌈|l'arc-en-ciel|m|rainbow|nature ciel
feu|🔥|le feu|m|fire|nature
arbre|🌳|l'arbre|m|tree|nature plante
sapin|🌲|le sapin|m|fir tree|nature plante
fleur|🌸|la fleur|f|flower|nature plante
montagne|⛰️|la montagne|f|mountain|nature
volcan|🌋|le volcan|m|volcano|nature
ile|🏝️|l'île|f|island|nature lieu
cactus|🌵|le cactus|m|cactus|nature plante
maison|🏠|la maison|f|house|lieu
chateau|🏰|le château|m|castle|lieu
tente|⛺|la tente|f|tent|lieu
ecole|🏫|l'école|f|school|lieu
usine|🏭|l'usine|f|factory|lieu
ballon|🎈|le ballon|m|balloon|objet jouet
cadeau|🎁|le cadeau|m|present|objet jouet
nounours|🧸|le nounours|m|teddy bear|objet jouet
robot|🤖|le robot|m|robot|objet jouet
guitare|🎸|la guitare|f|guitar|objet musique
tambour|🥁|le tambour|m|drum|objet musique
trompette|🎺|la trompette|f|trumpet|objet musique
piano|🎹|le piano|m|piano|objet musique
livre|📕|le livre|m|book|objet
crayon|✏️|le crayon|m|pencil|objet
ciseaux|✂️|les ciseaux|mp|scissors|objet
cle|🔑|la clé|f|key|objet
porte|🚪|la porte|f|door|objet
lit|🛏️|le lit|m|bed|objet
reveil|⏰|le réveil|m|alarm clock|objet
telephone|📱|le téléphone|m|phone|objet
ampoule|💡|l'ampoule|f|light bulb|objet
parapluie|☂️|le parapluie|m|umbrella|objet
lunettes|👓|les lunettes|fp|glasses|objet
chapeau|🎩|le chapeau|m|hat|vetement
couronne|👑|la couronne|f|crown|objet
chaussure|👟|la chaussure|f|shoe|vetement
chaussettes|🧦|les chaussettes|fp|socks|vetement
gants|🧤|les gants|mp|gloves|vetement
echarpe|🧣|l'écharpe|f|scarf|vetement
teeshirt|👕|le tee-shirt|m|T-shirt|vetement
pantalon|👖|le pantalon|m|trousers|vetement
robe|👗|la robe|f|dress|vetement
casquette|🧢|la casquette|f|cap|vetement
casque|⛑️|le casque|m|helmet|objet
manteau|🧥|le manteau|m|coat|vetement
botte|👢|la botte|f|boot|vetement
cuillere|🥄|la cuillère|f|spoon|objet
marteau|🔨|le marteau|m|hammer|objet
savon|🧼|le savon|m|soap|objet
panier|🧺|le panier|m|basket|objet
bougie|🕯️|la bougie|f|candle|objet
cloche|🔔|la cloche|f|bell|objet
ancre|⚓|l'ancre|f|anchor|objet
enveloppe|✉️|l'enveloppe|f|envelope|objet
quilles|🎳|les quilles|fp|bowling|objet jouet
oeil|👁️|l'œil|m|eye|corps
oreille|👂|l'oreille|f|ear|corps
nez|👃|le nez|m|nose|corps
bouche|👄|la bouche|f|mouth|corps
main|✋|la main|f|hand|corps
pied|🦶|le pied|m|foot|corps
dent|🦷|la dent|f|tooth|corps
bebe|👶|le bébé|m|baby|personne
roi|🤴|le roi|m|king|personne
fantome|👻|le fantôme|m|ghost|magie
os|🦴|l'os|m|bone|objet
`;
const VOCAB = {};
const VOCAB_LIST = VOCAB_SRC.trim().split('\n').map(line => {
  const [id, e, nom, g, en, tags] = line.split('|');
  const sp = nom.indexOf("'") >= 0 && nom.indexOf("'") < 3 ? nom.indexOf("'") + 1 : nom.indexOf(' ') + 1;
  const w = { id, e, nom, mot: nom.slice(sp), g, pl: g.length > 1, en, tags: tags.split(' ') };
  VOCAB[id] = w;
  return w;
});
const V = id => { const w = VOCAB[id]; if (!w) throw new Error('mot inconnu : ' + id); return w; };
/* CARTES de l'album qui ne sont pas des mots d'exercice (personnages d'histoire, culture générale).
   Table à part : ces images n'apparaissent JAMAIS dans un exercice. Même règle : l'image et le nom dit vont ensemble.
   Format : id | émoji | nom dit */
const CARD_SRC = `
tour_eiffel|🗼|la tour Eiffel
chevalier|🛡️|le chevalier
pompier|🚒|le pompier
docteur|🩺|le docteur
terre|🌍|la Terre
violon|🎻|le violon
colomb|⛵|Christophe Colomb
vinci|🎨|Léonard de Vinci
pasteur|💉|Louis Pasteur
edison|💡|Thomas Edison
boussole|🧭|la boussole
petit_prince|✈️|Le Petit Prince
jeanne|🚩|Jeanne d’Arc
armstrong|👨‍🚀|Neil Armstrong
mozart|🎼|Mozart
curie|🔬|Marie Curie
`;
const CARD_VOCAB = {};
CARD_SRC.trim().split('\n').forEach(line => { const [id, e, nom] = line.split('|'); CARD_VOCAB[id] = { id, e, nom, mot: nom, tags: ['carte'] }; });
const CW = id => VOCAB[id] || CARD_VOCAB[id] || V(id);
const byTag = (...tags) => VOCAB_LIST.filter(w => tags.every(t => t[0] === '!' ? !w.tags.includes(t.slice(1)) : w.tags.includes(t)));
const hasTag = (w, t) => w.tags.includes(t);
/* phrases construites sur un mot (toujours les mêmes → enregistrées une fois) */
const ouEst = w => (w.pl ? 'Où sont ' : 'Où est ') + w.nom + ' ?';
const cEst = w => cap(w.nom) + ' !';

/* ---------- couleurs ---------- */
const COLORS = [
  { id:'rouge',  nom:'rouge',  hex:'#e53935', en:'red' },
  { id:'bleu',   nom:'bleu',   hex:'#1e88e5', en:'blue' },
  { id:'jaune',  nom:'jaune',  hex:'#fdd835', en:'yellow' },
  { id:'vert',   nom:'vert',   hex:'#43a047', en:'green' },
  { id:'orange', nom:'orange', hex:'#fb8c00', en:'orange' },
  { id:'rose',   nom:'rose',   hex:'#f06292', en:'pink' },
  { id:'violet', nom:'violet', hex:'#8e24aa', en:'purple' },
  { id:'marron', nom:'marron', hex:'#795548', en:'brown' },
  { id:'noir',   nom:'noir',   hex:'#212121', en:'black' },
  { id:'blanc',  nom:'blanc',  hex:'#ffffff', en:'white' },
];
const COLOR = {}; COLORS.forEach(c => COLOR[c.id] = c);

/* ---------- formes (dessinées, jamais d'émoji : rendu identique partout) ---------- */
const SHAPES = [
  { id:'rond',      nom:'le rond',      g:'m', sides:0 },
  { id:'carre',     nom:'le carré',     g:'m', sides:4 },
  { id:'triangle',  nom:'le triangle',  g:'m', sides:3 },
  { id:'etoile',    nom:"l'étoile",     g:'f', sides:-1 },
  { id:'coeur',     nom:'le cœur',      g:'m', sides:-1 },
  { id:'rectangle', nom:'le rectangle', g:'m', sides:4 },
  { id:'losange',   nom:'le losange',   g:'m', sides:4 },
];
const SHAPE = {}; SHAPES.forEach(s => SHAPE[s.id] = s);
function shapeSvg(id, hex, size){
  const st = `fill="${hex}" stroke="rgba(0,0,0,.28)" stroke-width="3" stroke-linejoin="round"`;
  const body = {
    rond: `<circle cx="50" cy="50" r="42" ${st}/>`,
    carre: `<rect x="10" y="10" width="80" height="80" rx="6" ${st}/>`,
    triangle: `<polygon points="50,8 92,88 8,88" ${st}/>`,
    etoile: `<polygon points="50,6 61,36 94,38 68,58 77,90 50,72 23,90 32,58 6,38 39,36" ${st}/>`,
    coeur: `<path d="M50 88 C18 62 6 44 6 30 C6 16 17 8 28 8 C38 8 46 14 50 22 C54 14 62 8 72 8 C83 8 94 16 94 30 C94 44 82 62 50 88Z" ${st}/>`,
    rectangle: `<rect x="4" y="24" width="92" height="52" rx="6" ${st}/>`,
    losange: `<polygon points="50,4 88,50 50,96 12,50" ${st}/>`,
  }[id];
  return `<svg class="shape" viewBox="0 0 100 100" style="width:${size || '1em'};height:${size || '1em'}">${body}</svg>`;
}

/* ---------- nombres ---------- */
const NB = ['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf','vingt',
  'vingt et un','vingt-deux','vingt-trois','vingt-quatre','vingt-cinq','vingt-six','vingt-sept','vingt-huit','vingt-neuf','trente'];
const NB_EN = ['zero','one','two','three','four','five','six','seven','eight','nine','ten'];

/* ---------- lettres (mot repère : celui des cartes de la maison quand il est connu) ---------- */
const LETTERS = {
  A:'avion', B:'banane', C:'cochon', D:'dent', E:'elephant', F:'fusee', G:'gateau', H:'hibou', I:'ile',
  J:'jupe', K:'koala', L:'lune', M:'moto', N:'nuage', O:'orange', P:'pomme', Q:'quilles', R:'robot',
  S:'soleil', T:'tortue', U:'usine', V:'velo', W:'wagon', X:'xylophone', Y:'yoyo', Z:'zebre',
};
/* quelques mots repères n'ont pas d'image fiable : on ne les montre pas, on les dit seulement */
const LETTER_WORD = { J:'jupe', W:'wagon', X:'xylophone', Y:'yoyo' };
const letterWord = L => LETTER_WORD[L] || VOCAB[LETTERS[L]].mot;
const letterImg = L => VOCAB[LETTERS[L]] ? VOCAB[LETTERS[L]].e : '';
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/* ---------- sons complexes (ceux des cartes de Basile), mots illustrés ---------- */
const SONS = [
  { g:'ch',  snd:'che',  rep:'chapeau',   non:/ch/,                 mots:['chat','chien','cheval','chenille','chameau','chateau','chocolat','chaussure','vache','cochon'] },
  { g:'ou',  snd:'ou',   rep:'ours',      non:/ou|oo/,              mots:['mouton','poule','souris','loup','hibou','tambour','fourmi','bougie','couronne','nounours'] },
  { g:'on',  snd:'on',   rep:'bonbon',    non:/on|om/,              mots:['mouton','cochon','poisson','citron','ballon','pantalon','papillon','dragon','savon','camion'] },
  { g:'an',  snd:'an',   rep:'ancre',     non:/an|en|am|em/,        mots:['elephant','orange','pantalon','gants','manteau','croissant'] },
  { g:'oi',  snd:'oua',  rep:'oiseau',    non:/oi|oy/,              mots:['poisson','etoile','poire','voiture','roi'] },
  { g:'in',  snd:'ain',  rep:'sapin',     non:/in|ain|ein|im|un/,   mots:['lapin','poussin','dauphin','requin','raisin'] },
  { g:'ai',  snd:'è',    rep:'aigle',     non:/ai|ei|è|ê|e[a-zçœ]/, mots:['lait','maison','fraise','raisin'] },
  { g:'eau', snd:'o',    rep:'eau',       non:/eau|au|o|ô/,         mots:['bateau','gateau','chateau','chapeau','cadeau','oiseau','chameau','marteau','manteau'] },
  { g:'gn',  snd:'gne',  rep:'montagne',  non:/gn/,                 mots:['araignee','champignon'] },
  { g:'qu',  snd:'ke',   rep:'quilles',   non:/qu|k|c[aoulr]|q/,    mots:['requin','pasteque','casquette'] },
  { g:'ill', snd:'ille', rep:'chenille',  non:/ill|y|ï|eil|ail/,    mots:['papillon','grenouille','abeille','cuillere'] },
];

/* ---------- lecture : mots réguliers découpés en syllabes ---------- */
const LIRE = [
  // niveau 1 : consonne + voyelle simples
  ['moto',['mo','to'],1], ['velo',['vé','lo'],1], ['lune',['lu','ne'],1], ['bebe',['bé','bé'],1], ['robe',['ro','be'],1],
  ['pizza',['piz','za'],3], ['robot',['ro','bot'],2], ['lit',['lit'],2], ['kiwi',['ki','wi'],1], ['koala',['ko','a','la'],2],
  ['panda',['pan','da'],2], ['tomate',['to','ma','te'],1], ['banane',['ba','na','ne'],1], ['pomme',['pom','me'],2],
  ['carotte',['ca','rot','te'],2], ['fusee',['fu','sée'],2], ['ecole',['é','co','le'],1], ['usine',['u','si','ne'],1],
  ['tortue',['tor','tue'],2], ['girafe',['gi','ra','fe'],2], ['salade',['sa','la','de'],1], ['domino',['do','mi','no'],1],
  ['lama',['la','ma'],1], ['papa',['pa','pa'],1], ['mamie',['ma','mie'],1], ['papi',['pa','pi'],1],
  // niveau 2-3 : sons complexes
  ['mouton',['mou','ton'],2], ['poule',['pou','le'],2], ['lapin',['la','pin'],2], ['cochon',['co','chon'],2],
  ['chapeau',['cha','peau'],3], ['bateau',['ba','teau'],3], ['gateau',['gâ','teau'],3], ['cadeau',['ca','deau'],3],
  ['maison',['mai','son'],3], ['poisson',['pois','son'],3], ['voiture',['voi','tu','re'],3], ['souris',['sou','ris'],2],
  ['citron',['ci','tron'],3], ['ballon',['bal','lon'],2], ['dragon',['dra','gon'],3], ['camion',['ca','mion'],3],
  ['sapin',['sa','pin'],2], ['bonbon',['bon','bon'],2], ['hibou',['hi','bou'],2], ['loup',['loup'],2], ['chat',['chat'],2],
  ['cheval',['che','val'],2], ['vache',['va','che'],2], ['savon',['sa','von'],2], ['tambour',['tam','bour'],3],
  ['pantalon',['pan','ta','lon'],3], ['chocolat',['cho','co','lat'],2], ['papillon',['pa','pil','lon'],3],
  ['elephant',['é','lé','phant'],3], ['orange',['o','ran','ge'],3], ['etoile',['é','toi','le'],3], ['poire',['poi','re'],3],
];
/* mots de LIRE sans image dans VOCAB : on les ajoute ici (texte seul, pas d'exercice imagé) */
const LIRE_SANS_IMAGE = ['salade','domino','lama','papa','mamie','papi'];
const LIRE_IMG = LIRE.filter(x => VOCAB[x[0]]);

/* syllabes simples pour écouter / assembler */
const SYL_C1 = ['m','l','r','s','p','t'], SYL_C2 = ['n','d','b','f','v','ch'], SYL_V1 = ['a','i','o','u','é'], SYL_V2 = ['ou','on','an','oi'];
const sylList = lvl => {
  const cs = lvl === 1 ? SYL_C1 : SYL_C1.concat(SYL_C2);
  const vs = lvl <= 2 ? SYL_V1 : SYL_V1.concat(SYL_V2);
  const out = []; cs.forEach(c => vs.forEach(v => { if (!SYL_EXCLUES.includes(c + v)) out.push(c + v); }));
  return out;
};
/* syllabes que la voix enregistrée ne rend pas assez nettement : jamais proposées */
const SYL_EXCLUES = ['nan'];
/* sons trop proches pour être opposés dans un même exercice d'écoute */
const SYL_PROCHES = [['p','b'], ['t','d'], ['f','v'], ['m','n'], ['s','ch'], ['on','an'], ['o','ou'], ['u','ou']];

/* ---------- rimes ---------- */
const RIMES = [
  ['chat', ['chocolat','panda','koala','pizza'], 'a'],
  ['lapin', ['sapin','poussin','dauphin','requin','pain','train','main','raisin'], 'in'],
  ['mouton', ['cochon','ballon','bonbon','citron','poisson','camion','dragon','savon','pantalon','papillon'], 'on'],
  ['bateau', ['gateau','chapeau','cadeau','chateau','oiseau','marteau','velo','moto'], 'o'],
  ['souris', ['fourmi','kiwi','lit'], 'i'],
  ['hibou', ['loup'], 'ou'],
];

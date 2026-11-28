/* ═════════════════════════════════════════════════════════════
   DESSINS (chaînes HTML/SVG, sans DOM) + cadre commun des exercices
   ═════════════════════════════════════════════════════════════ */

/* ---------- briques visuelles ---------- */
const em = (e, cls) => `<span class="em ${cls || ''}">${e}</span>`;
const emW = (w, cls) => em(w.e, cls);
/* groupe de n objets identiques, rangés pour être comptés d'un coup d'œil */
function group(e, n, cls){
  const cols = n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : n <= 10 ? 5 : 5;
  let h = '';
  for (let i = 0; i < n; i++) h += `<span class="em">${e}</span>`;
  return `<div class="grp ${cls || ''}" style="--c:${cols}" data-n="${n}">${h}</div>`;
}
const blob = (hex, shape) => shapeSvg(shape || 'rond', hex);
const num = (n, cls) => `<span class="num ${cls || ''}">${n}</span>`;
const ltr = (t, cls) => `<span class="ltr ${cls || ''}">${esc(t)}</span>`;
const word = (t, cls) => `<span class="wrd ${cls || ''}">${esc(t)}</span>`;

/* dé (constellation) */
function dice(n){
  const P = { 1:[[50,50]], 2:[[28,28],[72,72]], 3:[[26,26],[50,50],[74,74]], 4:[[28,28],[72,28],[28,72],[72,72]],
    5:[[28,28],[72,28],[50,50],[28,72],[72,72]], 6:[[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]] }[n] || [];
  return `<svg class="dice" viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fff" stroke="#5a5470" stroke-width="4"/>${
    P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="9.5" fill="#3a3355"/>`).join('')}</svg>`;
}
/* boîte de dix (une ou deux), jetons remplis de gauche à droite */
function tenframe(n, hex){
  const one = k => { let c = ''; for (let i = 0; i < 10; i++) c += `<i class="${i < k ? 'on' : ''}"></i>`; return `<div class="tenf" style="--tf:${hex || '#f2789f'}">${c}</div>`; };
  return n <= 10 ? one(n) : `<div class="tenf2">${one(10)}${one(n - 10)}</div>`;
}
/* pièces et billets en euros */
function coin(v){
  if (v === 1) return `<svg class="coin" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#d9a400" stroke="#a37800" stroke-width="3"/><circle cx="50" cy="50" r="31" fill="#d7dbe0" stroke="#9aa2ab" stroke-width="2"/><text x="50" y="63" font-size="36" font-weight="800" text-anchor="middle" fill="#4a4f57" font-family="Arial,Helvetica,sans-serif">1€</text></svg>`;
  if (v === 2) return `<svg class="coin c2" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#d7dbe0" stroke="#9aa2ab" stroke-width="3"/><circle cx="50" cy="50" r="31" fill="#e0ad10" stroke="#a37800" stroke-width="2"/><text x="50" y="63" font-size="36" font-weight="800" text-anchor="middle" fill="#5c4300" font-family="Arial,Helvetica,sans-serif">2€</text></svg>`;
  const c = v === 5 ? ['#b9c4b0', '#6f8a5d'] : ['#f0b3a8', '#c0574a'];
  return `<svg class="bill" viewBox="0 0 160 90"><rect x="3" y="3" width="154" height="84" rx="9" fill="${c[0]}" stroke="${c[1]}" stroke-width="4"/><circle cx="38" cy="45" r="22" fill="none" stroke="${c[1]}" stroke-width="3"/><text x="104" y="60" font-size="44" font-weight="800" text-anchor="middle" fill="${c[1]}" font-family="Arial,Helvetica,sans-serif">${v}€</text></svg>`;
}
const MONEY_NAME = { 1:'la pièce de un euro', 2:'la pièce de deux euros', 5:'le billet de cinq euros', 10:'le billet de dix euros' };
/* gobelets du stand : bissap (rouge) ou citronnade à la menthe (jaune + feuille), petit ou grand */
function cup(drink, big){
  const liq = drink === 'bissap' ? '#b3123f' : '#f6e36b', dk = drink === 'bissap' ? '#7c0a2a' : '#c9b22e';
  const h = big ? 84 : 52, y0 = 96 - h, w = big ? 36 : 26;
  const deco = drink === 'bissap'
    ? `<circle cx="${50 - w / 3}" cy="${y0 + h * 0.5}" r="5" fill="#fff" opacity=".35"/><circle cx="${50 + w / 4}" cy="${y0 + h * 0.7}" r="4" fill="#fff" opacity=".3"/>`
    : `<path d="M${50 + w * .2} ${y0 + 3} q14 -18 26 -9 q-9 14 -26 9z" fill="#3fa34d" stroke="#2c7a37" stroke-width="2"/><circle cx="${50 - w / 3}" cy="${y0 + h * 0.55}" r="7" fill="#fff8b8" stroke="${dk}" stroke-width="1.5"/>`;
  return `<svg class="cup ${big ? 'big' : 'small'}" viewBox="0 0 100 100"><path d="M${50 - w} ${y0} L${50 - w * .72} 95 Q50 99 ${50 + w * .72} 95 L${50 + w} ${y0}Z" fill="#ffffff" stroke="#8c8aa0" stroke-width="3.5" stroke-linejoin="round"/><path d="M${50 - w * .93} ${y0 + h * .16} L${50 - w * .72} 93 Q50 96.5 ${50 + w * .72} 93 L${50 + w * .93} ${y0 + h * .16}Z" fill="${liq}"/>${deco}<line x1="${50 + w * .45}" y1="${Math.max(2, y0 - 12)}" x2="${50 + w * .1}" y2="${y0 + h * .7}" stroke="#ef5350" stroke-width="5" stroke-linecap="round"/></svg>`;
}
const DRINKS = {
  bissap: { nom:'le bissap', petit:'un petit bissap', grand:'un grand bissap' },
  citron: { nom:'la citronnade', petit:'une petite citronnade', grand:'une grande citronnade' },
};
/* horloge à aiguilles */
function clock(h, m){
  const ah = ((h % 12) + m / 60) * 30 - 90, am = m * 6 - 90, r = a => a * Math.PI / 180;
  let ticks = '';
  for (let i = 1; i <= 12; i++){
    const a = r(i * 30 - 90);
    ticks += `<text x="${50 + 36 * Math.cos(a)}" y="${50 + 36 * Math.sin(a) + 4.5}" font-size="12" font-weight="700" text-anchor="middle" fill="#3a3355" font-family="Arial,Helvetica,sans-serif">${i}</text>`;
  }
  return `<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#5a5470" stroke-width="4"/>${ticks}<line x1="50" y1="50" x2="${50 + 20 * Math.cos(r(ah))}" y2="${50 + 20 * Math.sin(r(ah))}" stroke="#e53935" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="${50 + 31 * Math.cos(r(am))}" y2="${50 + 31 * Math.sin(r(am))}" stroke="#1e88e5" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#3a3355"/></svg>`;
}
/* ballon de baudruche coloré */
const balloon = hex => `<svg class="balloon" viewBox="0 0 100 120"><path d="M50 96 q-6 10 2 22" fill="none" stroke="#8c8aa0" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="50" cy="48" rx="38" ry="46" fill="${hex}" stroke="rgba(0,0,0,.25)" stroke-width="3"/><path d="M44 92 l6 -6 6 6 -6 6z" fill="${hex}" stroke="rgba(0,0,0,.25)" stroke-width="2"/><ellipse cx="36" cy="30" rx="9" ry="14" fill="#fff" opacity=".4" transform="rotate(-20 36 30)"/></svg>`;
/* silhouette (ombre) d'un dessin */
const shadow = e => `<span class="em shadow">${e}</span>`;

/* ---------- cadre commun des exercices ---------- */
const SKILLS = {}, SKILL_LIST = [];
function SK(id, def){
  if (SKILLS[id]) throw new Error('compétence en double : ' + id);
  def.id = id; def.band = id[0] === 'a' ? 'A' : 'B';
  SKILLS[id] = def; SKILL_LIST.push(def);
}
/* parole : liste de phrases ; une chaîne = français, { en:'…' } = anglais */
const EN = t => ({ en: t });
const says = (...xs) => xs.flat(3).filter(x => x !== null && x !== undefined && x !== '' && x !== false);
/* options d'un choix : items → [{h, ok, say}] (ordre mélangé, toujours UNE bonne réponse) */
function options(good, bads, render, sayOf){
  const all = [good].concat(bads);
  return shuffle(all).map(x => ({ h: render(x), ok: x === good, say: sayOf ? says(sayOf(x)) : [] }));
}
/* tire n distracteurs distincts de `good` dans `pool` (avec garde-fou d'égalité visuelle) */
function distract(pool, good, n, key){
  key = key || (x => x);
  const seen = new Set([key(good)]), out = [];
  for (const x of shuffle(pool)){
    const k = key(x);
    if (seen.has(k)) continue;
    seen.add(k); out.push(x);
    if (out.length === n) break;
  }
  return out;
}
const nChoices = (L, a, b, c) => L === 1 ? a : L === 2 ? b : c;
const sig = (...p) => p.join('|');
/* phrases communes (enregistrées) */
const PH = {
  ecoute: 'Écoute bien.',
  combien: 'Combien y en a-t-il ?',
  compte: 'Compte avec ton doigt.',
  meme: 'Trouve le même.',
  regarde: 'Regarde bien.',
};

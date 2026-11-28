/* ═════════════════════════════════════════════════════════════
   DESSINS DU JEU : Lila la licorne, Rex le dinosaure, les bébés dinosaures,
   l'arc-en-ciel. Tout est dessiné en vectoriel (identique sur tous les écrans).
   ═════════════════════════════════════════════════════════════ */
function eyes(mood, cx1, cx2, cy, r){
  if (mood === 'cheer') return `<path d="M${cx1 - r} ${cy + 2} q${r} -${r * 1.6} ${r * 2} 0" class="ln"/><path d="M${cx2 - r} ${cy + 2} q${r} -${r * 1.6} ${r * 2} 0" class="ln"/>`;
  if (mood === 'sleep') return `<path d="M${cx1 - r} ${cy} q${r} ${r * 1.2} ${r * 2} 0" class="ln"/><path d="M${cx2 - r} ${cy} q${r} ${r * 1.2} ${r * 2} 0" class="ln"/>`;
  const dy = mood === 'think' ? -2 : 0, dx = mood === 'think' ? 2 : 0;
  const e = cx => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 1.25}" fill="#2b2140"/><circle cx="${cx - r * .3 + dx}" cy="${cy - r * .45 + dy}" r="${r * .38}" fill="#fff"/><circle cx="${cx + r * .35 + dx}" cy="${cy + r * .4 + dy}" r="${r * .18}" fill="#fff"/>`;
  return `<g class="blink">${e(cx1)}${e(cx2)}</g>`;
}
function mouth(mood, cx, cy){
  if (mood === 'cheer') return `<path d="M${cx - 9} ${cy - 2} q9 14 18 0z" fill="#b5385a" stroke="#2b2140" stroke-width="2" stroke-linejoin="round"/>`;
  if (mood === 'think') return `<circle cx="${cx + 2}" cy="${cy + 2}" r="3.2" fill="#b5385a"/>`;
  if (mood === 'oops')  return `<path d="M${cx - 7} ${cy + 3} q7 -4 14 0" class="ln"/>`;
  if (mood === 'sleep') return `<path d="M${cx - 5} ${cy + 1} q5 4 10 0" class="ln"/>`;
  return `<path d="M${cx - 9} ${cy - 1} q9 9 18 0" class="ln"/>`;
}
/* accessoires de la boutique dessinés DANS la mascotte : ils suivent sa taille, ses sauts et sa respiration.
   Un emplacement par sorte d'objet ; position réglée pour chaque animal, et au cas par cas pour certains objets.
   x, y : centre dans le dessin (200 × 200) ; s : taille ; r : inclinaison en degrés. */
const ACC_FIT = {
  licorne: {
    head:  { x:100, y:40,  s:34 },
    eyes:  { x:101, y:93,  s:50 },
    neck:  { x:100, y:139, s:30 },
    hand:  { x:42,  y:150, s:40, r:-12 },
    back:  { x:152, y:112, s:56, r:10 },
    noeud:    { x:66,  y:42, s:32, r:-22 },
    fleur:    { x:136, y:46, s:30, r:16 },
    papillon: { x:138, y:36, s:32, r:14 },
    chapeau:  { x:130, y:36, s:46, r:16 },
    couronne: { x:100, y:42, s:36 },
    magie:    { x:150, y:56, s:40 },
  },
  dino: {
    head:  { x:100, y:28,  s:46 },
    eyes:  { x:100, y:73,  s:54 },
    neck:  { x:100, y:136, s:30 },
    hand:  { x:38,  y:152, s:40, r:-12 },
    back:  { x:154, y:116, s:60, r:10 },
    chapeau:  { x:100, y:22, s:48 },
    couronne: { x:100, y:26, s:42 },
    casque:   { x:100, y:30, s:50 },
    medaille: { x:100, y:138, s:30 },
    fusee:    { x:156, y:108, s:58, r:-28 },
  },
};
const ACC_FONT = 'Apple Color Emoji,Noto Color Emoji,Segoe UI Emoji,sans-serif';
function accSvg(p, layer){
  if (!p || !p.worn || !p.worn.length || typeof Game === 'undefined') return '';
  const fit = ACC_FIT[p.theme === 'licorne' ? 'licorne' : 'dino'], by = Game.wornItems(p);
  return Object.values(by).filter(it => (it.at === 'back') === (layer === 'back')).map(it => {
    const f = Object.assign({ r:0 }, fit[it.at] || fit.head, fit[it.id] || {});
    return `<text class="acc acc-${it.at}" data-acc="${it.id}" x="${f.x}" y="${f.y}" font-size="${f.s}" text-anchor="middle" dominant-baseline="central" font-family="${ACC_FONT}"${f.r ? ` transform="rotate(${f.r} ${f.x} ${f.y})"` : ''}>${it.e}</text>`;
  }).join('');
}
function unicornSvg(stage, mood, p){
  const st = stage || 0;
  const wings = st >= 3 ? `<g class="wing"><path d="M52 120 C20 96 8 118 22 134 C10 138 22 156 44 148 Z" fill="#fff" stroke="#d9c9f5" stroke-width="3" stroke-linejoin="round"/><path d="M148 120 C180 96 192 118 178 134 C190 138 178 156 156 148 Z" fill="#fff" stroke="#d9c9f5" stroke-width="3" stroke-linejoin="round"/></g>` : '';
  const glow = st >= 4 ? `<circle cx="100" cy="100" r="96" fill="url(#ugl)"/>` : '';
  const stars = st >= 2 ? `<g class="twinkle"><path d="M30 44 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#ffd43b"/><path d="M170 60 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="#ffd43b"/>${st >= 4 ? '<path d="M158 22 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="#ff8fb3"/><path d="M40 92 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#8ec5ff"/>' : ''}</g>` : '';
  const hat = p && typeof Game !== 'undefined' && Game.wornItems(p).head;
  const crown = st >= 4 && !hat ? `<path d="M78 34 l6 -12 8 10 8 -14 8 14 8 -10 6 12z" fill="#ffd43b" stroke="#e0a800" stroke-width="2" stroke-linejoin="round" transform="translate(0 6)"/>` : '';
  return `<svg class="mascot-svg" viewBox="0 0 200 200"><defs><radialGradient id="ugl"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient><linearGradient id="uhorn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#f6a609"/></linearGradient></defs>
${glow}${stars}${wings}${accSvg(p, 'back')}
<path d="M146 150 C176 140 186 160 172 172 C186 176 172 196 150 184 C160 174 152 164 146 162Z" fill="#b197fc" stroke="#8f6fe8" stroke-width="3" stroke-linejoin="round"/>
<path d="M150 156 C166 152 172 162 164 168" fill="none" stroke="#ff8fb3" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="100" cy="150" rx="50" ry="40" fill="#fff" stroke="#d9c9f5" stroke-width="3"/>
<rect x="68" y="168" width="22" height="26" rx="10" fill="#fff" stroke="#d9c9f5" stroke-width="3"/><rect x="110" y="168" width="22" height="26" rx="10" fill="#fff" stroke="#d9c9f5" stroke-width="3"/>
<path d="M68 186 h22 v2 a10 8 0 0 1 -22 0z" fill="#ff8fb3"/><path d="M110 186 h22 v2 a10 8 0 0 1 -22 0z" fill="#ff8fb3"/>
<path d="M62 50 L56 22 L80 40Z" fill="#fff" stroke="#d9c9f5" stroke-width="3" stroke-linejoin="round"/><path d="M64 44 L61 30 L73 40Z" fill="#ffc9de"/>
<path d="M138 50 L144 22 L120 40Z" fill="#fff" stroke="#d9c9f5" stroke-width="3" stroke-linejoin="round"/><path d="M136 44 L139 30 L127 40Z" fill="#ffc9de"/>
<path d="M100 44 L91 6 L109 6Z" fill="url(#uhorn)" stroke="#e0a800" stroke-width="2.5" stroke-linejoin="round" transform="rotate(-4 100 30)"/>
<path d="M93 16 l13 4 M92 26 l15 5 M93 36 l13 4" stroke="#e0a800" stroke-width="2" stroke-linecap="round" transform="rotate(-4 100 30)"/>
<circle cx="100" cy="88" r="50" fill="#fff" stroke="#d9c9f5" stroke-width="3"/>
${crown}
<path d="M76 46 C52 44 40 64 46 84 C36 92 40 112 54 116 C48 100 58 90 62 78 C66 64 74 54 88 48Z" fill="#ff8fb3" stroke="#e8628f" stroke-width="3" stroke-linejoin="round"/>
<path d="M84 42 C100 30 122 36 124 50 C112 46 100 48 92 54Z" fill="#b197fc" stroke="#8f6fe8" stroke-width="3" stroke-linejoin="round"/>
<path d="M56 70 C50 80 50 92 56 100" fill="none" stroke="${st >= 4 ? '#8ec5ff' : '#ffc9de'}" stroke-width="5" stroke-linecap="round"/>
${eyes(mood, 82, 120, 92, 8.5)}
<ellipse cx="68" cy="108" rx="9" ry="6" fill="#ffc9de" opacity=".85"/><ellipse cx="134" cy="108" rx="9" ry="6" fill="#ffc9de" opacity=".85"/>
${mouth(mood, 101, 112)}
${mood === 'sleep' ? '<text x="150" y="48" font-size="26" font-weight="800" fill="#8f6fe8" class="zzz">z</text><text x="166" y="30" font-size="18" font-weight="800" fill="#8f6fe8" class="zzz">z</text>' : ''}${accSvg(p, 'front')}
</svg>`;
}
function dinoSvg(stage, mood, p){
  const st = stage || 0;
  const body = st >= 4 ? '#3fb37f' : '#5ec26a', dark = '#3f9a52', belly = '#d8f5c0';
  const glow = st >= 4 ? `<circle cx="100" cy="104" r="96" fill="url(#dgl)"/>` : '';
  const shell = st === 0 ? `<path d="M40 166 l14 -12 12 12 14 -12 12 12 14 -12 12 12 14 -12 14 12 v8 a60 26 0 0 1 -120 0z" fill="#fffdf2" stroke="#d8cfae" stroke-width="3" stroke-linejoin="round"/>` : '';
  const spikes = n => { let h = ''; const xs = [100, 82, 118, 66, 134]; for (let i = 0; i < n; i++){ const x = xs[i], y = 30 + Math.abs(x - 100) * 0.42; h += `<path d="M${x - 9} ${y + 10} L${x} ${y - 10} L${x + 9} ${y + 10}Z" fill="#ff922b" stroke="#e8590c" stroke-width="2.5" stroke-linejoin="round"/>`; } return h; };
  const hat = p && typeof Game !== 'undefined' && Game.wornItems(p).head;
  const crown = st >= 4 && !hat ? `<path d="M78 28 l6 -12 8 10 8 -14 8 14 8 -10 6 12z" fill="#ffd43b" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/>` : '';
  const stripes = st >= 3 ? `<path d="M64 132 q6 6 0 14 M136 132 q-6 6 0 14" stroke="${dark}" stroke-width="5" stroke-linecap="round" fill="none"/>` : '';
  return `<svg class="mascot-svg" viewBox="0 0 200 200"><defs><radialGradient id="dgl"><stop offset="0" stop-color="#ffe8a3" stop-opacity=".9"/><stop offset="1" stop-color="#ffe8a3" stop-opacity="0"/></radialGradient></defs>
${glow}${accSvg(p, 'back')}
<path d="M142 156 C172 150 190 132 186 118 C196 142 180 178 138 180Z" fill="${body}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="100" cy="148" rx="48" ry="42" fill="${body}" stroke="${dark}" stroke-width="3"/>
<ellipse cx="100" cy="154" rx="29" ry="30" fill="${belly}"/>
${stripes}
<ellipse cx="78" cy="188" rx="17" ry="9" fill="${body}" stroke="${dark}" stroke-width="3"/><ellipse cx="122" cy="188" rx="17" ry="9" fill="${body}" stroke="${dark}" stroke-width="3"/>
<path d="M56 134 q-16 4 -14 18" fill="none" stroke="${dark}" stroke-width="12" stroke-linecap="round"/><path d="M56 134 q-16 4 -14 18" fill="none" stroke="${body}" stroke-width="7" stroke-linecap="round"/>
<path d="M144 134 q16 4 14 18" fill="none" stroke="${dark}" stroke-width="12" stroke-linecap="round"/><path d="M144 134 q16 4 14 18" fill="none" stroke="${body}" stroke-width="7" stroke-linecap="round"/>
${spikes(st <= 1 ? 3 : 5)}
<path d="M48 82 C48 48 72 32 100 32 C128 32 152 48 152 82 C152 112 130 124 100 124 C70 124 48 112 48 82Z" fill="${body}" stroke="${dark}" stroke-width="3"/>
${crown}
<ellipse cx="100" cy="100" rx="34" ry="19" fill="${belly}" opacity=".75"/>
<circle cx="90" cy="92" r="2.4" fill="${dark}"/><circle cx="110" cy="92" r="2.4" fill="${dark}"/>
${eyes(mood, 80, 120, 72, 9)}
<ellipse cx="62" cy="92" rx="8" ry="5.5" fill="#ffb3a1" opacity=".8"/><ellipse cx="138" cy="92" rx="8" ry="5.5" fill="#ffb3a1" opacity=".8"/>
${mouth(mood, 100, 104)}
${mood !== 'sleep' && mood !== 'think' ? '<path d="M89 106 l3 6 3 -5z" fill="#fff"/><path d="M105 107 l3 5 3 -6z" fill="#fff"/>' : ''}
${shell}
${mood === 'sleep' ? '<text x="152" y="44" font-size="26" font-weight="800" fill="#3f9a52" class="zzz">z</text><text x="168" y="26" font-size="18" font-weight="800" fill="#3f9a52" class="zzz">z</text>' : ''}${accSvg(p, 'front')}
</svg>`;
}
/* mascotte complète : dessin + accessoires */
function mascotHtml(p, mood, cls){
  const stage = Game.evo(p);
  const svg = p.theme === 'licorne' ? unicornSvg(stage, mood || 'happy', p) : dinoSvg(stage, mood || 'happy', p);
  return `<div class="mascot ${cls || ''} st${stage} ${mood || 'happy'}" data-theme="${p.theme}">${svg}</div>`;
}
const mascotFace = theme => theme === 'licorne' ? '🦄' : '🦖';

/* les sept bébés dinosaures à sauver (vue de profil, un signe distinctif chacun) */
const BABY = {
  tri: { c:'#f4a259', d:'#c9772c', n:'tricératops' }, dip: { c:'#7fc8a9', d:'#4c9c7b', n:'diplodocus' }, ste: { c:'#8ecae6', d:'#4f9cc0', n:'stégosaure' },
  ank: { c:'#c9b79c', d:'#94826a', n:'ankylosaure' }, pte: { c:'#c3aed6', d:'#8e72ab', n:'ptérodactyle' }, spi: { c:'#f28482', d:'#c2504e', n:'spinosaure' }, rex: { c:'#90be6d', d:'#5f8f3e', n:'tyrannosaure' },
};
function babyDino(kind, grey){
  const b = BABY[kind], c = grey ? '#d5d2de' : b.c, d = grey ? '#b3afc0' : b.d, st = `stroke="${d}" stroke-width="3" stroke-linejoin="round"`;
  const eye = grey ? '' : `<circle cx="34" cy="50" r="5.5" fill="#2b2140"/><circle cx="32.5" cy="48" r="2" fill="#fff"/><path d="M24 62 q6 5 12 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/>`;
  const legs = `<rect x="56" y="84" width="13" height="22" rx="6" fill="${c}" ${st}/><rect x="88" y="84" width="13" height="22" rx="6" fill="${c}" ${st}/>`;
  const tail = `<path d="M108 72 C128 70 138 62 144 50 C142 70 132 88 106 90Z" fill="${c}" ${st}/>`;
  let extra = '', head = `<ellipse cx="40" cy="54" rx="24" ry="20" fill="${c}" ${st}/>`, bodyS = `<ellipse cx="80" cy="74" rx="36" ry="24" fill="${c}" ${st}/>`, t = tail, l = legs;
  if (kind === 'tri') extra = `<path d="M52 30 C70 28 76 46 66 60 L50 52Z" fill="${d}" ${st}/><path d="M20 44 L10 28 L28 40Z" fill="#fff8e7" ${st}/><path d="M40 36 L42 16 L50 36Z" fill="#fff8e7" ${st}/><path d="M26 38 L24 22 L34 36Z" fill="#fff8e7" ${st}/>`;
  if (kind === 'dip'){ head = `<path d="M62 62 C50 50 46 34 44 22" fill="none" stroke="${d}" stroke-width="19" stroke-linecap="round"/><path d="M62 62 C50 50 46 34 44 22" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/><ellipse cx="38" cy="20" rx="17" ry="13" fill="${c}" ${st}/>`; }
  if (kind === 'ste') extra = `<path d="M56 54 l8 -18 8 16z M74 50 l9 -22 9 22z M94 52 l8 -18 8 20z" fill="#ffb703" stroke="#d08c00" stroke-width="3" stroke-linejoin="round"/>`;
  if (kind === 'ank'){ extra = `<circle cx="66" cy="62" r="5" fill="${d}"/><circle cx="82" cy="58" r="5" fill="${d}"/><circle cx="98" cy="62" r="5" fill="${d}"/><circle cx="74" cy="72" r="4" fill="${d}"/><circle cx="92" cy="72" r="4" fill="${d}"/>`; t = `<path d="M108 76 C122 76 130 70 136 64" fill="none" stroke="${d}" stroke-width="12" stroke-linecap="round"/><path d="M108 76 C122 76 130 70 136 64" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="140" cy="60" r="10" fill="${d}" ${st}/>`; }
  if (kind === 'pte'){ extra = `<path d="M70 62 C80 26 116 16 142 22 C128 32 124 48 112 56 C104 60 92 66 84 70Z" fill="${d}" ${st}/><path d="M22 54 L2 60 L22 64Z" fill="#ffb703" ${st}/><path d="M52 40 L72 26 L58 48Z" fill="${d}" ${st}/>`; l = `<rect x="70" y="88" width="9" height="16" rx="4" fill="${c}" ${st}/><rect x="86" y="88" width="9" height="16" rx="4" fill="${c}" ${st}/>`; bodyS = `<ellipse cx="80" cy="74" rx="26" ry="19" fill="${c}" ${st}/>`; }
  if (kind === 'spi') extra = `<path d="M52 58 C56 20 104 20 108 58Z" fill="#ffb4a2" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M66 56 v-22 M80 56 v-28 M94 56 v-22" stroke="${d}" stroke-width="3" stroke-linecap="round"/>`;
  if (kind === 'rex'){ head = `<path d="M18 50 C18 30 36 24 52 28 C66 32 70 46 64 62 C56 72 26 72 18 62Z" fill="${c}" ${st}/>` + (grey ? '' : `<path d="M22 62 l4 6 4 -6 4 6 4 -6 4 6 4 -6" fill="#fff" stroke="${d}" stroke-width="1.5"/>`); extra = `<path d="M64 76 q-10 2 -12 10" fill="none" stroke="${d}" stroke-width="7" stroke-linecap="round"/>`; }
  return `<svg class="baby" viewBox="0 0 150 112">${t}${kind === 'pte' || kind === 'spi' || kind === 'ste' ? extra : ''}${bodyS}${l}${head}${kind === 'pte' || kind === 'spi' || kind === 'ste' ? '' : extra}${eye}</svg>`;
}
/* l'arc-en-ciel : n couleurs retrouvées sur 7 */
const RAINBOW = ['rouge', 'orange', 'jaune', 'vert', 'bleu', 'violet', 'rose'];
function rainbowSvg(n){
  let h = '';
  RAINBOW.forEach((c, i) => {
    const r = 92 - i * 10.5;
    h += `<path d="M${100 - r} 100 A${r} ${r} 0 0 1 ${100 + r} 100" fill="none" stroke="${i < n ? COLOR[c].hex : '#dcd8e6'}" stroke-width="10.5" ${i < n ? '' : 'stroke-dasharray="3 5"'}/>`;
  });
  return `<svg class="rainbow" viewBox="0 0 200 108">${h}<ellipse cx="22" cy="100" rx="22" ry="10" fill="#fff"/><ellipse cx="40" cy="96" rx="16" ry="9" fill="#fff"/><ellipse cx="178" cy="100" rx="22" ry="10" fill="#fff"/><ellipse cx="160" cy="96" rx="16" ry="9" fill="#fff"/></svg>`;
}
function artHtml(p, art){
  if (art === '@mascot') return mascotHtml(p, 'cheer', 'big');
  if (art.startsWith('@rainbow')) return `<div class="art-wide">${rainbowSvg(Number(art.slice(8)))}</div>`;
  if (art === '@babies') return `<div class="art-babies">${Object.keys(BABY).map(k => babyDino(k)).join('')}</div>`;
  return `<div class="art-emoji">${art}</div>`;
}

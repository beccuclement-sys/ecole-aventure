/* ═════════════════════════════════════════════════════════════
   INTERFACE : outils communs, accueil (choix de l'enfant), carte de l'aventure
   ═════════════════════════════════════════════════════════════ */
const $ = id => document.getElementById(id);
function el(html){ const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function tap(node, fn){ if (node) node.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(e); }); return node; }
let currentScreen = '';
function show(id){ currentScreen = id; document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
function setTheme(t){ document.body.dataset.theme = t || ''; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'dino' ? '#ecf8ee' : t === 'licorne' ? '#fdf1f9' : '#f4f1fb'; }
function toast(msg, ms){ const t = el(`<div class="toast">${esc(msg)}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), ms || 2600); }
const fastMs = ms => EA.debug.fast ? Math.min(ms, 4) : ms;   // les tests automatiques n'attendent pas
const wait = ms => new Promise(r => setTimeout(r, fastMs(ms)));

/* jetons d'arcade : 🕹️ + la jauge (un point par exercice réussi) + le nombre de jetons en poche */
function tokHtml(p){
  const a = Arc.st(p), n = Arc.every(p); let dots = '';
  for (let i = 0; i < n; i++) dots += `<i class="${i < a.prog || a.tok >= ARC_MAX_TOK ? 'on' : ''}"></i>`;
  return `<span class="em">🕹️</span><span class="dots">${dots}</span>${a.tok ? `<b class="badge">${a.tok}</b>` : ''}`;
}

/* petites fêtes visuelles */
function confetti(n, set){
  const items = set || ['🎉','⭐','✨','🎈','💛','💜','💚'];
  for (let i = 0; i < (n || 26); i++){
    const c = el(`<span class="confetti em">${pick(items)}</span>`);
    c.style.left = rnd(100) + 'vw'; c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; c.style.animationDelay = (Math.random() * 0.5) + 's';
    document.body.appendChild(c); setTimeout(() => c.remove(), 3800);
  }
}
function flyFrom(node, what, n){
  if (!node) return;
  const r = node.getBoundingClientRect();
  for (let i = 0; i < (n || 5); i++){
    const f = el(`<span class="fly em">${what}</span>`);
    f.style.left = (r.left + r.width / 2 - 15 + (Math.random() * 60 - 30)) + 'px'; f.style.top = (r.top + r.height / 2 - 15) + 'px'; f.style.animationDelay = (i * 0.07) + 's';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1500);
  }
}

/* superposition (feuille centrale) */
const Overlay = {
  open(html, cls){ const o = $('overlay'); o.innerHTML = `<div class="sheet ${cls || ''}">${html}</div>`; o.classList.add('on'); return o.firstElementChild; },
  close(){ const o = $('overlay'); o.classList.remove('on'); o.innerHTML = ''; },
  isOpen: () => $('overlay').classList.contains('on'),
};

/* ---------- accueil ---------- */
function renderHome(){
  S.active = null; save(); setTheme(''); Sound.stop();
  const h = $('scr-home');
  h.innerHTML = `<div class="home-title">École Aventure</div><div class="home-sub">Qui veut jouer ?</div>
    <div class="who">${S.profiles.map(p => `<button class="who-card" data-theme="${p.theme}" data-id="${p.id}">
      ${mascotHtml(p, 'happy')}<div class="who-name">${esc(p.name)}</div>
      <div class="who-stats"><span class="chip">⭐ ${Game.stars(p)}</span><span class="chip">🪙 ${p.coins}</span>${p.gift.streak > 1 ? `<span class="chip">🔥 ${p.gift.streak}</span>` : ''}</div></button>`).join('')}</div>
    <div class="home-ver">v${APP_VERSION}</div>
    <div class="home-foot"><button class="round" id="btn-sound" aria-label="Son">${S.sound.voice ? '🔊' : '🔇'}</button><button class="chip" id="btn-parent">👨‍👩‍👧 Parents</button></div>`;
  h.querySelectorAll('.who-card').forEach(b => tap(b, () => { Sound.fx('tap'); enterProfile(b.dataset.id); }));
  tap($('btn-parent'), () => Parent.open());
  tap(h.querySelector('.home-title'), () => Sound.say(GS.who));
  tap(h.querySelector('.home-sub'), () => Sound.say(GS.who));
  tap($('btn-sound'), () => { S.sound.voice = !S.sound.voice; S.sound.fx = S.sound.voice; save(); renderHome(); if (S.sound.voice) Sound.say(GS.who); });
  show('scr-home');
}
async function enterProfile(id){
  const p = profileById(id);
  S.active = id; save(); setTheme(p.theme);
  renderMap(p);
  const first = !p.intro;
  if (first){ await Story.play(p, Game.adv(p).intro); p.intro = true; touch(p); }
  const gift = Game.daily(p);
  if (gift){ await Rewards.gift(p, gift, first); renderMap(p); }
  else Sound.say(GS.again[p.id]);
  if (typeof Sync !== 'undefined') Sync.run('profil');
}

/* ---------- carte ---------- */
const NODE_STEP = 88;
function nodeXY(gi, i){ return { x: 50 + 31 * Math.sin(gi * 1.08 + 0.6), y: 54 + i * NODE_STEP }; }
function nodeIcon(p, n, done){
  if (n.kind === 'chest') return done ? '📭' : '🎁';
  if (n.kind === 'boss'){ const z = Game.adv(p).zones[n.z]; return p.theme === 'dino' ? (done ? babyDino(z.prize.dino) : '🥚') : (done ? z.prize.e : '🌈'); }
  if (n.bonus) return '🎯';
  return SKILLS[n.sk[0]] ? SKILLS[n.sk[0]].icon : '⭐';
}
function questHtml(p){
  const done = Game.zonesDone(p);
  if (p.theme === 'licorne') return rainbowSvg(done);
  return `<div class="babies">${Game.adv(p).zones.map((z, i) => babyDino(z.prize.dino, !Game.zoneDone(p, i))).join('')}</div>`;
}
function renderMap(p){
  p = p || activeProfile(); if (!p) return renderHome();
  setTheme(p.theme);
  const adv = Game.adv(p), path = Game.path(p), ev = Game.evoNext(p);
  const curZ = Game.node(p, p.pos).z, finished = Game.finished(p);
  let zonesHtml = '', gi = 0;
  adv.zones.forEach((z, zi) => {
    const ns = path.filter(n => n.z === zi), H = 54 + ns.length * NODE_STEP;
    let pts = '', nodes = '';
    ns.forEach((n, i) => {
      const idx = gi + i, { x, y } = nodeXY(idx, i), rec = p.nodes[n.id], done = !!(rec && rec.done), cur = idx === p.pos, lock = idx > p.pos;
      pts += `${x},${y} `;
      const stars = done && n.kind !== 'chest' ? `<span class="stars">${'⭐'.repeat(rec.stars)}</span>` : '';
      nodes += `<button class="node ${n.kind === 'boss' ? 'boss' : ''} ${done ? 'done' : ''} ${cur ? 'cur' : ''} ${lock ? 'lock' : ''}" style="left:${x}%;top:${y}px" data-i="${idx}">
        ${cur ? mascotHtml(p, 'cheer', 'here') : ''}<span class="em">${nodeIcon(p, n, done)}</span>${stars}</button>`;
    });
    const deco = z.deco.map((d, k) => `<span class="deco" style="left:${[6, 80, 14, 74][k % 4]}%;top:${40 + k * (H / 4.4)}px">${d}</span>`).join('');
    zonesHtml += `<div class="zone ${zi > curZ && !finished ? 'locked' : ''}" style="--z1:${z.bg[0]};--z2:${z.bg[1]}" data-z="${zi}">
      <div class="zone-title"><span class="em">${z.e}</span>${esc(z.name)}${Game.zoneDone(p, zi) ? ' ✅' : ''}</div>${deco}
      <div class="nodes" style="height:${H}px"><svg class="trail" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polyline points="${pts}" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${nodes}</div></div>`;
    gi += ns.length;
  });
  if (finished){ // après l'aventure : les missions du jour, sans fin
    const { x, y } = nodeXY(p.pos, 0);
    zonesHtml += `<div class="zone" style="--z1:#fff9db;--z2:#ffec99"><div class="zone-title"><span class="em">🎯</span>Les missions des champions</div>
      <div class="nodes" style="height:${54 + NODE_STEP}px"><button class="node cur" style="left:${x}%;top:${y}px" data-i="${p.pos}">${mascotHtml(p, 'cheer', 'here')}<span class="em">🎯</span></button></div></div>`;
  }
  const m = $('scr-map');
  m.innerHTML = `<div class="topbar"><button class="round" id="m-home" aria-label="Accueil">🏠</button>
      <span class="chip" id="m-coins">🪙 ${p.coins}</span><span class="chip">⭐ ${Game.stars(p)}</span>${p.gift.streak > 1 ? `<span class="chip">🔥 ${p.gift.streak}</span>` : ''}
      <span class="sp"></span><button class="round" id="m-games" aria-label="Jeux">🎮</button><button class="round" id="m-treasure" aria-label="Trésors">🎒</button></div>
    <div class="map-head">${mascotHtml(p, 'happy')}<div class="quest"><div class="quest-title">${esc(adv.title)}</div>${questHtml(p)}
      ${ev ? `<div class="gauge"><i style="width:${Math.round(100 * (ev.have - ev.from) / (ev.need - ev.from))}%"></i></div><div class="gauge-lab"><span>${esc(p.mascot)} grandit</span><span>⭐ ${ev.have} / ${ev.need}</span></div>` : `<div class="gauge-lab"><span>${esc(p.mascot)} est légendaire ✨</span></div>`}</div></div>
    <div class="map-scroll" id="map-scroll">${zonesHtml}<div style="height:110px"></div></div>
    <div class="map-foot"><button class="btn play" id="m-play">▶ Jouer</button>${Arc.enabled(p) ? `<button class="arcbtn ${Arc.canPlay(p) ? 'has' : ''}" id="m-arc" aria-label="Jeu d’arcade">${tokHtml(p)}</button>` : ''}</div>`;
  tap($('m-home'), () => { Sound.fx('tap'); renderHome(); });
  tap($('m-games'), () => { Sound.fx('tap'); Games.open(p); });
  tap($('m-treasure'), () => { Sound.fx('tap'); Treasure.open(p, 'album'); });
  tap($('m-play'), () => startNode(p, p.pos));
  tap($('m-arc'), () => Arcade.enter(p));
  m.querySelectorAll('.node').forEach(b => tap(b, () => {
    const i = Number(b.dataset.i);
    if (i > p.pos){ Sound.fx('ko'); b.style.animation = 'shake .4s'; setTimeout(() => b.style.animation = '', 450); Sound.say(GS.locked); return; }
    startNode(p, i);
  }));
  tap(m.querySelector('.map-head .mascot'), () => { Sound.fx('pop'); Sound.say(GS.again[p.id]); });
  show('scr-map');
  const cur = m.querySelector('.node.cur'), sc = $('map-scroll');
  if (cur && sc){ const zone = cur.closest('.zone'); sc.style.scrollBehavior = 'auto'; sc.scrollTop = Math.max(0, zone.offsetTop + cur.offsetTop - sc.clientHeight * 0.45); }
}
function startNode(p, idx){
  const node = Game.node(p, idx);
  Sound.fx('tap');
  if (node.kind === 'chest') return Rewards.chest(p, node);
  Play.start(p, node, { replay: idx < p.pos });
}

/* ---------- histoire (scènes racontées) ---------- */
const Story = {
  async play(p, panels){
    for (let i = 0; i < panels.length; i++){
      const s = panels[i];
      const sh = Overlay.open(`${artHtml(p, s.art)}<div class="story-txt">${esc(s.say)}</div><button class="btn" id="st-next">${i === panels.length - 1 ? '▶ C’est parti !' : '▶'}</button>`, 'story');
      await new Promise(res => { let done = false; const go = () => { if (!done){ done = true; res(); } };
        tap(sh.querySelector('#st-next'), () => { Sound.fx('tap'); Sound.stop(); go(); });
        Sound.say(s.say).then(ok => { if (ok && S.sound.voice && Sound.has(s.say)) setTimeout(go, 900); }); });
    }
    Overlay.close();
  },
};

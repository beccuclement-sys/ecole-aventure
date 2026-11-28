/* ═════════════════════════════════════════════════════════════
   LES JEUX D'ARCADE (écran). Un jeton = une partie ; les quatre jeux passent à tour de rôle.
   Jamais de punition : une erreur fait juste « oups ». La difficulté s'ajuste
   pendant la partie et d'une partie à l'autre.
   Chaque jeu (ARC_UI) fournit : start(g, field) · tick(g, dt, field) ·
   auto(g) (un geste raisonnable, pour les tests automatiques).
   ═════════════════════════════════════════════════════════════ */
/* un toucher = une seule action : le doigt déclenche « pointerdown » puis « click » ; le « click » n'est gardé
   que s'il n'a pas été précédé d'un toucher (clavier, lecteur d'écran). Sans cela, chaque toucher comptait deux fois. */
function arcPress(b, fn){
  let last = 0;
  b.addEventListener('pointerdown', e => { last = Date.now(); fn(e); });
  b.addEventListener('click', e => { if (Date.now() - last < 800){ e.preventDefault(); return; } fn(e); });
}
const arcTone = i => { if (!S.sound.fx) return; Sound.unlock(); Sound.tone([392, 494, 587, 784][i % 4], 0, 0.3, 'triangle', 0.16); };

const Arcade = EA.Arcade = {
  p: null, g: null, done: null,
  /* le bouton 🕹️ de la carte */
  enter(p){
    const why = Arc.blocked(p);
    if (why === 'off') return false;
    if (why){ Sound.fx('ko'); Sound.say([why === 'day' ? ARC_SAY.day : ARC_SAY.none]); const b = $('m-arc'); if (b){ b.style.animation = 'shake .4s'; setTimeout(() => b.style.animation = '', 450); } return false; }
    Sound.fx('tap'); return this.launch(p);
  },
  /* dépense le jeton et lance le jeu dont c'est le tour (l'enfant ne choisit pas) */
  launch(p, onDone){
    const game = Arc.take(p);
    if (!game){ if (onDone) onDone(false); return false; }
    Sound.stop(); this.start(p, game, onDone ? () => onDone(true) : null); return true;
  },
  /* après une mission : « tu as gagné une partie, on joue ? » — se termine quand l'enfant a fini de jouer ou a dit plus tard */
  offer(p){
    return new Promise(res => {
      const game = Arc.next(p);
      const sh = Overlay.open(`${mascotHtml(p, 'cheer')}<h2>Tu as gagné une partie !</h2><div class="arc-tokens"><span class="em">${ARC_GAMES[game].icon[p.band]}</span></div>
        <div class="gain"><button class="btn" id="a-go">🕹️ Jouer</button><button class="btn sec" id="a-later">👋 Plus tard</button></div>`);
      Sound.fx('star'); Sound.say([ARC_SAY.offer]);
      tap(sh.querySelector('#a-later'), () => { Sound.fx('tap'); Sound.stop(); Overlay.close(); res(false); });
      tap(sh.querySelector('#a-go'), () => { Sound.fx('tap'); Sound.stop(); Overlay.close(); this.launch(p, played => res(played)); });
    });
  },
  start(p, game, onDone){
    const a = Arc.st(p), T = Arc.tuning(p, game), scr = $('scr-arcade'), U = ARC_UI[game];
    this.p = p; this.done = onDone || null; setTheme(p.theme); Sound.stop();
    scr.className = 'screen arc g-' + game + ' ' + (p.band === 'A' ? 'rise' : 'fall');
    scr.innerHTML = `<div class="play-top"><button class="round" id="a-quit" aria-label="Arrêter">✕</button><div class="arc-time"><i id="a-time"></i></div><span class="chip" id="a-score">🎯 0</span><span class="chip" id="a-best">🏆 ${a.g[game].best}</span></div>
      <div class="arc-banner" id="a-banner"><span class="lab">${U.label}</span><div class="arc-model" id="a-model"></div><button class="spk" id="a-spk" aria-label="Réécouter">🔊</button></div>
      <div class="arc-field" id="a-field"><div class="arc-deco">${(p.band === 'A' ? ['☁️','☁️','✨','☁️'] : ['⭐','✨','⭐','🌙']).map((d, i) => `<span class="em" style="left:${[8, 62, 40, 80][i]}%;top:${[12, 30, 58, 76][i]}%">${d}</span>`).join('')}</div></div>`;
    show('scr-arcade');
    const g = this.g = { game, U, T, p, t: 0, score: 0, errors: 0, shown: 0, combo: 0, speed: 1, paused: true, over: false, last: 0, first: !a.g[game].seen, k: EA.debug.fast ? 14 : 1 };
    tap($('a-quit'), () => this.end());
    const again = () => Sound.say(U.rule(g));
    tap($('a-spk'), again); tap($('a-banner'), again);
    U.start(g, $('a-field'));
    const loop = ts => {
      if (g !== this.g || g.over) return;
      const dt = g.last ? Math.min(0.05, (ts - g.last) / 1000) * g.k : 0; g.last = ts;
      if (!document.hidden){
        if (!g.paused) g.t += dt;
        const bar = $('a-time'); if (bar) bar.style.width = Math.max(0, 100 * (1 - g.t / T.secs)) + '%';
        if (g.t >= T.secs + (U.grace || 0)) return this.end();
        if (!g.paused) U.tick(g, dt, $('a-field'));
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
  /* carte « prêt ? » : montre la règle en images, la dit, puis lance le jeu */
  async ready(g, html, sayList){
    g.paused = true;
    const f = $('a-field'); if (!f) return;
    const card = el(`<div class="arc-ready"><div class="arc-card">${html}</div></div>`);
    f.appendChild(card);
    await Promise.all([Promise.race([Sound.say(sayList), wait(11000)]), wait(1700)]);
    card.remove();
    if (g === this.g && !g.over) g.paused = false;
  },
  setScore(g){ const s = $('a-score'); if (s){ s.textContent = '🎯 ' + g.score; s.style.animation = 'none'; void s.offsetWidth; s.style.animation = 'pop .25s'; } },
  ping(){ const m = $('a-model'); if (m){ m.classList.remove('ping'); void m.offsetWidth; m.classList.add('ping'); } },
  good(g, node){ g.score++; g.combo++; g.speed = Math.min(1.35, g.speed * 1.02); Sound.fx(g.combo % 5 === 0 ? 'star' : 'pop'); if (g.combo % 5 === 0 && node) flyFrom(node, '⭐', 4); this.setScore(g); },
  bad(g){ g.errors++; g.combo = 0; g.speed = Math.max(0.8, g.speed * 0.93); Sound.fx('ko'); this.ping(); },
  /* un geste raisonnable (tests automatiques) */
  auto(){ const g = this.g; if (g && !g.over && !g.paused) return g.U.auto(g); return false; },
  async end(){
    const g = this.g, p = this.p; if (!g || g.over) return;
    g.over = true; Sound.stop(); if (g.resolve) g.resolve(false);
    const res = Arc.finish(p, g.game, g.score, g.errors, g.shown); save();
    Sound.fx('win'); confetti(res.record ? 40 : 16);
    const sh = Overlay.open(`${mascotHtml(p, 'cheer')}<h2>${res.record ? 'Nouveau record !' : 'Partie terminée !'}</h2>
      <div class="bigstars"><span>⭐</span><span>⭐</span><span>⭐</span></div>
      <div class="gain"><span class="chip">🎯 ${g.score}</span><span class="chip">🏆 ${res.best}</span><span class="chip" id="rw-coins">🪙 +${res.coins}</span></div>
      <button class="btn" id="rw-next">▶</button>`);
    const ss = sh.querySelectorAll('.bigstars span');
    for (let i = 0; i < res.stars; i++) setTimeout(() => { if (ss[i]){ ss[i].classList.add('on'); Sound.fx('star'); } }, 300 + i * 320);
    if (res.coins) setTimeout(() => { Sound.fx('coin'); flyFrom(sh.querySelector('#rw-coins'), '🪙', 4); }, 400 + res.stars * 320);
    Sound.say([res.record ? ARC_SAY.record : res.stars === 0 ? ARC_SAY.low : pick(ARC_SAY.end)]);
    await new Promise(r => tap(sh.querySelector('#rw-next'), r));
    Sound.fx('tap'); Sound.stop(); Overlay.close();
    this.g = null; renderMap(p);
    const cb = this.done; this.done = null;
    if (cb) cb(); else if (typeof Sync !== 'undefined') Sync.run('arcade');
  },
};

const ARC_UI = {
  /* ───────── ATTRAPE : des bulles montent (Amicie) ou des météorites tombent (Basile) ───────── */
  catch: {
    label: 'Attrape',
    rule: g => g.round.say,
    setModel(g){ const m = $('a-model'); if (m){ m.innerHTML = g.round.label || g.round.goods[0].h; Arcade.ping(); } },
    start(g, f){
      g.round = Arc.round(g.p); g.objs = []; g.next = 0.4; g.seqGood = 0; g.seqBad = 0; g.lane = []; g.changed = false;
      this.setModel(g); this.announce(g, g.first ? [ARC_SAY.intro[g.p.id]] : []);
    },
    announce(g, pre){
      g.objs.forEach(o => o.el.remove()); g.objs = []; g.next = 0.2;
      return Arcade.ready(g, `<div class="arc-model big">${g.round.label || g.round.goods[0].h}</div>`, pre.concat(g.round.say));
    },
    tick(g, dt, f){
      const W = f.clientWidth, H = f.clientHeight, T = g.T, rise = g.p.band === 'A';
      const size = Math.max(70, Math.min(132, W * 0.25, H * 0.2));
      if (T.change && !g.changed && g.t >= T.secs / 2){ g.changed = true; g.round = Arc.round(g.p, g.round); this.setModel(g); Sound.fx('open'); return this.announce(g, [ARC_SAY.change]); }
      const v = (H + size) / T.cross * g.speed;                 // pixels par seconde
      /* apparition : couloirs pour ne pas superposer, jamais plus de 2 pièges ni plus de 3 cibles à la suite */
      g.next -= dt;
      if (g.next <= 0){
        const lanes = Math.max(2, Math.floor(W / (size * 1.1))), free = [];
        for (let i = 0; i < lanes; i++) if (!g.lane[i] || g.t - g.lane[i] > (size * 1.2) / v) free.push(i);
        if (free.length){
          const good = g.seqBad >= 2 ? true : g.seqGood >= 3 ? false : Math.random() < T.pGood;
          if (good){ g.seqGood++; g.seqBad = 0; g.shown++; } else { g.seqBad++; g.seqGood = 0; }
          const it = pick(good ? g.round.goods : g.round.bads), li = pick(free), lw = W / lanes;
          const o = { good, x: li * lw + (lw - size) / 2 + (Math.random() - 0.5) * Math.max(0, lw - size) * 0.6, y: rise ? H : -size, ph: Math.random() * 6, dead: false,
            el: el(`<button class="aobj ${good ? 'okk' : ''}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.62)}px"><span class="in">${it.h}</span></button>`) };
          const hit = e => { e.preventDefault(); this.hit(g, o); };
          arcPress(o.el, hit);
          f.appendChild(o.el); g.objs.push(o); g.lane[li] = g.t;
          g.next = T.cross / T.onScreen / g.speed * (0.8 + Math.random() * 0.4);
        } else g.next = 0.08;
      }
      for (const o of g.objs){
        if (o.dead) continue;
        o.y += (rise ? -1 : 1) * v * dt;
        o.el.style.transform = `translate3d(${(o.x + Math.sin(o.ph + g.t * 1.7) * size * 0.07).toFixed(1)}px,${o.y.toFixed(1)}px,0)`;
        if (rise ? o.y < -size : o.y > H){ o.dead = true; o.el.remove(); if (o.good){ g.combo = 0; g.speed = Math.max(0.8, g.speed * 0.97); } }
      }
      g.objs = g.objs.filter(o => !o.dead || o.fx);
    },
    hit(g, o){
      if (o.dead || g.over || g.paused) return;
      o.dead = true; o.fx = true;
      if (o.good){ Arcade.good(g, o.el); o.el.classList.add('pop'); setTimeout(() => { o.el.remove(); o.fx = false; }, 260); }
      else { Arcade.bad(g); o.el.classList.add('no'); setTimeout(() => { o.el.remove(); o.fx = false; }, 420); }
    },
    auto(g){ const o = g.objs.find(o => !o.dead && (o.good || Math.random() < 0.02)); if (o) this.hit(g, o); return !!o; },
  },

  /* ───────── LUMIÈRES : refaire une suite de lumières qui s'allonge (mémoire) ───────── */
  simon: {
    label: 'Regarde, puis refais', grace: 14,
    rule: () => [ARC_SAY.simon],
    start(g, f){
      g.seq = []; g.pos = 0; g.phase = 'wait'; g.rounds = 0;
      const cols = ['#e53935', '#1e88e5', '#fdd835', '#43a047'];
      f.appendChild(el(`<div class="pads">${cols.map((c, i) => `<button class="spad" data-i="${i}" style="--pc:${c}" aria-label="Lumière ${i + 1}"></button>`).join('')}</div>`));
      f.querySelectorAll('.spad').forEach(b => { const fn = e => { e.preventDefault(); this.press(g, Number(b.dataset.i)); }; arcPress(b, fn); });
      this.hint(g, '👀');
      for (let i = 0; i < g.T.start; i++) this.grow(g);
      Arcade.ready(g, `<div class="arc-rule"><span class="em">👀</span><span class="em">➡️</span><span class="em">👆</span></div>`, g.first ? [ARC_SAY.simon] : []).then(() => this.run(g));
    },
    grow(g){ let n; do { n = rnd(g.T.pads); } while (g.seq.length >= 2 && g.seq[g.seq.length - 1] === n && g.seq[g.seq.length - 2] === n); g.seq.push(n); },
    hint(g, e){ const m = $('a-model'); if (m){ m.innerHTML = `<span class="em">${e}</span>`; Arcade.ping(); } },
    async flash(g, i, ms){
      const b = document.querySelector('.spad[data-i="' + i + '"]'); if (!b) return;
      b.classList.add('lit'); arcTone(i); await wait(ms * 0.62); b.classList.remove('lit'); await wait(ms * 0.38);
    },
    async run(g){
      while (!g.over && g === Arcade.g){
        if (g.t >= g.T.secs) return Arcade.end();
        g.phase = 'show'; this.hint(g, '👀'); await wait(550);
        for (const i of g.seq.slice()){ if (g.over) return; await this.flash(g, i, g.T.step); }
        if (g.over) return;
        g.phase = 'input'; g.pos = 0; this.hint(g, '👆');
        if (g.rounds < 2 && g.first) Sound.say([ARC_SAY.yourTurn]);
        const ok = await new Promise(res => { g.resolve = res; });
        g.resolve = null; if (g.over) return;
        g.phase = 'wait'; g.rounds++; g.shown++;
        if (ok){ Arcade.good(g, $('a-model')); Sound.fx('ok'); this.grow(g); }
        else { Arcade.bad(g); if (g.seq.length > g.T.start) g.seq.pop(); }            // une lumière de moins : on se remet en confiance
        await wait(750);
      }
    },
    press(g, i){
      if (g.over || g.paused || g.phase !== 'input') return;
      const b = document.querySelector('.spad[data-i="' + i + '"]'); if (b){ b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 220); }
      arcTone(i);
      if (i !== g.seq[g.pos]){ g.phase = 'wait'; if (b){ b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 450); } if (g.resolve) g.resolve(false); return; }
      g.pos++;
      if (g.pos >= g.seq.length){ g.phase = 'wait'; if (g.resolve) g.resolve(true); }
    },
    tick(){},
    auto(g){ if (g.phase !== 'input') return false; this.press(g, Math.random() < 0.06 ? (g.seq[g.pos] + 1) % g.T.pads : g.seq[g.pos]); return true; },
  },

  /* ───────── COURSE : changer de couloir pour ramasser les étoiles et éviter les obstacles ───────── */
  run: {
    label: 'Ramasse les étoiles',
    rule: g => [ARC_SAY.run[g.p.id]],
    start(g, f){
      g.lane = 1; g.objs = []; g.next = 0.6;
      const bad = ARC_RUN[g.p.band].bad;
      const m = $('a-model'); if (m) m.innerHTML = `<span class="em">⭐</span>`;
      f.appendChild(el(`<div class="lanes">${[0, 1, 2].map(i => `<button class="lane" data-l="${i}" aria-label="Couloir ${i + 1}"></button>`).join('')}</div>`));
      g.hero = el(`<div class="runner">${mascotHtml(g.p, 'happy')}</div>`); f.appendChild(g.hero);
      f.querySelectorAll('.lane').forEach(b => { const fn = e => { e.preventDefault(); this.go(g, Number(b.dataset.l)); }; arcPress(b, fn); });
      this.place(g, f);
      Arcade.ready(g, `<div class="arc-rule"><span class="em">⭐</span><span class="em ok">✅</span><span class="em">${bad}</span><span class="em ok">❌</span></div>`, g.first ? [ARC_SAY.run[g.p.id]] : []);
    },
    dims(f){ const W = f.clientWidth, H = f.clientHeight, lw = W / 3, size = Math.max(54, Math.min(96, lw * 0.62, H * 0.13)); return { W, H, lw, size, hs: size * 1.35, heroY: H - size * 1.75 }; },
    place(g, f){ const d = this.dims(f); g.hero.style.setProperty('--ms', d.hs.toFixed(0) + 'px'); g.hero.style.transform = `translate3d(${(g.lane * d.lw + (d.lw - d.hs) / 2).toFixed(1)}px,${d.heroY.toFixed(1)}px,0)`; },
    go(g, l){ if (g.over || g.paused || l === g.lane) return; g.lane = l; this.place(g, $('a-field')); Sound.fx('step'); },
    tick(g, dt, f){
      const { H, lw, size, heroY } = this.dims(f), T = g.T, v = (heroY + size) / T.cross * g.speed;
      g.next -= dt;
      if (g.next <= 0){
        /* une rangée : une étoile (presque toujours) et un ou deux obstacles dans les autres couloirs */
        const lanes = shuffle([0, 1, 2]), row = [];
        if (Math.random() < T.pStar){ row.push([lanes[0], true]); g.shown++; }
        if (Math.random() < T.pBad) row.push([lanes[1], false]);
        if (Math.random() < T.twoBad) row.push([lanes[2], false]);
        row.forEach(([lane, star]) => {
          const o = { lane, star, y: -size, dead: false, el: el(`<div class="robj ${star ? 'star' : 'bad'}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.82)}px"><span class="em">${star ? '⭐' : ARC_RUN[g.p.band].bad}</span></div>`) };
          f.appendChild(o.el); g.objs.push(o);
        });
        g.next = T.gap / g.speed * (0.9 + Math.random() * 0.25);
      }
      for (const o of g.objs){
        if (o.dead) continue;
        o.y += v * dt;
        o.el.style.transform = `translate3d(${(o.lane * lw + (lw - size) / 2).toFixed(1)}px,${o.y.toFixed(1)}px,0)`;
        if (o.lane === g.lane && o.y > heroY - size * 0.7 && o.y < heroY + size * 0.75){
          o.dead = true; o.fx = true;
          if (o.star){ Arcade.good(g, o.el); o.el.classList.add('pop'); }
          else { Arcade.bad(g); o.el.classList.add('no'); g.hero.classList.remove('oops'); void g.hero.offsetWidth; g.hero.classList.add('oops'); }
          setTimeout(() => { o.el.remove(); o.fx = false; }, 300);
        } else if (o.y > H){ o.dead = true; o.el.remove(); if (o.star){ g.combo = 0; g.speed = Math.max(0.8, g.speed * 0.97); } }
      }
      g.objs = g.objs.filter(o => !o.dead || o.fx);
    },
    auto(g){
      const f = $('a-field'), H = f.clientHeight, live = g.objs.filter(o => !o.dead).sort((a, b) => b.y - a.y);
      const star = live.find(o => o.star), danger = live.find(o => !o.star && o.lane === g.lane && o.y > H * 0.35);
      const want = star && Math.random() > 0.05 ? star.lane : danger ? [0, 1, 2].find(l => !live.some(o => !o.star && o.lane === l && o.y > H * 0.3)) : g.lane;
      if (want !== undefined && want !== g.lane){ this.go(g, want); return true; }
      return false;
    },
  },

  /* ───────── COUCOU : toucher vite les amis qui sortent, mais pas l'intrus ───────── */
  mole: {
    label: 'Touche les amis',
    rule: g => [ARC_SAY.mole[g.p.id]],
    face(g, good){ const M = ARC_MOLE[g.p.band]; if (!good) return `<span class="em">${M.bad}</span>`; const x = pick(M.goods); return g.p.band === 'B' ? babyDino(x) : `<span class="em">${x}</span>`; },
    start(g, f){
      g.holes = []; g.next = 0.5; g.seqBad = 0;
      const M = ARC_MOLE[g.p.band], m = $('a-model'); if (m) m.innerHTML = this.face(g, true);
      const grid = el(`<div class="mholes">${Array.from({ length: g.T.holes }, (_, i) => `<button class="mhole" data-i="${i}" aria-label="Trou ${i + 1}"><span class="mole"></span><span class="rim"></span></button>`).join('')}</div>`);
      f.appendChild(grid);
      grid.querySelectorAll('.mhole').forEach((b, i) => { g.holes.push({ el: b, up: false, good: false, until: 0 }); const fn = e => { e.preventDefault(); this.hit(g, i); }; arcPress(b, fn); });
      Arcade.ready(g, `<div class="arc-rule"><span class="big">${this.face(g, true)}</span><span class="em ok">✅</span><span class="em">${M.bad}</span><span class="em ok">❌</span></div>`, g.first ? [ARC_SAY.mole[g.p.id]] : []);
    },
    down(h){ h.up = false; h.el.classList.remove('up', 'okk'); },
    tick(g, dt){
      const T = g.T;
      g.holes.forEach(h => { if (h.up && g.t >= h.until){ if (h.good){ g.combo = 0; g.speed = Math.max(0.8, g.speed * 0.97); } this.down(h); } });
      g.next -= dt;
      if (g.next <= 0){
        const free = g.holes.filter(h => !h.up && !h.busy), upN = g.holes.filter(h => h.up).length;
        if (free.length && upN < T.max){
          const h = pick(free), good = g.seqBad >= 1 ? true : Math.random() < T.pGood;
          if (good){ g.seqBad = 0; g.shown++; } else g.seqBad++;
          h.good = good; h.up = true; h.until = g.t + T.life / g.speed;
          h.el.querySelector('.mole').innerHTML = this.face(g, good);
          h.el.classList.remove('hit', 'no'); h.el.classList.add('up'); if (good) h.el.classList.add('okk');
        }
        g.next = T.gap / g.speed * (0.8 + Math.random() * 0.45);
      }
    },
    hit(g, i){
      const h = g.holes[i]; if (!h || !h.up || g.over || g.paused) return;
      h.up = false; h.busy = true; h.el.classList.remove('okk');
      if (h.good){ Arcade.good(g, h.el); h.el.classList.add('hit'); } else { Arcade.bad(g); h.el.classList.add('no'); }
      setTimeout(() => { h.el.classList.remove('up', 'hit', 'no'); h.busy = false; }, 320);
    },
    auto(g){ const i = g.holes.findIndex(h => h.up && (h.good || Math.random() < 0.03)); if (i >= 0) this.hit(g, i); return i >= 0; },
  },
};

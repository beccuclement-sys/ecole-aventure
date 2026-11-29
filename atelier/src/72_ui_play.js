/* ═════════════════════════════════════════════════════════════
   LA MISSION : enchaîne les mini-jeux, gère les essais, les indices,
   les encouragements, puis passe la main aux récompenses.
   Règles d'or : la consigne est toujours dite ; une erreur n'est jamais
   punie (on nomme ce qui a été touché, on redonne la consigne, puis on
   montre la réponse) ; on félicite l'effort.
   ═════════════════════════════════════════════════════════════ */
const Play = EA.Play = {
  p: null, node: null, plan: [], idx: 0, results: [], act: null, t0: 0, opt: null, busy: false, errors: 0, idle: null, sigs: null,
  start(p, node, opt){
    this.p = p; this.node = node; this.opt = opt || {};
    this.plan = this.opt.skills || Game.plan(p, node);
    this.idx = 0; this.results = []; this.t0 = now(); this.sigs = new Set();
    setTheme(p.theme);
    $('scr-play').innerHTML = `<div class="play-top"><button class="round" id="p-quit" aria-label="Quitter">✕</button><div class="track" id="p-track">${this.plan.map(() => '<i></i>').join('')}</div><span class="chip" id="p-stars">⭐ 0</span>${Arc.enabled(p) ? '<span class="chip tokc" id="p-tok"></span>' : ''}</div>
      <div class="prompt" id="p-prompt"><div id="p-masc">${mascotHtml(p, 'happy')}</div><div class="txt" id="p-txt"></div><button class="spk" id="p-spk" aria-label="Réécouter">🔊</button></div>
      <div class="play-body" id="p-body"></div>`;
    tap($('p-quit'), () => this.quit());
    tap($('p-spk'), () => this.repeat());
    tap($('p-prompt'), () => this.repeat());
    show('scr-play'); this.tok();
    this.next(node.kind === 'boss' ? [GS.boss] : []);
  },
  quit(){
    clearTimeout(this.idle); const lastSaid = Sound.lastSaid; Sound.stop(); Sound.lastSaid = lastSaid;
    const sh = Overlay.open(`${mascotHtml(this.p, 'oops')}<h2>On arrête la mission ?</h2><div class="gain"><button class="btn" id="q-no">▶ Je continue</button><button class="btn sec" id="q-yes">🏠 J’arrête</button></div><button class="chip" id="q-flag" style="font-size:12px;opacity:.7">🚩 Parents : signaler la phrase mal dite</button>`);
    const said = (Sound.lastSaid || []).map(clipText);
    tap(sh.querySelector('#q-flag'), () => { said.forEach(t => { if (!S.flags.includes(t)) S.flags.push(t); }); S.flags = S.flags.slice(-60); save(); toast('Phrase notée. Merci !'); });
    tap(sh.querySelector('#q-no'), () => { Overlay.close(); this.repeat(); });
    tap(sh.querySelector('#q-yes'), () => { Overlay.close(); if (this.results.length) Engine.closeMission(this.p, this.results); touch(this.p); renderMap(this.p); });
  },
  mood(m){ const d = $('p-masc'); if (d) d.innerHTML = mascotHtml(this.p, m); },
  /* jauge du jeton d'arcade : un point par exercice réussi du premier coup */
  tok(won){
    const c = $('p-tok'); if (!c) return;
    c.innerHTML = tokHtml(this.p);
    if (won){ c.style.animation = 'none'; void c.offsetWidth; c.style.animation = 'pop .5s'; flyFrom(c, '🕹️', 4); Sound.fx('star'); }
  },
  track(){
    const t = $('p-track'); if (!t) return;
    const st = $('p-stars'); if (st) st.textContent = '⭐ ' + this.results.filter(r => r.ok).length;
    [...t.children].forEach((d, i) => { d.className = i < this.results.length ? (this.results[i].ok ? 'ok' : 'mid') : i === this.idx ? 'cur' : ''; });
  },
  speak(list){ const b = $('p-spk'); if (b) b.classList.add('talk'); return Sound.say(list).then(r => { const c = $('p-spk'); if (c) c.classList.remove('talk'); return r; }); },
  repeat(){ if (!this.act || this.busy) return; this.armIdle(); return this.speak(this.act.repeat || this.act.say); },
  armIdle(){ clearTimeout(this.idle); this.idle = setTimeout(() => { if (currentScreen === 'scr-play' && !this.busy && !Overlay.isOpen()) this.speak(this.act.repeat || this.act.say); }, 14000); },
  next(pre){
    if (this.idx >= this.plan.length) return this.finish();
    const p = this.p, id = this.plan[this.idx], sk = SKILLS[id], k = Engine.st(p, id);
    const a = this.act = Engine.make(p, id, { easy: (this.idx === 0 || this.idx === this.plan.length - 1) && this.plan.length > 2, avoid: this.sigs, level: this.opt.level });
    this.sigs.add(a.sig);
    this.errors = 0; this.busy = false; this.track(); this.mood('happy');
    $('p-txt').textContent = a.text;
    const body = $('p-body'); body.className = 'play-body'; body.innerHTML = '';
    (RENDER[a.type] || RENDER.pick)(a, body, this);
    const intro = [];
    if (pre) intro.push(...pre);
    if (!k.intro){ k.intro = 1; intro.push(GS.newGame, sk.intro); }
    this.speak(intro.concat(a.say));
    this.armIdle();
  },
  /* --- retours communs --- */
  mark(){ this.errors++; },
  async wrong(elem, o){
    this.mark(); Sound.fx('ko'); this.armIdle(); this.mood('oops');
    if (elem){ elem.classList.remove('bad'); void elem.offsetWidth; elem.classList.add('bad'); }
    const a = this.act, named = o && o.say && o.say.length ? o.say : [];
    const tail = this.errors === 1 && a.hint ? a.hint.say : [pick(FEEDBACK.ko)];
    await this.speak(named.concat(tail, o && o.noRepeat ? [] : (a.repeat || a.say)));
  },
  /* montre la bonne réponse après deux erreurs : l'enfant la touche pour continuer */
  reveal(elem){ if (elem) elem.classList.add('reveal'); this.speak([pick(FEEDBACK.show), FEEDBACK.showTap]); },
  async right(elem, extra){
    if (this.busy) return; this.busy = true; clearTimeout(this.idle);
    const a = this.act, ok = this.errors === 0;
    this.mood('cheer');
    if (elem){ elem.classList.remove('reveal'); elem.classList.add('good'); flyFrom(elem, '⭐', ok ? 5 : 2); }
    Sound.fx('ok');
    if (a.done && a.done.h){ const d = el(`<div class="donebox"><div>${a.done.h}</div></div>`); $('p-body').style.position = 'relative'; $('p-body').appendChild(d); }
    const fb = ok ? pick(FEEDBACK.ok) : this.errors >= 2 ? null : pick(FEEDBACK.ok2);
    const t = now();
    await this.speak([fb].concat(a.done && a.done.say ? a.done.say : (extra || [])));
    const dt = now() - t; if (dt < 900) await wait(900 - dt);
    this.finishAct(ok);
  },
  finishAct(ok){
    const a = this.act; if (!a || this.done === a) return; this.done = a;
    Engine.record(this.p, a.skill, ok, a.sig, a.lvl);
    this.results.push({ skill: a.skill, ok });
    const won = ok && Arc.earn(this.p);                 // un jeton de jeu tous les N exercices réussis du premier coup
    this.idx++; save(); this.tok(won);
    this.next(won ? [ARC_SAY.tok] : null);
  },
  finish(){
    clearTimeout(this.idle);
    const p = this.p, res = { ok: this.results.filter(r => r.ok).length, total: this.results.length, ms: now() - this.t0, free: !!this.opt.free };
    Engine.closeMission(p, this.results);
    const out = Game.complete(p, this.node, res);
    Rewards.mission(p, this.node, out, res);
  },
};

/* ═══════════ les mini-jeux ═══════════ */
const RENDER = {};
function stageOf(a, body){ if (a.stage){ body.appendChild(el(`<div class="stage">${a.stage}</div>`)); } else body.classList.add('nostage'); }

/* choisir la bonne image */
function pickGrid(a, opts, body, P, onGood){
  const n = opts.length, rows = a.layout === 'rows', three = n === 3 && !rows && !body.classList.contains('nostage');
  const g = el(`<div class="answers n${n} ${three ? 'c3' : ''} ${rows ? 'rows' : ''} ${a.align === 'end' ? 'end' : ''}" style="--cols:${rows ? 1 : three ? 3 : 2}"></div>`);
  let revealed = false;
  opts.forEach(o => {
    const b = el(`<button class="opt">${o.h}</button>`);
    tap(b, () => {
      if (P.busy) return;
      if (o.ok) return onGood(b, o);
      if (revealed) return;
      P.wrong(b, { say: o.say }).then(() => {
        if (P.errors >= 2 && !revealed && !P.busy){ revealed = true; P.reveal(g.querySelector('.opt.okk')); }
      });
    });
    if (o.ok) b.classList.add('okk');
    g.appendChild(b);
  });
  body.appendChild(g);
  return g;
}
RENDER.pick = function(a, body, P){ stageOf(a, body); pickGrid(a, a.opts, body, P, (b, o) => P.right(b, o.say)); };

/* choisir en écoutant (réponses sonores) */
RENDER.apick = function(a, body, P){
  body.classList.add('nostage');
  const wrap = el('<div class="aopts"></div>'); let revealed = false;
  a.opts.forEach((o, i) => {
    const row = el(`<div class="aopt"><button class="ear" aria-label="Écouter">🔊</button><button class="pickme" aria-label="Choisir">✔</button></div>`);
    tap(row.querySelector('.ear'), () => { if (P.busy) return; wrap.querySelectorAll('.aopt').forEach(x => x.classList.remove('playing')); row.classList.add('playing'); P.armIdle(); Sound.say(o.say).then(() => row.classList.remove('playing')); });
    tap(row.querySelector('.pickme'), () => {
      if (P.busy) return;
      if (o.ok) return P.right(row, o.say);
      if (revealed) return;
      P.wrong(row, { say: o.say, noRepeat: false }).then(() => { if (P.errors >= 2 && !revealed && !P.busy){ revealed = true; P.reveal(wrap.querySelector('.aopt.okk')); } });
    });
    if (o.ok) row.classList.add('okk');
    wrap.appendChild(row);
  });
  body.appendChild(wrap);
};

/* toucher toutes les bonnes images */
RENDER.multi = function(a, body, P){
  body.classList.add('nostage');
  const total = a.items.filter(x => x.ok).length; let found = 0;
  const left = el(`<div class="left">${'☆'.repeat(total)}</div>`);
  const g = el(`<div class="multi" style="--cols:${a.items.length <= 6 ? 3 : 4}"></div>`);
  a.items.forEach(o => {
    const b = el(`<button class="opt">${o.h}</button>`);
    tap(b, () => {
      if (P.busy || b.classList.contains('good') || b.classList.contains('popped')) return;
      if (o.ok){
        found++; left.textContent = '⭐'.repeat(found) + '☆'.repeat(total - found);
        if (found === total) return P.right(b, o.say);
        b.classList.add(a.pop ? 'popped' : 'good'); Sound.fx('pop'); flyFrom(b, a.pop ? '💥' : '⭐', 2); P.armIdle(); Sound.say(o.say);
      } else { P.wrong(b, { say: o.say, noRepeat: !a.pop }); setTimeout(() => b.classList.remove('bad'), 900); }
    });
    g.appendChild(b);
  });
  body.appendChild(left); body.appendChild(g);
};

/* compter en touchant */
RENDER.count = function(a, body, P){
  body.classList.add('nostage');
  const f = el('<div class="field"></div>'); let c = 0;
  for (let i = 0; i < a.n; i++){
    const t = el(`<button class="tok"><span class="em">${a.e}</span></button>`);
    tap(t, () => {
      if (P.busy || t.classList.contains('hit')) return;
      c++; t.classList.add('hit'); t.appendChild(el(`<span class="badge">${c}</span>`)); Sound.fx('count'); P.armIdle();
      if (c < a.n) return Sound.say([a.countSay[c - 1]]);
      if (!a.ask){ Sound.say([a.countSay[c - 1]]).then(() => P.right(f)); return; }
      Sound.say([a.countSay[c - 1]]).then(() => {            // puis : « touche le chiffre »
        f.style.flex = '1 1 0'; f.style.fontSize = 'min(13vw,8vh,80px)';
        P.act = Object.assign({}, a, { say: a.ask.say, repeat: a.ask.say, done: a.done });
        $('p-txt').textContent = a.ask.text;
        pickGrid(a, a.ask.opts, body, P, (b, o) => P.right(b));
        body.classList.remove('nostage');
        P.speak(a.ask.say);
      });
    });
    f.appendChild(t);
  }
  body.appendChild(f);
};

/* donner le bon nombre (ou payer la bonne somme) */
RENDER.give = function(a, body, P){
  body.classList.add('nostage');
  const coins = !!a.values, vals = coins ? shuffle(a.values) : Array.from({ length: a.pool }, () => 1);
  const plate = el(`<div class="plate">${coins ? `<span class="target em">${a.target}</span>` : mascotHtml(P.p, 'happy')}<div class="got"></div></div>`);
  const got = plate.querySelector('.got'), f = el('<div class="field"></div>');
  const bar = el('<div class="okbar"><button class="btn go" aria-label="Valider">✔</button></div>');
  let sum = 0, count = 0, helped = false;
  const render1 = v => coins ? coin(v) : `<span class="em">${a.e}</span>`;
  vals.forEach(v => {
    const t = el(`<button class="tok">${render1(v)}</button>`);
    tap(t, () => {
      if (P.busy || t.classList.contains('hit')) return;
      t.classList.add('hit'); t.style.visibility = 'hidden'; sum += v; count++; Sound.fx('count'); P.armIdle();
      const g = el(`<button class="tok">${render1(v)}</button>`);
      tap(g, () => { if (P.busy) return; g.remove(); t.classList.remove('hit'); t.style.visibility = ''; sum -= v; count--; Sound.fx('tap'); });
      got.appendChild(g);
      if (!coins && a.countSay) Sound.say([a.countSay[count - 1]]);
    });
    f.appendChild(t);
  });
  tap(bar.firstElementChild, () => {
    if (P.busy) return;
    if (sum === a.n) return P.right(plate);
    P.mark(); Sound.fx('ko'); plate.style.animation = 'shake .4s'; setTimeout(() => plate.style.animation = '', 450);
    const msg = [sum > a.n ? a.tooMany : a.tooFew];
    if (P.errors >= 2 && !helped && !coins){ helped = true; msg.push(PH.compte); }
    P.speak(msg.concat(a.say));
  });
  body.appendChild(plate); body.appendChild(f); body.appendChild(bar);
};

/* trier dans deux paniers */
RENDER.sort = function(a, body, P){
  body.classList.add('nostage');
  const bins = el('<div class="bins"></div>'), zone = el('<div class="sortitem"></div>');
  let i = 0, errs = 0;
  const showItem = first => { zone.innerHTML = a.items[i].h; if (!first) Sound.say(a.items[i].say); };
  a.bins.forEach(bn => {
    const b = el(`<button class="bin"><div>${bn.h}</div><div class="in"></div></button>`);
    tap(b, () => {
      if (P.busy) return;
      const it = a.items[i]; P.armIdle();
      if (it.k === bn.k){
        b.classList.remove('good'); void b.offsetWidth; b.classList.add('good'); Sound.fx('pop');
        b.querySelector('.in').appendChild(el(`<span>${it.h}</span>`));
        i++;
        if (i >= a.items.length){ zone.innerHTML = ''; P.errors = errs > 1 ? 1 : 0; return P.right(bins); }
        showItem(false);
      } else { errs++; b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); Sound.fx('ko'); Sound.say(it.say.concat([pick(FEEDBACK.ko)])); }
    });
    bins.appendChild(b);
  });
  body.appendChild(bins); body.appendChild(zone);
  showItem(true);
};

/* mémory */
RENDER.memory = function(a, body, P){
  body.classList.add('nostage');
  const cards = shuffle(a.pairs.flatMap((pr, i) => [{ h: pr.a, i, say: pr.say }, { h: pr.b, i, say: pr.say }]));
  const n = cards.length, cols = n <= 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 4, rows = Math.ceil(n / cols);
  const g = el(`<div class="memgrid" style="--cols:${cols};--rows:${rows}"></div>`);
  let open = [], found = 0, lock = false, miss = 0;
  cards.forEach(c => {
    const b = el(`<button class="mcard" data-p="${c.i}"><span>${c.h}</span></button>`);
    tap(b, () => {
      if (P.busy || lock || b.classList.contains('up')) return;
      b.classList.add('up'); Sound.fx('flip'); P.armIdle(); open.push({ b, c });
      if (open.length < 2) return;
      const [x, y] = open; open = [];
      if (x.c.i === y.c.i){
        found++; x.b.classList.add('found'); y.b.classList.add('found');
        if (found === a.pairs.length){ P.errors = miss > a.pairs.length + 1 ? 1 : 0; return P.right(y.b, c.say); }
        Sound.fx('pop'); flyFrom(y.b, '⭐', 2); Sound.say(c.say);
      } else { miss++; lock = true; setTimeout(() => { x.b.classList.remove('up'); y.b.classList.remove('up'); lock = false; }, fastMs(950)); }
    });
    g.appendChild(b);
  });
  body.appendChild(g);
};

/* remettre dans l'ordre / construire un mot : on touche les étiquettes une à une */
function slotGame(a, body, P, tokens, answer, keyOf, label){
  if (a.stage) body.appendChild(el(`<div class="stage" style="flex:0 0 22vh">${a.stage}</div>`)); else body.classList.add('nostage');
  const slots = el('<div class="slots"></div>'), pool = el('<div class="pool"></div>');
  const placed = new Array(answer.length).fill(null), fixed = new Array(answer.length).fill(false);
  const draw = () => {
    slots.innerHTML = '';
    placed.forEach((t, i) => {
      const s = el(`<button class="slot ${t ? 'full' : ''}">${t ? label(t) : ''}</button>`);
      tap(s, () => { if (P.busy || !t || fixed[i]) return; placed[i] = null; t.btn.classList.remove('used'); Sound.fx('tap'); draw(); });
      slots.appendChild(s);
    });
  };
  tokens.forEach(t => {
    t.btn = el(`<button class="tile" data-k="${esc(keyOf(t))}">${label(t)}</button>`);
    tap(t.btn, () => {
      if (P.busy || t.btn.classList.contains('used')) return;
      const i = placed.indexOf(null); if (i < 0) return;
      placed[i] = t; t.btn.classList.add('used'); Sound.fx('step'); P.armIdle(); draw();
      if (placed.includes(null)) return;
      if (placed.every((x, j) => keyOf(x) === answer[j])){ slots.classList.add('good'); return P.right(slots); }
      P.mark(); Sound.fx('ko'); slots.classList.add('bad');
      setTimeout(() => {                       // les étiquettes bien placées restent, les autres reviennent
        slots.classList.remove('bad');
        placed.forEach((x, j) => { if (keyOf(x) === answer[j]) fixed[j] = true; else { x.btn.classList.remove('used'); placed[j] = null; } });
        draw();
      }, fastMs(600));
      P.speak([FEEDBACK.orderKo].concat(P.errors === 1 && a.hint ? a.hint.say : []));
    });
    pool.appendChild(t.btn);
  });
  draw(); body.appendChild(slots); body.appendChild(pool);
}
/* pièces à ranger : toujours mélangées, et jamais présentées déjà dans le bon ordre */
function mixTokens(tokens, answer, keyOf){
  let t = tokens.slice();
  for (let n = 0; n < 30; n++){ t = shuffle(t); if (t.length < 2 || t.some((x, i) => keyOf(x) !== answer[i])) break; }
  return t;
}
RENDER.order = function(a, body, P){ slotGame(a, body, P, mixTokens(a.tokens.map(t => Object.assign({}, t)), a.answer, t => t.k), a.answer, t => t.k, t => t.h); };
RENDER.build = function(a, body, P){ slotGame(a, body, P, a.tiles.map(t => Object.assign({}, t)), a.answer, t => t.t, t => ltr(shown(t.t, P.p), a.letters ? '' : 'syl')); };

/* le chemin : flèches (direct, puis programmé) */
RENDER.path = function(a, body, P){
  body.classList.add('nostage');
  const n = a.size, hero = mascotFace(P.p.theme);
  const wrap = el('<div class="pathwrap"></div>'), grid = el(`<div class="pgrid" style="--n:${n}"></div>`), prog = el('<div class="prog"></div>');
  const pad = el(`<div class="pad"><span></span><button data-d="U">⬆</button>${a.program ? '<button class="undo" data-d="undo">⌫</button>' : '<span></span>'}<button data-d="L">⬅</button><button data-d="D">⬇</button><button data-d="R">➡</button></div>`);
  let x = a.sx, y = a.sy, seq = [], running = false, program = a.program;
  const trail = new Set();
  const draw = () => {
    grid.innerHTML = '';
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){
      const c = j * n + i;
      grid.appendChild(el(`<div class="pcell ${trail.has(c) ? 'trail' : ''}">${i === x && j === y ? hero : i === a.gx && j === a.gy ? '🥚' : a.rocks.includes(c) ? '🌵' : ''}</div>`));
    }
    prog.innerHTML = program ? seq.map(d => `<span>${{ U:'⬆', D:'⬇', L:'⬅', R:'➡' }[d]}</span>`).join('') + (seq.length ? '' : '<span style="opacity:.3">?</span>') : '';
  };
  const step = d => {
    const nx = x + (d === 'R') - (d === 'L'), ny = y + (d === 'D') - (d === 'U');
    if (nx < 0 || ny < 0 || nx >= n || ny >= n || a.rocks.includes(ny * n + nx)) return false;
    trail.add(y * n + x); x = nx; y = ny; return true;
  };
  const fail = () => { P.mark(); Sound.fx('ko'); grid.style.animation = 'shake .4s'; setTimeout(() => grid.style.animation = '', 450); };
  const run = async () => {
    running = true;
    for (const d of seq){ const ok = step(d); draw(); Sound.fx('step'); await wait(430); if (!ok) break; if (x === a.gx && y === a.gy) break; }
    running = false;
    if (x === a.gx && y === a.gy) return P.right(grid, [FEEDBACK.pathOk]);
    fail(); x = a.sx; y = a.sy; trail.clear(); seq = [];
    if (P.errors >= 2){ program = false; go.remove(); }       // après deux essais : on guide pas à pas
    draw(); P.speak([FEEDBACK.pathKo]);
  };
  const go = el('<button class="go2" data-d="go">▶</button>');
  if (program) pad.firstElementChild.replaceWith(go);
  pad.querySelectorAll('button').forEach(b => tap(b, () => {
    if (P.busy || running) return; const d = b.dataset.d; P.armIdle();
    if (d === 'go'){ if (seq.length) run(); return; }
    if (d === 'undo'){ seq.pop(); Sound.fx('tap'); return draw(); }
    if (program){ if (seq.length < 9){ seq.push(d); Sound.fx('step'); draw(); } return; }
    if (step(d)){ Sound.fx('step'); draw(); if (x === a.gx && y === a.gy) P.right(grid, [FEEDBACK.pathOk]); }
    else { fail(); if (P.errors === 3) P.speak([FEEDBACK.pathKo]); }
  }));
  draw(); wrap.appendChild(grid); wrap.appendChild(prog); body.appendChild(wrap); body.appendChild(pad);
};

/* tracer avec le doigt */
RENDER.trace = function(a, body, P){
  body.classList.add('nostage');
  const strokes = TRACE_GLYPHS[a.glyph] || TRACE_GLYPHS._v, tol = (P.p.band === 'A' ? 17 : 12) - (a.lvl - 1);
  const wrap = el('<div class="tracewrap"></div>');
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 100');
  const d = pts => pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  let cur = 0, drawing = false, user = [], fails = 0;
  const paint = () => {
    let h = '';
    strokes.forEach((s, i) => {
      const done = i < cur, active = i === cur;
      if (a.mode !== 'free' || done || fails >= 2) h += `<path d="${d(s)}" fill="none" stroke="${done ? 'var(--ok)' : active ? '#d9d2ee' : '#efecf7'}" stroke-width="${done ? 7 : 11}" stroke-linecap="round" stroke-linejoin="round" ${a.mode === 'faint' && !done && fails < 2 ? 'opacity=".5"' : ''}/>`;
      if (active && (a.mode === 'guide' || fails >= 1)) h += `<path d="${d(s)}" fill="none" stroke="var(--pri)" stroke-width="1.6" stroke-dasharray="1.5 4" stroke-linecap="round"/>`;
    });
    if (cur < strokes.length){
      const s = strokes[cur], e = s[s.length - 1];
      h += `<circle cx="${e[0]}" cy="${e[1]}" r="4" fill="#fa5252" opacity=".55"/><circle cx="${s[0][0]}" cy="${s[0][1]}" r="6.5" fill="#37b24d"><animate attributeName="r" values="6.5;8.5;6.5" dur="1s" repeatCount="indefinite"/></circle>`;
    }
    if (a.mode === 'free' && fails < 2) h += `<g transform="translate(74 3) scale(.22)" opacity=".55">${strokes.map(s => `<path d="${d(s)}" fill="none" stroke="#5a5470" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
    h += `<path id="tr-user" d="" fill="none" stroke="var(--pri)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    svg.innerHTML = h;
  };
  const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
  svg.addEventListener('pointerdown', e => { if (P.busy || cur >= strokes.length) return; e.preventDefault(); drawing = true; user = [pt(e)]; try { svg.setPointerCapture(e.pointerId); } catch(x){} P.armIdle(); });
  svg.addEventListener('pointermove', e => { if (!drawing) return; e.preventDefault(); user.push(pt(e)); const u = svg.querySelector('#tr-user'); if (u) u.setAttribute('d', d(user)); });
  const end = () => {
    if (!drawing) return; drawing = false;
    const v = validateStroke(user, strokes[cur], tol);
    if (v.ok){ cur++; Sound.fx('pop'); paint(); if (cur >= strokes.length){ P.errors = fails > 2 ? 1 : 0; P.right(svg, [FEEDBACK.traceOk]); } }
    else { fails++; Sound.fx('ko'); paint(); if (fails % 2 === 1 && user.length > 3) P.speak([FEEDBACK.traceKo]); }
    user = [];
  };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end); svg.addEventListener('pointerleave', end);
  paint(); wrap.appendChild(svg); body.appendChild(wrap);
};

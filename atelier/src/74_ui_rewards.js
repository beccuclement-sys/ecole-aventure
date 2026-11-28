/* ═════════════════════════════════════════════════════════════
   RÉCOMPENSES (fin de mission, coffre, cadeau du jour, cartes, bébés
   dinosaures / couleurs, mascotte qui grandit, trophées),
   TRÉSORS (album, boutique, tirelire, trophées) et SALLE DE JEUX.
   ═════════════════════════════════════════════════════════════ */
const Rewards = {
  /* une feuille avec un bouton « suite » ; se referme seule après la voix si autoMs est donné */
  step(html, sayList, btn, cls){
    return new Promise(res => {
      const sh = Overlay.open(html + `<button class="btn" id="rw-next">${btn || '▶'}</button>`, cls);
      let done = false; const go = () => { if (!done){ done = true; Sound.stop(); res(); } };
      tap(sh.querySelector('#rw-next'), () => { Sound.fx('tap'); go(); });
      if (sayList) Sound.say(sayList);
    });
  },
  async mission(p, node, out, res){
    show('scr-map'); renderMap(p);
    const stars = out.stars;
    Sound.fx('win'); confetti(stars === 3 ? 34 : 18);
    const sh = Overlay.open(`${mascotHtml(p, 'cheer')}<h2>${res.free ? 'Bien joué !' : 'Mission réussie !'}</h2>
      <div class="bigstars"><span>⭐</span><span>⭐</span><span>⭐</span></div>
      <div class="gain"><span class="chip" id="rw-coins">🪙 +${out.coins}</span></div><button class="btn" id="rw-next">▶</button>`);
    const ss = sh.querySelectorAll('.bigstars span');
    for (let i = 0; i < stars; i++) setTimeout(() => { ss[i].classList.add('on'); Sound.fx('star'); }, 350 + i * 380);
    setTimeout(() => { Sound.fx('coin'); flyFrom(sh.querySelector('#rw-coins'), '🪙', 6); }, 500 + stars * 380);
    Sound.say([stars === 3 ? GS.stars3 : pick(GS.missionEnd)]);
    await new Promise(r => tap(sh.querySelector('#rw-next'), () => { Sound.fx('tap'); Sound.stop(); r(); }));
    await this.events(p, out.events);
    Overlay.close(); renderMap(p);
    if (Arc.canPlay(p)) await Arcade.offer(p);          // la récompense : une partie d'arcade si un jeton a été gagné
    if (p.settings.breakAfter > 0 && p.today.missions === p.settings.breakAfter) await this.pause(p);
    if (typeof Sync !== 'undefined') Sync.run('mission');
  },
  async events(p, events){
    for (const ev of events){
      if (ev.t === 'card') await this.card(p, ev);
      else if (ev.t === 'prize') await this.prize(p, ev);
      else if (ev.t === 'evo'){ Sound.fx('grow'); confetti(30, ['✨','⭐','💫']); await this.step(`${mascotHtml(p, 'cheer', 'big')}<h2>${esc(p.mascot)} a grandi !</h2>`, [EVO_SAY[ev.stage]]); }
      else if (ev.t === 'trophy'){ Sound.fx('star'); await this.step(`<div class="art-emoji">${ev.trophy.e}</div><h2>Trophée !</h2><p>${esc(ev.trophy.nom)}</p>`, [GS.trophy]); }
      else if (ev.t === 'final'){ confetti(60); Sound.fx('win'); Overlay.close(); await Story.play(p, Game.adv(p).final); await this.step(`${mascotHtml(p, 'cheer', 'big')}<h2>🌈 Aventure terminée !</h2>`, [GS.finAdv]); }
    }
  },
  async card(p, ev){
    const c = ev.card;
    const sh = Overlay.open(`<h2>${ev.dup ? 'Encore elle !' : 'Nouvelle carte !'}</h2><button class="pack" id="rw-pack" aria-label="Ouvrir">🎴</button><p>Touche pour ouvrir</p>`);
    Sound.say([ev.dup ? null : GS.card]);
    await new Promise(r => tap(sh.querySelector('#rw-pack'), r));
    Sound.fx('open'); confetti(12, ['✨','⭐']);
    await this.step(`<h2>${ev.dup ? 'Tu l’avais déjà : +3 🪙' : 'Nouvelle carte !'}</h2><div class="cardbig"><span class="em">${c.w.e}</span><span class="nm">${esc(cap(c.w.nom))}</span></div>`,
      ev.dup ? [GS.cardDup] : [c.w.nom, c.fact]);
  },
  async prize(p, ev){
    const z = Game.adv(p).zones[ev.zone], pr = z.prize;
    confetti(40); Sound.fx('win');
    const art = pr.dino ? `<div class="prizebaby">${babyDino(pr.dino)}</div>` : `<div class="art-wide">${rainbowSvg(Game.zonesDone(p))}</div><div class="art-emoji" style="font-size:70px">${pr.e}</div>`;
    await this.step(`${art}<h2>${esc(z.name)} : terminé !</h2>`, [pr.say]);
    if (p.coins >= 5){ // donner : le troisième pot (dépenser / épargner / donner)
      const sh = Overlay.open(`${pr.dino ? `<div class="prizebaby">${babyDino(pr.dino)}</div>` : `<div class="art-emoji">${pr.e}</div>`}<h2>Il a faim…</h2><p>Lui offrir un goûter pour 5 🪙 ?</p><div class="gain"><button class="btn" id="gv-yes">💝 Oui</button><button class="btn sec" id="gv-no">Non</button></div>`);
      Sound.say([GS.give]);
      const yes = await new Promise(r => { tap(sh.querySelector('#gv-yes'), () => r(true)); tap(sh.querySelector('#gv-no'), () => r(false)); });
      if (yes && Game.give(p)){ Sound.fx('star'); confetti(14, ['💝','💖','✨']); await this.step(`<div class="art-emoji">💝</div><h2>Merci !</h2>`, [GS.thanks]); }
    }
    if (ev.zone + 1 < Game.adv(p).zones.length) Sound.say([GS.zoneNew]);
  },
  async gift(p, g, first){
    const sh = Overlay.open(`<h2>${g.streak > 1 ? '🔥 ' + g.streak + ' jours de suite !' : 'Ton cadeau du jour'}</h2><button class="pack" id="rw-pack" aria-label="Ouvrir">🎁</button><p>Touche pour ouvrir</p>`);
    Sound.say([first ? GS.hello[p.id] : GS.again[p.id], GS.gift]);
    await new Promise(r => tap(sh.querySelector('#rw-pack'), r));
    Sound.fx('open'); confetti(16);
    await this.step(`${mascotHtml(p, 'cheer')}<div class="gain"><span class="chip" id="rw-coins">🪙 +${g.coins}</span>${g.grow ? `<span class="chip">🐷 +${g.grow}</span>` : ''}</div>`, [g.grow ? SHOP_SAY.bankGrow : g.streak >= 3 ? GS.streak : null]);
    Overlay.close();
  },
  async chest(p, node){
    const sh = Overlay.open(`<h2>Un coffre au trésor !</h2><button class="pack" id="rw-pack" aria-label="Ouvrir">🎁</button><p>Touche pour ouvrir</p>`);
    Sound.say([GS.chest]);
    await new Promise(r => tap(sh.querySelector('#rw-pack'), r));
    const out = Game.complete(p, node, { ok: 0, total: 0 });
    Sound.fx('open'); confetti(24);
    await this.step(`${mascotHtml(p, 'cheer')}<div class="gain"><span class="chip">🪙 +${out.coins}</span></div>`, null);
    await this.events(p, out.events);
    Overlay.close(); renderMap(p);
  },
  async pause(p){
    await this.step(`${mascotHtml(p, 'sleep', 'big')}<h2>Une petite pause ?</h2>`, [GS.breakTime], '👋 À bientôt');
    Overlay.close();
  },
};

/* ---------- trésors ---------- */
const Treasure = {
  open(p, tab){
    setTheme(p.theme);
    const tabs = [['album', '📒 Album'], ['shop', '🛍️ Boutique'], ['trophy', '🏆 Trophées']];
    $('scr-treasure').innerHTML = `<div class="topbar"><button class="round" id="t-back" aria-label="Retour">⬅</button><span class="chip">🪙 ${p.coins}</span>${p.band === 'B' ? `<span class="chip">🐷 ${p.bank}</span>` : ''}<span class="sp"></span></div>
      <div class="tabs">${tabs.map(t => `<button class="tab ${t[0] === tab ? 'on' : ''}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div><div class="pane" id="t-pane"></div>`;
    tap($('t-back'), () => { Sound.fx('tap'); Sound.stop(); renderMap(p); });
    $('scr-treasure').querySelectorAll('.tab').forEach(b => tap(b, () => { Sound.fx('tap'); this.open(p, b.dataset.t); }));
    this[tab](p, $('t-pane'));
    show('scr-treasure');
  },
  album(p, pane){
    const adv = Game.adv(p);
    pane.innerHTML = adv.zones.map((z, zi) => `<div class="album-zone"><h3><span class="em">${z.e}</span>${esc(z.name)}</h3><div class="cards">${Game.cardsOf(p, zi).map(c =>
      `<button class="card ${p.cards[c.id] ? '' : 'miss'}" data-c="${c.id}"><span class="em">${c.w.e}</span>${p.cards[c.id] > 1 ? `<span class="cnt">×${p.cards[c.id]}</span>` : ''}</button>`).join('')}</div></div>`).join('');
    const all = Game.allCards(p);
    pane.querySelectorAll('.card').forEach(b => tap(b, () => {
      const c = all.find(x => x.id === b.dataset.c);
      if (!p.cards[c.id]){ Sound.fx('ko'); return; }
      Sound.fx('pop'); b.style.animation = 'pop .3s'; setTimeout(() => b.style.animation = '', 320); Sound.say([c.w.nom, c.fact]);
    }));
    if (!this.saidAlbum){ this.saidAlbum = true; Sound.say(GS.album); }
  },
  shop(p, pane){
    const items = SHOP[p.id];
    pane.innerHTML = `<div class="shop-top">${mascotHtml(p, 'happy')}<div><b style="font-size:19px">${esc(p.mascot)}</b><br><small>Touche un objet pour l’acheter ou le porter.</small></div></div>
      <div class="shopgrid">${items.map(it => { const own = p.owned.includes(it.id), on = p.worn.includes(it.id), cur = Game.wornItems(p)[it.at];
        const swap = !on && cur && cur.id !== it.id ? `<span class="swap" aria-hidden="true">⇄ ${cur.e}</span>` : '';
        return `<button class="item ${own ? 'own' : ''} ${on ? 'on' : ''}" data-i="${it.id}" data-at="${it.at}">${swap}<span class="em">${it.e}</span><span class="prix">${own ? (on ? '✅ porté' : '👕 mettre') : (it.star && p.band === 'B' ? '🐷 ' : '🪙 ') + it.prix}</span></button>`; }).join('')}</div>
      ${p.band === 'B' ? `<div class="bank"><div class="pig em">🐷</div><div class="amt">${p.bank} pièces de côté</div><small>Les pièces mises de côté font des petits chaque jour.</small>
        <div class="gain"><button class="btn small" id="bk5" ${p.coins < 5 ? 'disabled' : ''}>Mettre 5 🪙</button><button class="btn small" id="bk20" ${p.coins < 20 ? 'disabled' : ''}>Mettre 20 🪙</button></div></div>` : ''}`;
    pane.querySelectorAll('.item').forEach(b => tap(b, () => {
      const it = items.find(x => x.id === b.dataset.i);
      if (p.owned.includes(it.id)){ Game.wear(p, it, !p.worn.includes(it.id)); Sound.fx('pop'); Sound.say([it.nom]); return this.open(p, 'shop'); }
      const r = Game.buy(p, it);
      if (r === 'ok'){ Sound.fx('coin'); confetti(16); Sound.say([it.nom, SHOP_SAY.bought]); return this.open(p, 'shop'); }
      Sound.fx('ko'); b.style.animation = 'shake .4s'; setTimeout(() => b.style.animation = '', 450);
      Sound.say([it.nom, r === 'star' ? SHOP_SAY.star : SHOP_SAY.poor]);
    }));
    const dep = n => { if (Game.deposit(p, n)){ Sound.fx('coin'); Sound.say([SHOP_SAY.bankIn]); this.open(p, 'shop'); } };
    if ($('bk5')){ tap($('bk5'), () => dep(5)); tap($('bk20'), () => dep(20)); }
    if (!this.saidShop){ this.saidShop = true; Sound.say(p.band === 'B' && !p.bankDay ? [GS.shop, SHOP_SAY.bankIntro] : [GS.shop]); }
  },
  trophy(p, pane){
    pane.innerHTML = `<div class="trophies">${TROPHIES.filter(t => !t.band || t.band === p.band).map(t => `<div class="trophy ${p.trophies.includes(t.id) ? '' : 'miss'}"><span class="em">${t.e}</span><small>${esc(t.nom)}</small></div>`).join('')}</div>`;
  },
};

/* ---------- salle de jeux (rejouer librement aux jeux déjà découverts) ---------- */
const SUBJ = { math:'🔢 Nombres et formes', lire:'📖 Lecture', lang:'💬 Les mots', logic:'🧩 Logique', en:'🇬🇧 Anglais', vie:'🌍 Découvrir le monde', argent:'🪙 Argent et stand', trace:'✍️ Tracer' };
const Games = {
  open(p){
    setTheme(p.theme);
    const open = new Set(Game.unlocked(p).map(s => s.id));
    let h = '';
    Object.keys(SUBJ).forEach(sj => {
      const list = SKILL_LIST.filter(s => s.band === p.band && s.subj === sj && !p.settings.off.includes(sj));
      if (!list.length) return;
      h += `<div class="subj-h">${SUBJ[sj]}</div><div class="games">${list.map(s => { const k = p.skills[s.id], ok = open.has(s.id);
        return `<button class="game ${ok ? '' : 'lock'}" data-s="${s.id}"><span class="em">${ok ? s.icon : '🔒'}</span><small>${esc(s.name)}</small><span class="lv">${k && k.m ? '🏅' : ''}${'⭐'.repeat(k ? k.lvl : 0)}</span></button>`; }).join('')}</div>`;
    });
    $('scr-games').innerHTML = `<div class="topbar"><button class="round" id="g-back" aria-label="Retour">⬅</button><span class="chip">🎮 Salle de jeux</span><span class="sp"></span></div><div class="pane">${h}</div>`;
    tap($('g-back'), () => { Sound.fx('tap'); Sound.stop(); renderMap(p); });
    $('scr-games').querySelectorAll('.game').forEach(b => tap(b, () => {
      const id = b.dataset.s;
      if (!open.has(id)){ Sound.fx('ko'); Sound.say(GS.locked); return; }
      Sound.fx('tap');
      const n = Math.max(3, p.settings.actsPerMission - 1);
      Play.start(p, { id: 'free-' + id, z: Game.node(p, Math.min(p.pos, Game.path(p).length - 1)).z, kind: 'm', sk: [id] }, { free: true, skills: Array.from({ length: n }, () => id) });
    }));
    show('scr-games');
    if (!this.said){ this.said = true; Sound.say(GS.free); }
  },
};

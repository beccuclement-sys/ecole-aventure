/* ═════════════════════════════════════════════════════════════
   DÉMARRAGE + AUTO-TESTS (EA.runTests())
   ═════════════════════════════════════════════════════════════ */
function boot(){
  /* Si le fichier a été enveloppé dans une autre page (copie brute d'un artefact), les réglages d'installation
     (manifeste, icône, mode « application ») se retrouvent hors de <head>, où le téléphone ne les lit pas : on les y remet. */
  try { document.querySelectorAll('body link[rel="manifest"], body link[rel="apple-touch-icon"], body meta[name^="apple-mobile-web-app"], body meta[name="mobile-web-app-capable"], body meta[name="theme-color"]').forEach(n => document.head.appendChild(n)); } catch(e){}
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('dblclick', e => e.preventDefault());
  if (!S.sync.url && defaultSyncUrl()) S.sync.on = S.sync.on !== false;
  renderHome();
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
  } catch(e){}
  setTimeout(() => Sync.run('ouverture'), 1500);
}

EA.runTests = function(){
  const R = [], T = (name, fn) => { try { fn(); R.push(['OK', name]); } catch(e){ R.push(['FAIL', name + ' — ' + e.message]); } };
  const assert = (c, m) => { if (!c) throw new Error(m || 'assertion'); };
  const keepS = JSON.stringify(S), keepOff = EA.debug.dayOffset;
  const mk = id => newProfile(FAMILY.find(f => f.id === id));
  try {
    T('niveau : 3 réussites de suite font monter, 2 erreurs font descendre', () => {
      const p = mk('bas'); for (let i = 0; i < 3; i++) Engine.record(p, 'b_denombrer', true, 's' + i, 1);
      assert(p.skills.b_denombrer.lvl === 2, 'niveau ' + p.skills.b_denombrer.lvl);
      Engine.record(p, 'b_denombrer', false, 'x', 2); Engine.record(p, 'b_denombrer', false, 'y', 2);
      assert(p.skills.b_denombrer.lvl === 1, 'ne redescend pas');
    });
    T('maîtrise : 5/6 mais sur un seul jour ne suffit pas ; sur deux jours oui', () => {
      const p = mk('bas');
      for (let i = 0; i < 6; i++) Engine.record(p, 'b_nombres', true, 'a' + i, 2);
      assert(!p.skills.b_nombres.m, 'maîtrisé en un seul jour');
      EA.debug.dayOffset += 1; Engine.record(p, 'b_nombres', true, 'b', 2);
      assert(p.skills.b_nombres.m === 1, 'pas maîtrisé après deux jours');
    });
    T('révisions espacées : une compétence réussie revient plus tard', () => {
      const p = mk('ami'); Engine.record(p, 'a_couleurs', true, 'c', 1); Engine.closeMission(p, [{ skill:'a_couleurs', ok:true }]);
      assert(p.skills.a_couleurs.due > dayKey(), 'pas de date de révision');
      assert(!Engine.dueSkills(p).includes('a_couleurs'), 'révision due trop tôt');
      EA.debug.dayOffset += 2; assert(Engine.dueSkills(p).includes('a_couleurs'), 'révision jamais due');
    });
    T('mission : bon nombre d’exercices, compétences autorisées seulement', () => {
      const p = mk('ami'); const plan = Game.plan(p, Game.node(p, 0));
      assert(plan.length === p.settings.actsPerMission, plan.length + ' exercices');
      plan.forEach(id => assert(SKILLS[id] && SKILLS[id].band === 'A', id));
      p.settings.off = ['math']; Game.plan(p, Game.node(p, 2)).forEach(id => assert(SKILLS[id].subj !== 'math', 'matière désactivée proposée'));
    });
    T('pas deux fois le même exercice dans une mission', () => {
      const p = mk('bas'), seen = new Set();
      for (let i = 0; i < 8; i++){ const a = Engine.make(p, 'b_denombrer', { avoid: seen }); assert(!seen.has(a.sig), 'doublon ' + a.sig); seen.add(a.sig); }
    });
    T('récompenses : étoiles, pièces, carte, avancée sur le chemin', () => {
      const p = mk('ami'), n0 = Game.node(p, 0), out = Game.complete(p, n0, { ok: 4, total: 4, ms: 1000 });
      assert(out.stars === 3 && p.coins > 0 && p.pos === 1 && Object.keys(p.cards).length === 1, JSON.stringify(out));
      const again = Game.complete(p, n0, { ok: 1, total: 4, ms: 1000 });
      assert(p.pos === 1 && p.nodes[n0.id].stars === 3, 'rejouer ne doit ni avancer ni faire perdre des étoiles');
    });
    T('jeu libre : ne touche pas au chemin', () => {
      const p = mk('bas'); Game.complete(p, { id:'free-x', z:0, kind:'m', sk:['b_lettres'] }, { ok: 3, total: 3, free: true });
      assert(p.pos === 0 && !p.nodes['free-x'], 'le jeu libre a modifié le chemin');
    });
    T('fin de pays : le bébé dinosaure est gagné une seule fois', () => {
      const p = mk('bas'), path = Game.path(p), bi = path.findIndex(n => n.kind === 'boss');
      for (let i = 0; i < bi; i++) Game.complete(p, path[i], { ok: 6, total: 6 });
      const o = Game.complete(p, path[bi], { ok: 8, total: 8 });
      assert(o.events.some(e => e.t === 'prize'), 'pas de bébé'); assert(Game.zoneDone(p, 0), 'pays non terminé');
      assert(!Game.complete(p, path[bi], { ok: 8, total: 8 }).events.some(e => e.t === 'prize'), 'bébé gagné deux fois');
    });
    T('cadeau du jour : une fois par jour, série de jours, un oubli pardonné', () => {
      const p = mk('ami'); assert(Game.daily(p) && !Game.daily(p), 'cadeau en double');
      EA.debug.dayOffset += 1; assert(Game.daily(p).streak === 2, 'série');
      EA.debug.dayOffset += 2; assert(Game.daily(p).streak === 3, 'oubli non pardonné');
      EA.debug.dayOffset += 3; assert(Game.daily(p).streak === 1, 'série non remise à 1');
    });
    T('boutique et tirelire', () => {
      const p = mk('bas'); p.coins = 100; const it = SHOP.bas[0];
      assert(Game.buy(p, it) === 'ok' && p.owned.includes(it.id) && p.worn.includes(it.id) && p.coins === 100 - it.prix, 'achat');
      assert(Game.buy(p, SHOP.bas.find(x => x.star)) === 'star', 'trésor acheté sans tirelire');
      assert(Game.deposit(p, 20) === 20 && p.bank === 20, 'dépôt'); EA.debug.dayOffset += 1; p.bankDay = addDays(dayKey(), -1);
      const g = Game.daily(p); assert(g.grow >= 1 && p.bank > 20, 'la tirelire ne grandit pas');
    });
    T('équipements : un seul objet par emplacement, dessiné dans la mascotte', () => {
      ['ami', 'bas'].forEach(id => {
        const p = mk(id), slots = ['head', 'eyes', 'neck', 'hand', 'back'];
        assert(SHOP[id].every(it => slots.includes(it.at)), 'emplacement inconnu');
        SHOP[id].forEach(it => { p.owned.push(it.id); Game.wear(p, it, true); });
        const by = Game.wornItems(p); assert(Object.keys(by).length === p.worn.length && p.worn.length <= 5, 'deux objets au même emplacement');
        p.worn.push(SHOP[id].find(it => it.at === 'head' && it.id !== by.head.id).id);      // comme après une synchronisation
        const h = mascotHtml(p, 'happy'), n = (h.match(/class="acc /g) || []).length;
        assert(n === Object.keys(Game.wornItems(p)).length, 'objets dessinés en trop : ' + n);
        assert(h.indexOf('class="acc acc-back') < h.indexOf('<ellipse cx="100" cy="1'), 'objet de dos devant le corps');
      });
    });
    T('ranger dans l’ordre : les pièces ne sont jamais déjà rangées', () => {
      SKILL_LIST.forEach(sk => { const p = mk(sk.band === 'A' ? 'ami' : 'bas'); [1, 2, 3].forEach(L => { for (let n = 0; n < 15; n++){
        const a = sk.gen(L, p); if (!a || a.type !== 'order') return;
        const t = mixTokens(a.tokens, a.answer, x => x.k);
        assert(t.length === a.answer.length && t.some((x, i) => x.k !== a.answer[i]), 'déjà dans le bon ordre : ' + sk.id);
      } }); });
    });
    T('cartes : chacune apprend quelque chose, et pas seulement des animaux', () => {
      ['ami', 'bas'].forEach(id => {
        const p = mk(id), all = Game.allCards(p);
        assert(all.length >= 49, id + ' : trop peu de cartes (' + all.length + ')');
        all.forEach(c => { assert(c.w && c.w.e && c.w.nom, 'carte sans image ou sans nom : ' + c.id); assert(c.fact && /[.!?]$/.test(c.fact), 'carte sans phrase à apprendre : ' + c.id); });
        assert(all.filter(c => !(c.w.tags || []).includes('animal')).length >= 14, id + ' : presque que des animaux');
      });
      const st = JSON.parse(JSON.stringify(newState())); st.profiles.forEach(x => { delete x.settings.arcV; }); st.profiles[0].settings.arcade = 3; st.profiles[1].settings.arcade = 2;
      const m = migrate(st); assert(m.profiles[0].settings.arcade === 5, 'jeton d’arcade : ancien réglage non espacé'); assert(m.profiles[1].settings.arcade === 2, 'jeton d’arcade : réglage choisi par le parent écrasé');
    });
    T('synchronisation : fusion sans perte entre deux appareils', () => {
      const A = newState(), B = newState(); A.deviceId = 'dA'; B.deviceId = 'dB';
      const keepDev = S; S = A; const pa = A.profiles[1]; Game.complete(pa, Game.node(pa, 0), { ok: 6, total: 6 }); Engine.record(pa, 'b_lettres', true, 'z', 1); touch(pa);
      S = B; const pb = B.profiles[1]; pb.coins = 40; Game.buy(pb, SHOP.bas[0]); pb.cards['0:tortue'] = 2; touch(pb);
      const M = mergeStates(A, JSON.parse(JSON.stringify(B))), pm = M.profiles[1]; S = keepDev;
      assert(pm.pos === 1 && pm.nodes['0-0'].stars === 3, 'progression perdue');
      assert(pm.owned.includes(SHOP.bas[0].id) && pm.cards['0:tortue'] === 2, 'achats ou cartes perdus');
      assert(pm.skills.b_lettres && pm.skills.b_lettres.n === 1, 'compétence perdue');
      assert(pm.coins === pa.coins + (40 - SHOP.bas[0].prix), 'pièces : ' + pm.coins + ' au lieu de ' + (pa.coins + 40 - SHOP.bas[0].prix));
    });
    T('arcade : un jeton tous les 5 exercices réussis, un seul jeton à la fois, une partie par jeton', () => {
      const p = mk('ami'); assert(!Arc.canPlay(p) && Arc.blocked(p) === 'none', 'jeton au départ');
      assert(p.settings.arcade === 5, 'réglage par défaut : un jeton tous les 5 exercices');
      assert(!Arc.earn(p) && !Arc.earn(p) && !Arc.earn(p) && !Arc.earn(p) && Arc.earn(p) && p.arc.tok === 1 && p.arc.prog === 0, 'pas de jeton après 5 réussites');
      for (let i = 0; i < 30; i++) Arc.earn(p); assert(p.arc.tok === 1, 'plus d’un jeton en poche : ' + p.arc.tok);
      assert(Arc.spend(p) && p.arc.tok === 0 && !Arc.canPlay(p) && !Arc.spend(p), 'on a pu rejouer sans nouveau jeton');
      p.arc.tok = 3; assert(Arc.st(p).tok === 1, 'anciens jetons en réserve non ramenés à un');
      p.settings.arcDay = 1; assert(Arc.blocked(p) === 'day' && !Arc.spend(p), 'limite par jour non respectée');
      EA.debug.dayOffset += 1; assert(Arc.canPlay(p) && Arc.spend(p) && Arc.playedToday(p) === 1, 'le lendemain, on doit pouvoir rejouer');
      p.settings.arcDay = 0; p.settings.arcade = 0; assert(!Arc.earn(p) && Arc.blocked(p) === 'off', 'jeux désactivés mais jouables');
      const q = mk('ami'), tour = []; for (let i = 0; i < 8; i++){ q.arc.tok = 1; const avant = Arc.next(q), g = Arc.take(q); assert(g && g === avant, 'le jeu lancé n’est pas celui annoncé'); tour.push(g); }
      assert(new Set(tour.slice(0, 4)).size === 4 && tour.slice(4).join() === tour.slice(0, 4).join(), 'les jeux ne passent pas à tour de rôle : ' + tour.join());
      assert(Arc.take(q) === '' && Arc.next(q) === tour[0], 'sans jeton, le tour ne doit pas avancer');
      assert(!Arcade.choose && !document.querySelector('.arc-pick'), 'l’enfant ne doit pas choisir son jeu');
    });
    T('idées des parents : notées, fusionnées entre appareils, texte pour le carnet', () => {
      const keep = S.ideas; S.ideas = [];
      try {
        assert(!Ideas.add('   ', '') && Ideas.add('La voix  va trop vite', 'bas') && Ideas.add('Un jeu sur les jours', ''), 'ajout');
        assert(Ideas.pending().length === 2 && Ideas.text(Ideas.pending()) === '• [Basile] La voix va trop vite\n• Un jeu sur les jours', Ideas.text(Ideas.pending()));
        const autre = [{ id: 'iz', t: 'Depuis la tablette', w: '', d: 5, m: 5, s: 0 }, Object.assign({}, S.ideas[0], { x: 1, m: S.ideas[0].m + 10 })];
        const m = Ideas.merge(S.ideas, autre); assert(m.length === 3 && m.filter(i => !i.x).length === 2 && m[0].id === 'iz', 'fusion : ' + JSON.stringify(m));
        Ideas.markSent(Ideas.pending()); assert(!Ideas.pending().length && Ideas.list().length === 2, 'envoi');
        Ideas.remove(S.ideas[0].id); assert(Ideas.list().length === 1, 'suppression');
        assert(mergeStates(newState(), { v: 4, profiles: newState().profiles, ideas: autre.slice(0, 1) }).ideas.length === 1, 'les idées doivent suivre la synchronisation');
      } finally { S.ideas = keep; save(); }
    });
    T('arcade : quatre jeux, manches valides, record et niveau par jeu', () => {
      assert(ARC_GAME_IDS.length === 4 && ARC_GAME_IDS.every(id => ARC_UI[id] && ARC_UI[id].start && ARC_UI[id].tick && ARC_UI[id].auto), 'un jeu d’arcade est incomplet');
      FAMILY.forEach(f => { const p = mk(f.id); Arc.st(p); for (let L = 1; L <= 3; L++){ p.arc.g.catch.lvl = L; let prev = null; for (let i = 0; i < 40; i++){ const r = Arc.round(p, prev);
        assert(ARC_MODES[r.mode].band === p.band, 'manche d’un autre âge'); assert(r.goods.length && r.bads.length >= 2, 'manche vide ' + r.sig);
        const gk = new Set(r.goods.map(o => o.k)); r.bads.forEach(o => assert(!gk.has(o.k), 'piège = cible ' + r.sig));
        r.say.forEach(x => assert(Sound.has(x) || !Object.keys(AUDIO_PACK).length, 'consigne non enregistrée : ' + clipText(x)));
        if (r.mode === 'forme' && new Set(r.goods.map(o => o.h)).size > 1){ assert(r.label && r.label.includes('#ffffff'), 'forme : le modèle doit être sans couleur'); r.goods.forEach(o => assert(o.h !== r.label, 'forme : modèle de la couleur d’un objet')); ARC_COLORS.forEach(c => assert(!r.label.includes(c.hex), 'forme : modèle coloré')); }
        if (prev) assert(r.mode !== prev.mode, 'deux manches du même genre à la suite'); prev = r; } }
        ARC_GAME_IDS.forEach(id => { for (let L = 1; L <= 3; L++){ p.arc.g[id].lvl = L; const T = Arc.tuning(p, id); assert(T.secs >= 25 && T.secs <= 60, 'durée ' + id); } }); });
      const p = mk('bas'), c0 = p.coins, r1 = Arc.finish(p, 'catch', 12, 0, 13);
      assert(r1.record && r1.best === 12 && r1.stars === 3 && p.coins === c0 + 4 && p.arc.g.catch.lvl === 2 && p.arc.plays === 1, JSON.stringify(r1));
      const r2 = Arc.finish(p, 'catch', 2, 6, 14); assert(!r2.record && r2.best === 12 && r2.stars === 0 && p.arc.g.catch.lvl === 1, JSON.stringify(r2));
      const r3 = Arc.finish(p, 'simon', 5, 1, 6); assert(r3.record && r3.best === 5 && r3.coins === 5 && p.arc.g.simon.best === 5 && p.arc.g.catch.best === 12, 'records mélangés entre jeux');
    });
    T('pré-lecteur : aucune réponse à lire pour Amicie', () => {
      const p = mk('ami'), strip = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, '').replace(/\p{Extended_Pictographic}|️|‍/gu, '').trim();
      SKILL_LIST.filter(s => s.band === 'A').forEach(s => { for (let L = 1; L <= 3; L++) for (let i = 0; i < 25; i++){ const a = s.gen(L, p); if (a.reading) continue; (a.opts || []).forEach(o => assert(!/[a-zA-Zàâäéèêëîïôöùûüç]{3,}/.test(strip(o.h)), s.id + ' : « ' + strip(o.h) + ' »')); } });
    });
    T('voix : toutes les phrases des exercices sont enregistrées', () => {
      if (!Object.keys(AUDIO_PACK).length) return;
      const miss = new Set(), chk = x => says(x).forEach(t => { if (!Sound.has(t)) miss.add(clipText(t)); });
      FAMILY.forEach(f => { const p = mk(f.id); SKILL_LIST.filter(s => s.band === f.band).forEach(s => { chk(s.intro); for (let L = 1; L <= 3; L++) for (let i = 0; i < 40; i++){ const a = s.gen(L, p); chk(a.say); chk(a.repeat); if (a.hint) chk(a.hint.say); if (a.done) chk(a.done.say); (a.opts || []).forEach(o => chk(o.say)); (a.items || []).forEach(o => chk(o.say)); (a.pairs || []).forEach(o => chk(o.say)); chk(a.countSay); chk(a.tooMany); chk(a.tooFew); if (a.ask) chk(a.ask.say); } }); });
      SPEECH_STATIC.forEach(chk);
      assert(!miss.size, miss.size + ' phrase(s) sans enregistrement : ' + [...miss].slice(0, 5).join(' | '));
    });
  } finally { S = migrate(JSON.parse(keepS)); EA.debug.dayOffset = keepOff; }
  return R;
};
if (IS_BROWSER){ if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot(); }

/* ═════════════════════════════════════════════════════════════
   MOTEUR PÉDAGOGIQUE (sans DOM)
   — Difficulté adaptative : 3 réussites de suite au premier essai → niveau
     suivant ; 2 erreurs de suite → niveau précédent. L'erreur n'est jamais
     punie (indice → nouvel essai → on montre la réponse).
   — Répétition espacée (Leitner) : une compétence réussie revient à J+1,
     J+3, J+7, J+14 ; chaque mission mêle ~70 % de nouveau et ~30 % de révisions.
   — Maîtrise : au moins 5 réussites sur les 6 derniers essais, sur 2 jours
     différents au moins, et pas seulement au niveau 1.
   — Variation : jamais deux fois le même exercice (même « signature ») le même jour.
   ═════════════════════════════════════════════════════════════ */
const LEITNER = [1, 1, 3, 7, 14];
const Engine = EA.Engine = {
  st(p, id){
    if (!p.skills[id]) p.skills[id] = { lvl:1, box:0, due:'', h:[], okRun:0, koRun:0, m:0, n:0, intro:0, seen:{}, mt:0 };
    return p.skills[id];
  },
  known: (p, id) => !!(p.skills[id] && p.skills[id].n > 0),
  skillsOf: p => SKILL_LIST.filter(s => s.band === p.band),
  allowed(p, id){ const s = SKILLS[id]; return !!s && s.band === p.band && !p.settings.off.includes(s.subj); },

  /* fabrique un exercice (en évitant ce qui a déjà été vu aujourd'hui) */
  make(p, id, opt){
    opt = opt || {};
    const sk = SKILLS[id], k = this.st(p, id), today = dayKey();
    const lvl = clamp((opt.level || k.lvl) - (opt.easy ? 1 : 0), 1, 3);
    let a = null;
    for (let i = 0; i < 10; i++){
      a = sk.gen(lvl, p);
      if (k.seen[a.sig] !== today && !(opt.avoid && opt.avoid.has(a.sig))) break;
    }
    a.skill = id; a.lvl = lvl; a.subj = sk.subj;
    return a;
  },

  /* enregistre une tentative (ok = réussi du premier coup) */
  record(p, id, ok, sigv, lvl){
    const k = this.st(p, id), today = dayKey();
    k.n++; k.mt = now();
    k.h.push({ d: today, ok: ok ? 1 : 0, l: lvl || k.lvl }); if (k.h.length > 12) k.h.shift();
    if (sigv) k.seen[sigv] = today;
    const sigs = Object.keys(k.seen);
    if (sigs.length > 60) sigs.forEach(s => { if (k.seen[s] !== today) delete k.seen[s]; });
    if (ok){ k.okRun++; k.koRun = 0; if (k.okRun >= 3 && k.lvl < 3){ k.lvl++; k.okRun = 0; } }
    else   { k.koRun++; k.okRun = 0; if (k.koRun >= 2 && k.lvl > 1){ k.lvl--; k.koRun = 0; } }
    const was = k.m;
    k.m = this.isMastered(k) ? 1 : (k.m && this.stillOk(k) ? 1 : 0);
    p.stats.acts++; if (ok) p.stats.ok++;
    const d = p.stats.days[today] = p.stats.days[today] || { m:0, a:0, ok:0, ms:0 };
    d.a++; if (ok) d.ok++;
    return { newlyMastered: !was && !!k.m, level: k.lvl };
  },
  isMastered(k){
    const last = k.h.slice(-6);
    if (last.length < 6) return false;
    if (last.filter(x => x.ok).length < 5) return false;
    if (uniq(last.map(x => x.d)).length < 2) return false;
    return last.some(x => x.l >= 2);
  },
  stillOk(k){ const last = k.h.slice(-6); return last.filter(x => x.ok).length >= 4; },

  /* fin de mission : avance ou recule chaque compétence dans les boîtes de révision */
  closeMission(p, results){
    const today = dayKey(), by = {};
    results.forEach(r => { (by[r.skill] = by[r.skill] || []).push(r.ok); });
    Object.keys(by).forEach(id => {
      const k = this.st(p, id), okRate = by[id].filter(Boolean).length / by[id].length;
      if (okRate >= 0.6) k.box = Math.min(4, k.box + (k.due && k.due > today ? 0 : 1));
      else k.box = Math.max(0, k.box - 1);
      k.due = addDays(today, okRate >= 0.6 ? LEITNER[k.box] : 1);
    });
  },
  dueSkills(p){
    const today = dayKey();
    return this.skillsOf(p).filter(s => this.allowed(p, s.id) && this.known(p, s.id) && p.skills[s.id].due && p.skills[s.id].due <= today)
      .sort((a, b) => p.skills[a.id].due < p.skills[b.id].due ? -1 : 1).map(s => s.id);
  },

  /* compose une mission : liste d'identifiants de compétences (puis exercices fabriqués un à un) */
  plan(p, focus, n){
    focus = focus.filter(id => this.allowed(p, id));
    const seen = this.skillsOf(p).filter(s => this.allowed(p, s.id) && this.known(p, s.id) && !focus.includes(s.id)).map(s => s.id);
    if (!focus.length) focus = seen.length ? sample(seen, Math.min(3, seen.length)) : this.skillsOf(p).filter(s => this.allowed(p, s.id)).slice(0, 2).map(s => s.id);
    const nRev = seen.length ? Math.max(1, Math.round(n * 0.3)) : 0, nNew = n - nRev;
    const due = this.dueSkills(p).filter(id => !focus.includes(id));
    const older = shuffle(seen.filter(id => !due.includes(id))).sort((a, b) => (p.skills[a].mt || 0) - (p.skills[b].mt || 0));
    const rev = due.concat(older).slice(0, nRev);
    const news = []; for (let i = 0; i < nNew; i++) news.push(focus[i % focus.length]);
    while (rev.length < nRev) news.push(focus[news.length % focus.length]), rev.length++;
    // entrelacement : on commence par le nouveau (attention fraîche), les révisions au milieu
    const out = news.slice(), r = rev.filter(Boolean);
    r.forEach((id, i) => out.splice(Math.min(out.length, 1 + i * 2), 0, id));
    // pas deux fois de suite la même compétence quand on peut l'éviter
    for (let i = 1; i < out.length; i++) if (out[i] === out[i - 1]){
      const j = out.findIndex((x, t) => t > i && x !== out[i] && (t + 1 >= out.length || out[t + 1] !== out[i]));
      if (j > 0) [out[i], out[j]] = [out[j], out[i]];
    }
    return out.slice(0, n);
  },

  /* résumé pour le tableau de bord */
  summary(p){
    const ks = this.skillsOf(p).map(s => ({ s, k: p.skills[s.id] }));
    const today = dayKey();
    return {
      total: ks.length,
      mastered: ks.filter(x => x.k && x.k.m).length,
      started: ks.filter(x => x.k && x.k.n > 0 && !x.k.m).length,
      due: ks.filter(x => x.k && x.k.n > 0 && x.k.due && x.k.due <= today).length,
      hard: ks.filter(x => x.k && x.k.n >= 4 && x.k.h.slice(-6).filter(h => h.ok).length <= x.k.h.slice(-6).length / 2).map(x => x.s),
    };
  },
  rate: k => k && k.h.length ? Math.round(100 * k.h.filter(x => x.ok).length / k.h.length) : null,
};

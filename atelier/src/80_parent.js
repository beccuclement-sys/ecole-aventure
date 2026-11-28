/* ═════════════════════════════════════════════════════════════
   ESPACE PARENTS : suivi, réglages, outils (sauvegarde, synchro, voix)
   ═════════════════════════════════════════════════════════════ */
const Parent = {
  tab: 'suivi', who: 'ami',
  open(){
    Sound.stop(); setTheme('');
    const a = rndInt(6, 9), b = rndInt(4, 8); let typed = '';
    $('scr-parent').innerHTML = `<div class="topbar"><button class="round" id="pa-back">⬅</button><b>Espace parents</b><span class="sp"></span></div>
      <div class="gate"><div>Pour entrer, répondez :</div><div class="q">${a} + ${b} = <span id="pa-ans">?</span></div>
      <div class="keys">${[1,2,3,4,5,6,7,8,9,'⌫',0,'✔'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div></div>`;
    tap($('pa-back'), () => renderHome());
    $('scr-parent').querySelectorAll('.keys button').forEach(k => tap(k, () => {
      const v = k.dataset.k;
      if (v === '⌫') typed = typed.slice(0, -1); else if (v === '✔'){ if (Number(typed) === a + b) return this.render(); typed = ''; toast('Ce n’est pas ça.'); } else if (typed.length < 3) typed += v;
      $('pa-ans').textContent = typed || '?';
      if (Number(typed) === a + b) this.render();
    }));
    show('scr-parent');
  },
  render(){
    const tabs = [['suivi', '📈 Suivi'], ['reglages', '⚙️ Réglages'], ['idees', '💡 Idées'], ['outils', '🧰 Outils']];
    $('scr-parent').innerHTML = `<div class="topbar"><button class="round" id="pa-back">⬅</button><b>Espace parents</b><span class="sp"></span><span style="font-size:12px;color:#8c88a3">v${APP_VERSION}</span></div>
      <div class="tabs">${tabs.map(t => `<button class="tab ${t[0] === this.tab ? 'on' : ''}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div><div class="pane" id="pa-pane"></div>`;
    tap($('pa-back'), () => renderHome());
    $('scr-parent').querySelectorAll('.tab').forEach(b => tap(b, () => { this.tab = b.dataset.t; this.render(); }));
    this[this.tab]($('pa-pane'));
    show('scr-parent');
  },
  whoBar(){ return `<div class="tabs" style="padding:0 0 10px">${S.profiles.map(p => `<button class="tab ${p.id === this.who ? 'on' : ''}" data-w="${p.id}">${mascotFace(p.theme)} ${esc(p.name)} (${ageOf(p.birth)} ans)</button>`).join('')}</div>`; },
  bindWho(pane){ pane.querySelectorAll('[data-w]').forEach(b => tap(b, () => { this.who = b.dataset.w; this.render(); })); },

  /* idées d'amélioration pour Claude : on note ici, puis un bouton les copie et ouvre le carnet d'idées */
  ideaWho: '',
  idees(pane){
    const list = Ideas.list().slice().reverse(), pend = Ideas.pending(), d = t => { const x = new Date(t); return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2); };
    const whos = [['', 'Les deux']].concat(FAMILY.map(f => [f.id, f.name]));
    pane.innerHTML = `<div class="pbox"><h3>Une idée pour améliorer l’application ?</h3>
        <p style="color:#6b6688;font-size:13px">Notez-la ici, même sans réseau : elle est gardée sur l’appareil et suit la synchronisation. Le bouton « Envoyer à Claude » la transmet ensuite à votre carnet d’idées.</p>
        <textarea class="io idea" id="id-txt" placeholder="Exemple : la voix va trop vite sur les syllabes ; ajouter un jeu sur les jours de la semaine…"></textarea>
        <div class="prow" style="border-top:0"><span style="font-size:13px;color:#6b6688">Pour :</span>${whos.map(w => `<button class="pbtn ${this.ideaWho === w[0] ? '' : 'light'}" data-iw="${w[0]}">${esc(w[1])}</button>`).join('')}<span style="flex:1"></span><button class="pbtn" id="id-add">Noter</button></div></div>
      <div class="pbox"><h3>Idées notées (${list.length})</h3>
        ${list.length ? list.map(i => `<div class="idea-row"><div><b>${i.w ? esc(FAMILY.find(f => f.id === i.w).name) + ' · ' : ''}</b>${esc(i.t)}<small>${d(i.d)} · ${i.s ? 'envoyée le ' + d(i.s) : 'à envoyer'}</small></div><button class="pbtn light" data-idel="${i.id}" aria-label="Supprimer">✕</button></div>`).join('') : '<p style="color:#6b6688">Aucune idée notée pour l’instant.</p>'}
        <div class="prow"><button class="pbtn" id="id-send" ${pend.length || S.flags.length ? '' : 'disabled style="opacity:.45"'}>📤 Envoyer à Claude${pend.length ? ' (' + pend.length + ')' : ''}</button><a class="pbtn light" href="${IDEAS_PAGE}" target="_blank" rel="noopener" style="text-decoration:none">Ouvrir mon carnet</a></div>
        <p style="color:#6b6688;font-size:13px">« Envoyer à Claude » copie vos idées${S.flags.length ? ' et les ' + S.flags.length + ' phrase(s) signalée(s) comme mal prononcée(s)' : ''}, puis ouvre le carnet : appuyez longuement dans le champ, « Coller », puis « Envoyer ». Les réponses de Claude se lisent dans le carnet.</p>
        <textarea class="io" id="id-out" readonly style="display:none"></textarea></div>`;
    pane.querySelectorAll('[data-iw]').forEach(b => tap(b, () => { const v = $('id-txt').value; this.ideaWho = b.dataset.iw; this.render(); $('id-txt').value = v; }));
    tap($('id-add'), () => { if (!Ideas.add($('id-txt').value, this.ideaWho)){ toast('Écrivez d’abord votre idée.'); return; } toast('Idée notée.'); this.render(); });
    pane.querySelectorAll('[data-idel]').forEach(b => tap(b, () => { Ideas.remove(b.dataset.idel); this.render(); }));
    tap($('id-send'), () => {
      const typed = $('id-txt').value.trim(); if (typed) Ideas.add(typed, this.ideaWho);
      const pending = Ideas.pending(); if (!pending.length && !S.flags.length){ toast('Rien à envoyer.'); return; }
      let text = Ideas.text(pending);
      if (S.flags.length) text += (text ? '\n' : '') + '• [Voix] Phrases mal prononcées à réenregistrer : ' + S.flags.join(' | ');
      const done = ok => { Ideas.markSent(pending); this.render(); const o = $('id-out'); if (!ok && o){ o.style.display = ''; o.value = text; o.select(); } toast(ok ? 'Idées copiées. Collez-les dans le carnet.' : 'Copiez le texte affiché, puis collez-le dans le carnet.', 5000); };
      let p = null; try { p = navigator.clipboard && navigator.clipboard.writeText(text); } catch(e){}
      try { window.open(IDEAS_PAGE, '_blank', 'noopener'); } catch(e){}
      if (p && p.then) p.then(() => done(true), () => done(false)); else done(false);
    });
  },

  suivi(pane){
    const p = profileById(this.who), sm = Engine.summary(p), today = dayKey();
    const days = []; for (let i = 13; i >= 0; i--){ const d = addDays(today, -i); days.push(p.stats.days[d] || { m:0, a:0, ok:0, ms:0 }); }
    const maxA = Math.max(1, ...days.map(d => d.a)), played = Object.keys(p.stats.days).length;
    const rate = p.stats.acts ? Math.round(100 * p.stats.ok / p.stats.acts) : null;
    const path = Game.path(p), zi = Game.node(p, p.pos).z;
    let rows = '';
    Object.keys(SUBJ).forEach(sj => {
      const list = SKILL_LIST.filter(s => s.band === p.band && s.subj === sj); if (!list.length) return;
      rows += `<h4>${SUBJ[sj]}</h4>`;
      list.forEach(s => {
        const k = p.skills[s.id], r = Engine.rate(k), last = k ? k.h.slice(-6) : [], lastOk = last.filter(h => h.ok).length;
        const tag = !k || !k.n ? '<span class="tag n">pas encore vu</span>' : k.m ? '<span class="tag m">maîtrisé</span>' : (last.length >= 4 && lastOk <= last.length / 2) ? '<span class="tag h">à accompagner</span>' : '<span class="tag">en cours</span>';
        rows += `<div class="skrow"><span>${s.icon}</span><span class="nm">${esc(s.name)}${k && k.n ? ` <small style="color:#8c88a3">· niveau ${k.lvl}/3 · ${k.n} essais</small>` : ''}</span><span class="bar2"><i style="width:${r === null ? 0 : r}%"></i></span>${tag}${k && k.n ? `<button class="pbtn light" data-reset="${s.id}" title="Remettre à zéro">↺</button>` : ''}</div>`;
      });
    });
    const hard = sm.hard.map(s => `<li><b>${esc(s.name)}</b> : à refaire ensemble, avec de vrais objets si possible.</li>`).join('');
    pane.innerHTML = this.whoBar() + `<div class="pbox"><h3>${esc(p.name)} — ${esc(Game.adv(p).title)}</h3>
        <p>Étape ${Math.min(p.pos + 1, path.length)} sur ${path.length} — ${esc(Game.adv(p).zones[zi].name)}${Game.finished(p) ? ' — aventure terminée, missions du jour' : ''}.</p>
        <div class="kpis"><div class="kpi"><b>${p.stats.missions}</b><small>missions</small></div><div class="kpi"><b>${played}</b><small>jours joués</small></div><div class="kpi"><b>${Math.round(p.stats.ms / 60000)} min</b><small>temps de jeu</small></div>
          <div class="kpi"><b>${rate === null ? '–' : rate + ' %'}</b><small>réussi du 1ᵉʳ coup</small></div><div class="kpi"><b>${sm.mastered}/${sm.total}</b><small>savoirs maîtrisés</small></div><div class="kpi"><b>${sm.due}</b><small>révisions prêtes</small></div></div>
        <h4>Activité des 14 derniers jours (exercices par jour)</h4><div class="days">${days.map(d => `<i style="height:${Math.round(100 * d.a / maxA)}%" title="${d.a}"></i>`).join('')}</div>
        ${hard ? `<h4>Points d’attention</h4><ul style="padding-left:18px;line-height:1.5">${hard}</ul>` : ''}</div>
      <div class="pbox"><h3>Détail par savoir</h3><p style="color:#6b6688;font-size:13px">« Maîtrisé » = au moins 5 réussites sur les 6 derniers essais, sur deux jours différents. La cible de difficulté est d’environ 80 % de réussite : un peu d’erreur est normal et utile.</p>${rows}</div>`;
    this.bindWho(pane);
    pane.querySelectorAll('[data-reset]').forEach(b => tap(b, () => {
      const id = b.dataset.reset; if (!confirm('Remettre « ' + SKILLS[id].name + ' » à zéro pour ' + p.name + ' ?')) return;
      p.skills[id] = { lvl:1, box:0, due:'', h:[], okRun:0, koRun:0, m:0, n:0, intro:1, seen:{}, mt: now(), reset: now() }; touch(p); this.render();
    }));
  },

  reglages(pane){
    const p = profileById(this.who), st = p.settings;
    const sel = (id, opts, cur) => `<select id="${id}">${opts.map(o => `<option value="${o[0]}" ${String(o[0]) === String(cur) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>`;
    pane.innerHTML = this.whoBar() + `<div class="pbox"><h3>Réglages de ${esc(p.name)}</h3>
        <div class="prow"><label>Exercices par mission</label>${sel('st-acts', [3,4,5,6,7,8].map(n => [n, n + ' exercices']), st.actsPerMission)}</div>
        <div class="prow"><label>Proposer une pause après</label>${sel('st-break', [[0, 'jamais'], [2, '2 missions'], [3, '3 missions'], [4, '4 missions'], [6, '6 missions']], st.breakAfter)}</div>
        <div class="prow"><label>Jeu d’arcade (récompense)</label>${sel('st-arc', [[0, 'désactivé'], [2, 'un jeton tous les 2 exercices réussis'], [3, 'un jeton tous les 3 exercices réussis'], [4, 'un jeton tous les 4 exercices réussis'], [5, 'un jeton tous les 5 exercices réussis'], [8, 'un jeton tous les 8 exercices réussis']], st.arcade)}</div>
        <div class="prow"><label>Parties d’arcade par jour</label>${sel('st-arcday', [[0, 'pas de limite'], [1, '1 partie au plus'], [2, '2 parties au plus'], [3, '3 parties au plus'], [5, '5 parties au plus']], st.arcDay)}</div>
        <p style="color:#6b6688;font-size:13px">Un jeton = une seule partie. Quatre jeux passent à tour de rôle (attrape, lumières, course, coucou) : l’enfant ne choisit pas. Prochain jeu : ${ARC_GAMES[Arc.next(p)].nom.toLowerCase()}. Impossible de rejouer sans avoir de nouveau réussi des exercices. Une partie dure environ ${ARC_TIME[p.band]} secondes. Attrape : toucher seulement ce qui est demandé (${p.band === 'A' ? 'couleurs, formes, images, chiffres' : 'nombres, lettres, syllabes, couleurs en anglais'}). Lumières : refaire une suite qui s’allonge (mémoire). Course : changer de couloir pour ramasser les étoiles (anticipation). Coucou : toucher vite les amis, pas l’intrus (réflexes, se retenir). Seuls les exercices réussis du premier coup remplissent la jauge. ${esc(p.name)} : ${Arc.st(p).plays} partie${Arc.st(p).plays > 1 ? 's' : ''} en tout, ${Arc.playedToday(p)} aujourd’hui ; records : ${ARC_GAME_IDS.map(id => ARC_GAMES[id].nom.toLowerCase() + ' ' + Arc.st(p).g[id].best).join(', ')}.</p>
        ${p.band === 'B' ? `<div class="prow"><label>Mots à lire écrits en</label>${sel('st-upper', [[0, 'minuscules (comme les livres)'], [1, 'MAJUSCULES']], st.upper ? 1 : 0)}</div>` : ''}
        <h4>Matières proposées</h4>${Object.keys(SUBJ).filter(sj => SKILL_LIST.some(s => s.band === p.band && s.subj === sj)).map(sj => `<div class="prow"><label><input type="checkbox" data-sj="${sj}" ${st.off.includes(sj) ? '' : 'checked'}> ${SUBJ[sj]}</label></div>`).join('')}
      </div>
      <div class="pbox"><h3>Chemin de l’aventure</h3><p>Étape actuelle : ${Math.min(p.pos + 1, Game.path(p).length)} / ${Game.path(p).length}.</p>
        <div class="prow"><button class="pbtn light" id="st-back">◀ Reculer d’une étape</button><button class="pbtn light" id="st-fwd">Avancer d’une étape ▶</button><button class="pbtn light" id="st-zone">Passer au pays suivant ⏭</button></div>
        <div class="prow"><button class="pbtn warn" id="st-wipe">Recommencer l’aventure de ${esc(p.name)} à zéro</button></div></div>
      <div class="pbox"><h3>Son (tout l’appareil)</h3>
        <div class="prow"><label><input type="checkbox" id="st-voice" ${S.sound.voice ? 'checked' : ''}> Voix</label><label><input type="checkbox" id="st-fx" ${S.sound.fx ? 'checked' : ''}> Bruitages</label><button class="pbtn light" id="st-test">🔊 Tester</button></div>
        <p style="color:#6b6688;font-size:13px">La voix est enregistrée dans l’application : elle est la même sur tous les appareils et fonctionne sans connexion. Sur iPhone, pensez à monter le volume.</p></div>`;
    this.bindWho(pane);
    const on = (id, ev, fn) => { const n = $(id); if (n) n.addEventListener(ev, fn); };
    on('st-acts', 'change', e => { st.actsPerMission = Number(e.target.value); touch(p); });
    on('st-break', 'change', e => { st.breakAfter = Number(e.target.value); touch(p); });
    on('st-arc', 'change', e => { st.arcade = Number(e.target.value); Arc.st(p).prog = 0; touch(p); });
    on('st-arcday', 'change', e => { st.arcDay = Number(e.target.value); touch(p); });
    on('st-upper', 'change', e => { st.upper = e.target.value === '1'; touch(p); });
    pane.querySelectorAll('[data-sj]').forEach(c => c.addEventListener('change', () => { const sj = c.dataset.sj; st.off = st.off.filter(x => x !== sj); if (!c.checked) st.off.push(sj); touch(p); }));
    on('st-voice', 'change', e => { S.sound.voice = e.target.checked; save(); });
    on('st-fx', 'change', e => { S.sound.fx = e.target.checked; save(); });
    on('st-test', 'click', () => { Sound.fx('ok'); Sound.say([GS.hello[p.id]], { force: true }); });
    const move = d => { p.pos = clamp(p.pos + d, 0, Game.path(p).length); touch(p); this.render(); };
    on('st-back', 'click', () => move(-1)); on('st-fwd', 'click', () => move(1));
    on('st-zone', 'click', () => { const path = Game.path(p), z = Game.node(p, p.pos).z; const i = path.findIndex(n => n.z === z + 1); p.pos = i < 0 ? path.length : i; touch(p); this.render(); });
    on('st-wipe', 'click', () => {
      if (!confirm('Effacer toute la progression de ' + p.name + ' (étoiles, pièces, cartes) ? Cette action est définitive.')) return;
      const f = FAMILY.find(x => x.id === p.id), fresh = newProfile(f); fresh.wiped = now(); fresh.settings = p.settings;
      S.profiles[S.profiles.findIndex(x => x.id === p.id)] = fresh; touch(fresh); this.render(); toast('Progression remise à zéro.');
    });
  },

  outils(pane){
    const missing = Object.keys(Sound.missing), nClips = Object.keys(AUDIO_PACK).length;
    pane.innerHTML = `<div class="pbox"><h3>Sauvegarde</h3><p>La progression est enregistrée sur cet appareil. Vous pouvez la copier (texte ci-dessous) pour la garder ou la transférer.</p>
        <div class="prow"><button class="pbtn" id="io-exp">Copier la sauvegarde</button><button class="pbtn light" id="io-imp">Restaurer depuis le texte</button></div><textarea class="io" id="io-txt" placeholder="Le texte de sauvegarde apparaît ici. Pour restaurer : collez-le puis touchez « Restaurer »."></textarea></div>
      <div class="pbox"><h3>Synchronisation entre appareils</h3><p id="sy-st">${esc(Sync.describe())}</p>
        <div class="prow"><label><input type="checkbox" id="sy-on" ${S.sync.on !== false ? 'checked' : ''}> Synchroniser automatiquement au wi-fi</label><button class="pbtn" id="sy-run">Synchroniser maintenant</button></div>
        <div class="prow"><label>Adresse de sauvegarde (laisser vide pour celle de la famille)</label><input type="text" id="sy-url" value="${esc(S.sync.url || '')}" placeholder="https://….json" style="flex:1;min-width:200px"></div></div>
      <div class="pbox"><h3>Voix</h3><p>${nClips} phrases enregistrées dans l’application.${missing.length ? ' <b>' + missing.length + ' phrase(s) dite(s) avec la voix de secours de l’appareil</b> (à me signaler) :' : ' Aucune phrase n’a eu besoin de la voix de secours.'}</p>
        ${missing.length ? `<textarea class="io" readonly>${esc(missing.join('\n'))}</textarea>` : ''}
        <h4>Phrases signalées comme mal prononcées (${S.flags.length})</h4><p style="color:#6b6688;font-size:13px">Pendant une mission : ✕ puis « Signaler la phrase ». Copiez cette liste dans la conversation pour que je les réenregistre.</p>
        ${S.flags.length ? `<textarea class="io" readonly>${esc(S.flags.join('\n'))}</textarea><div class="prow"><button class="pbtn light" id="fl-clear">Vider la liste</button></div>` : ''}</div>
      <div class="pbox"><h3>Vérification</h3><div class="prow"><button class="pbtn light" id="t-run">Lancer les auto-tests</button><span id="t-out"></span></div>
        <p style="color:#6b6688;font-size:13px">École Aventure v${APP_VERSION} · ${SKILL_LIST.filter(s => s.band === 'A').length} jeux pour Amicie, ${SKILL_LIST.filter(s => s.band === 'B').length} pour Basile · stockage ${Store.persistent() ? 'permanent' : 'temporaire (navigation privée ?)'}.</p></div>`;
    tap($('io-exp'), () => { const t = btoa(unescape(encodeURIComponent(JSON.stringify({ v: 4, profiles: S.profiles, flags: S.flags, ideas: S.ideas })))); $('io-txt').value = t; try { navigator.clipboard.writeText(t); toast('Sauvegarde copiée.'); } catch(e){ $('io-txt').select(); } S.parent.lastExport = now(); save(); });
    tap($('io-imp'), () => {
      try { const d = JSON.parse(decodeURIComponent(escape(atob($('io-txt').value.trim())))); if (d.v !== 4) throw 0;
        if (!confirm('Fusionner cette sauvegarde avec la progression de cet appareil ?')) return;
        const keep = { active: null, sync: S.sync, deviceId: S.deviceId, sound: S.sound, parent: S.parent }; S = Object.assign(mergeStates(S, d), keep); save(); toast('Sauvegarde restaurée.'); this.render();
      } catch(e){ toast('Ce texte n’est pas une sauvegarde valide.'); }
    });
    tap($('sy-run'), async () => { $('sy-st').textContent = 'Synchronisation…'; await Sync.run('manuel'); $('sy-st').textContent = Sync.describe(); });
    $('sy-on').addEventListener('change', e => { S.sync.on = e.target.checked; save(); $('sy-st').textContent = Sync.describe(); });
    $('sy-url').addEventListener('change', e => { const u = e.target.value.trim(); if (u && !validSyncUrl(u)){ toast('Adresse invalide (elle doit commencer par https:// et finir par .json).'); return; } S.sync.url = u; save(); $('sy-st').textContent = Sync.describe(); });
    if ($('fl-clear')) tap($('fl-clear'), () => { S.flags = []; save(); this.render(); });
    tap($('t-run'), () => { const r = EA.runTests(); const bad = r.filter(x => x[0] !== 'OK'); $('t-out').textContent = bad.length ? '❌ ' + bad.map(x => x[1]).join(' ; ') : '✅ ' + r.length + ' tests réussis'; });
  },
};

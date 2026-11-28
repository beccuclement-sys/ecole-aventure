/* ═════════════════════════════════════════════════════════════
   SYNCHRONISATION ENTRE APPAREILS (facultative, silencieuse)
   — Hors-ligne d'abord : le jeu ne dépend jamais du réseau.
   — Au wi-fi : lecture de la sauvegarde commune, FUSION sans perte, réécriture.
   — Fusion : pour chaque enfant on garde le meilleur de chaque appareil
     (étoiles et progression : le plus avancé ; cartes, objets, trophées :
     tout ce qui a été gagné ; pièces : registre par appareil, exact).
   ═════════════════════════════════════════════════════════════ */
const SYNC_DEFAULT_B64 = '__SYNC_B64__';
function defaultSyncUrl(){ try { return SYNC_DEFAULT_B64.indexOf('__') === 0 ? '' : atob(SYNC_DEFAULT_B64); } catch(e){ return ''; } }
const validSyncUrl = u => /^https:\/\/[^\s]+\.json(\?[^\s]*)?$/.test(u || '') || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/[^\s]*\.json(\?[^\s]*)?$/.test(u || '');
const jclone = x => JSON.parse(JSON.stringify(x));

function mergeSkill(a, b){
  if (!a) return jclone(b); if (!b) return jclone(a);
  const [x, y] = (a.mt || 0) >= (b.mt || 0) ? [a, b] : [b, a];      // x = le plus récent
  const k = jclone(x);
  if ((y.n || 0) > (x.n || 0) && (y.mt || 0) > (x.reset || 0)){     // l'autre appareil a davantage pratiqué
    k.n = y.n; k.box = Math.max(x.box || 0, y.box || 0); k.m = x.m || y.m ? 1 : 0;
  }
  if (x.reset && (y.mt || 0) <= x.reset) return k;                   // remise à zéro parentale récente : elle l'emporte
  k.intro = x.intro || y.intro ? 1 : 0;
  return k;
}
function mergeProfile(a, b){
  if (!a) return jclone(b); if (!b) return jclone(a);
  const [x, y] = (a.touched || 0) >= (b.touched || 0) ? [a, b] : [b, a];
  const p = jclone(x);
  if ((y.wiped || 0) > (x.wiped || 0)) return jclone(y);             // « recommencer l'aventure » fait foi
  if ((x.wiped || 0) > (y.touched || 0)) return p;
  Object.keys(y.nodes || {}).forEach(id => { const n = y.nodes[id], m = p.nodes[id]; p.nodes[id] = m ? { stars: Math.max(m.stars || 0, n.stars || 0), done: m.done || n.done ? 1 : 0, plays: Math.max(m.plays || 0, n.plays || 0) } : n; });
  Object.keys(y.skills || {}).forEach(id => { p.skills[id] = mergeSkill(p.skills[id], y.skills[id]); });
  Object.keys(y.cards || {}).forEach(id => { p.cards[id] = Math.max(p.cards[id] || 0, y.cards[id] || 0); });
  ['owned', 'trophies', 'scenes'].forEach(k => { p[k] = uniq((p[k] || []).concat(y[k] || [])); });
  p.pos = Math.max(x.pos || 0, y.pos || 0); p.loops = Math.max(x.loops || 0, y.loops || 0); p.intro = !!(x.intro || y.intro); p.given = Math.max(x.given || 0, y.given || 0);
  if ((y.gift.day || '') > (x.gift.day || '')) p.gift = jclone(y.gift);
  p.gift.best = Math.max(x.gift.best || 0, y.gift.best || 0);
  if (x.arc && y.arc){ p.arc.best = Math.max(x.arc.best || 0, y.arc.best || 0); p.arc.plays = Math.max(x.arc.plays || 0, y.arc.plays || 0);
    const gx = p.arc.g = p.arc.g || {}, gy = y.arc.g || {}; Object.keys(gy).forEach(id => { const u = gx[id], v = gy[id]; gx[id] = u ? { best: Math.max(u.best || 0, v.best || 0), lvl: u.lvl || v.lvl || 1, seen: u.seen || v.seen ? 1 : 0 } : v; }); }   // arcade : record et parties ; jetons = appareil le plus récent
  ['missions', 'acts', 'ok', 'ms'].forEach(k => { p.stats[k] = Math.max(x.stats[k] || 0, y.stats[k] || 0); });
  Object.keys(y.stats.days || {}).forEach(d => { const u = p.stats.days[d], v = y.stats.days[d]; p.stats.days[d] = u ? { m: Math.max(u.m, v.m), a: Math.max(u.a, v.a), ok: Math.max(u.ok, v.ok), ms: Math.max(u.ms, v.ms) } : v; });
  // pièces : registre par appareil
  const led = {}; [x.led || {}, y.led || {}].forEach(L => Object.keys(L).forEach(d => { const u = led[d] || { ce:0, cs:0, be:0, bs:0 }, v = L[d]; led[d] = { ce: Math.max(u.ce, v.ce || 0), cs: Math.max(u.cs, v.cs || 0), be: Math.max(u.be, v.be || 0), bs: Math.max(u.bs, v.bs || 0) }; }));
  if (Object.keys(led).length){
    p.led = led; let c = 0, bk = 0; Object.values(led).forEach(v => { c += v.ce - v.cs; bk += v.be - v.bs; });
    p.coins = Math.max(0, c); p.bank = Math.max(0, bk); p._c = p.coins; p._b = p.bank;
  }
  p.touched = Math.max(a.touched || 0, b.touched || 0);
  return p;
}
function mergeStates(local, remote){
  if (!remote || typeof remote !== 'object' || remote.v !== 4 || !Array.isArray(remote.profiles)) return local;
  const out = jclone(local), rem = migrate(jclone(remote));
  out.profiles = FAMILY.map(f => mergeProfile(local.profiles.find(p => p.id === f.id), rem.profiles.find(p => p.id === f.id)));
  out.flags = uniq((local.flags || []).concat(remote.flags || [])).slice(-60);
  out.ideas = Ideas.merge(local.ideas, remote.ideas);
  return migrate(out);
}
EA.mergeStates = mergeStates;

const Sync = EA.Sync = {
  state: { running: false, last: 'jamais', at: 0 },
  url(){ return (S.sync && S.sync.url) || defaultSyncUrl(); },
  configured(){ return !!(S.sync && S.sync.on !== false && validSyncUrl(this.url())); },
  async fetchJson(url, opts){
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = setTimeout(() => { if (ctl) ctl.abort(); }, 12000);
    try { const r = await fetch(url, Object.assign({ signal: ctl ? ctl.signal : undefined, cache: 'no-store' }, opts || {})); if (!r.ok) throw new Error('HTTP ' + r.status); const txt = await r.text(); return txt ? JSON.parse(txt) : null; }
    finally { clearTimeout(t); }
  },
  async run(reason){
    if (!this.configured() || this.state.running) return false;
    if (typeof navigator !== 'undefined' && 'onLine' in navigator && !navigator.onLine){ this.state.last = 'hors-ligne (reprendra au wi-fi)'; return false; }
    this.state.running = true;
    try {
      const remote = await this.fetchJson(this.url());
      const keep = { active: S.active, sync: S.sync, deviceId: S.deviceId, sound: S.sound, parent: S.parent };
      S.profiles.forEach(p => ledger(p));
      const merged = mergeStates(S, remote);
      Object.assign(merged, keep); S = merged; save();
      const payload = { v: 4, profiles: jclone(S.profiles), flags: S.flags, ideas: S.ideas, syncedAt: now(), syncedBy: S.deviceId, app: APP_VERSION };
      await this.fetchJson(this.url(), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      S.sync.last = now(); save();
      this.state.last = 'ok'; this.state.at = now();
      if (IS_BROWSER && !Overlay.isOpen()){ if (currentScreen === 'scr-home') renderHome(); else if (currentScreen === 'scr-map' && activeProfile()) renderMap(activeProfile()); }
      return true;
    } catch(e){ this.state.last = 'pas de connexion à la sauvegarde (' + (e && e.message || e) + ')'; return false; }
    finally { this.state.running = false; }
  },
  describe(){
    if (!this.configured()) return 'Désactivée : la progression reste sur cet appareil.';
    return 'Dernière synchronisation : ' + (S.sync.last ? new Date(S.sync.last).toLocaleString('fr-FR') : 'jamais') + ' — état : ' + this.state.last + '.';
  },
};
if (IS_BROWSER){
  window.addEventListener('online', () => Sync.run('retour en ligne'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && now() - Sync.state.at > 120000) Sync.run('retour'); });
}

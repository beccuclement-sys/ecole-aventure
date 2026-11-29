/* ═════════════════════════════════════════════════════════════
   ÉCOLE AVENTURE v4 — NOYAU : utilitaires, hasard, horloge, stockage, état
   (aucun accès au DOM ici : ce fichier tourne aussi sous Node pour la
   collecte des phrases à enregistrer et les tests de contenu)
   ═════════════════════════════════════════════════════════════ */
'use strict';
const APP_VERSION = '4.5.0';   /* ECOLE_AVENTURE_OTA_OK : repère du canal de déploiement (voir DEPLOY.md du dépôt) */
const EA = {};                       // espace de noms pour tests / débogage
const IS_BROWSER = typeof document !== 'undefined';

/* ---------- hasard ---------- */
const rnd = n => Math.floor(Math.random() * n);
const rndInt = (a, b) => a + rnd(b - a + 1);
const pick = arr => arr[rnd(arr.length)];
function shuffle(arr){
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const sample = (arr, n) => shuffle(arr).slice(0, n);
const uniq = arr => [...new Set(arr)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- horloge (décalable pour les tests) ---------- */
EA.debug = { dayOffset: 0 };
const now = () => Date.now() + EA.debug.dayOffset * 86400000;
function dayKey(t){
  const d = new Date(t === undefined ? now() : t);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function dayDiff(a, b){ // b - a en jours (clés AAAA-MM-JJ)
  const p = k => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((p(b) - p(a)) / 86400000);
}
function addDays(k, n){
  const [y, m, d] = k.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) + n * 86400000);
  return t.getUTCFullYear() + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0');
}

/* ---------- stockage sûr (localStorage, sinon mémoire) ---------- */
const Store = (function(){
  const mem = {};
  let ok = false;
  try { if (typeof localStorage !== 'undefined'){ localStorage.setItem('__ea_t', '1'); localStorage.removeItem('__ea_t'); ok = true; } } catch(e){ ok = false; }
  return {
    persistent: () => ok,
    get(k){ try { return ok ? localStorage.getItem(k) : (k in mem ? mem[k] : null); } catch(e){ return k in mem ? mem[k] : null; } },
    set(k, v){ mem[k] = v; try { if (ok) localStorage.setItem(k, v); } catch(e){} },
    del(k){ delete mem[k]; try { if (ok) localStorage.removeItem(k); } catch(e){} },
  };
})();
const STORE_KEY = 'ecole-aventure-v4';

/* ---------- profils de la famille ---------- */
const FAMILY = [
  { id:'ami', name:'Amicie', theme:'licorne', band:'A', birth:[2023, 7],  mascot:'Lila' },
  { id:'bas', name:'Basile', theme:'dino',    band:'B', birth:[2021, 8],  mascot:'Rex'  },
];
function ageOf(birth){
  const d = new Date(now());
  let a = d.getFullYear() - birth[0];
  if (d.getMonth() + 1 < birth[1]) a--;
  return a;
}
function newProfile(f){
  return {
    id: f.id, name: f.name, theme: f.theme, band: f.band, birth: f.birth, mascot: f.mascot,
    coins: 0, bank: 0, bankDay: '', given: 0,
    pos: 0,                 // indice du prochain nœud du chemin
    nodes: {},              // idNœud → { stars, done, plays }
    loops: 0,               // nombre de fois où l'aventure a été terminée
    skills: {},             // idCompétence → état (voir Engine)
    cards: {},              // idCarte → nombre
    owned: [], worn: [],    // boutique
    scenes: [],             // scènes d'histoire déjà vues
    trophies: [],
    gift: { day:'', streak:0, best:0, shield:1 },
    stats: { missions:0, acts:0, ok:0, ms:0, days:{} },
    today: { day:'', missions:0 },
    settings: { actsPerMission: f.band === 'A' ? 4 : 6, breakAfter: 4, upper: false, off: [], arcade: 5, arcDay: 0, arcV: 2 },   // arcade : un jeton tous les N exercices réussis (0 = désactivé)
    arc: { tok:0, prog:0, best:0, plays:0, lvl:1, seen:0, last:'', day:'', dayN:0, g:{} },   // jeu d'arcade : jetons, jauge, record, niveau de jeu
    intro: false,
    touched: 0,
  };
}
function newState(){
  return { v: 4, profiles: FAMILY.map(newProfile), active: null, deviceId: 'd' + Math.random().toString(36).slice(2, 10),
           sync: { url: '', last: 0, on: true }, flags: [], ideas: [], parent: { lastExport: 0 }, sound: { voice: true, fx: true } };
}
/* ---------- idées d'amélioration notées par les parents (espace parents → carnet d'idées de Claude) ----------
   Une idée : { id, t: texte, w: pour qui ('', 'ami', 'bas'), d: créée, m: modifiée, s: envoyée (0 ou date), x: 1 si supprimée }.
   Les idées suivent la synchronisation entre appareils ; la plus récemment modifiée l'emporte. */
const IDEAS_PAGE = 'https://claude.ai/artifact/TsC7qhFHBo2uwLRWkg9o2p';   // le carnet d'idées lu par Claude
const Ideas = EA.Ideas = {
  clean(list){
    const by = {};
    (Array.isArray(list) ? list : []).forEach(i => {
      if (!i || typeof i !== 'object' || !i.id || typeof i.t !== 'string') return;
      const v = { id: String(i.id), t: i.t.slice(0, 1500), w: i.w === 'ami' || i.w === 'bas' ? i.w : '', d: Number(i.d) || 0, m: Number(i.m) || Number(i.d) || 0, s: Number(i.s) || 0, x: i.x ? 1 : 0 };
      if (!by[v.id] || v.m > by[v.id].m) by[v.id] = v;
    });
    return Object.keys(by).map(k => by[k]).sort((a, b) => a.d - b.d).slice(-80);
  },
  merge(a, b){ return this.clean((a || []).concat(b || [])); },
  list(){ return S.ideas.filter(i => !i.x); },
  pending(){ return this.list().filter(i => !i.s); },
  add(text, who){
    const t = String(text || '').replace(/\s+/g, ' ').trim(); if (!t) return null;
    const i = { id: 'i' + now().toString(36) + Math.random().toString(36).slice(2, 6), t: t.slice(0, 1500), w: who === 'ami' || who === 'bas' ? who : '', d: now(), m: now(), s: 0, x: 0 };
    S.ideas.push(i); S.ideas = this.clean(S.ideas); save(); return i;
  },
  remove(id){ const i = S.ideas.find(x => x.id === id); if (i){ i.x = 1; i.m = now(); save(); } },
  /* le texte à coller dans le carnet : une ligne par idée, « • [Prénom] texte » */
  text(list){ return list.map(i => '• ' + (i.w ? '[' + FAMILY.find(f => f.id === i.w).name + '] ' : '') + i.t).join('\n'); },
  markSent(list){ list.forEach(i => { i.s = now(); i.m = now(); }); save(); },
};

function migrate(s){
  if (!s || typeof s !== 'object' || s.v !== 4 || !Array.isArray(s.profiles)) return newState();
  const base = newState();
  FAMILY.forEach((f, i) => {
    let p = s.profiles.find(x => x && x.id === f.id);
    if (!p){ p = newProfile(f); s.profiles.push(p); }
    const d = newProfile(f);
    Object.keys(d).forEach(k => { if (p[k] === undefined || p[k] === null) p[k] = d[k]; });
    // 4.5.0 : jeton d'arcade moins fréquent (demande de Clément du 29/11) — l'ancien réglage par défaut (3) passe à 5, une seule fois
    if (p.settings && typeof p.settings === 'object' && !(p.settings.arcV >= 2)){ if (Number(p.settings.arcade) === 3) p.settings.arcade = 5; p.settings.arcV = 2; }
    ['gift', 'stats', 'today', 'settings', 'arc'].forEach(k => {
      if (typeof p[k] !== 'object' || Array.isArray(p[k])) p[k] = d[k];
      Object.keys(d[k]).forEach(j => { if (p[k][j] === undefined || p[k][j] === null) p[k][j] = d[k][j]; });
    });
    ['owned', 'worn', 'scenes', 'trophies'].forEach(k => { if (!Array.isArray(p[k])) p[k] = []; });
    ['nodes', 'skills', 'cards'].forEach(k => { if (typeof p[k] !== 'object' || Array.isArray(p[k])) p[k] = {}; });
    if (!Array.isArray(p.settings.off)) p.settings.off = [];
    if (typeof p.stats.days !== 'object' || Array.isArray(p.stats.days)) p.stats.days = {};
    Object.keys(p.skills).forEach(id => {
      const k = p.skills[id];
      if (!Array.isArray(k.h)) k.h = [];
      if (typeof k.seen !== 'object' || !k.seen || Array.isArray(k.seen)) k.seen = {};
    });
    p.name = f.name; p.theme = f.theme; p.band = f.band; p.birth = f.birth; p.mascot = f.mascot;
  });
  s.profiles = FAMILY.map(f => s.profiles.find(x => x.id === f.id));
  ['sync', 'parent', 'sound'].forEach(k => { if (typeof s[k] !== 'object' || !s[k]) s[k] = base[k]; Object.keys(base[k]).forEach(j => { if (s[k][j] === undefined) s[k][j] = base[k][j]; }); });
  if (!Array.isArray(s.flags)) s.flags = [];
  s.ideas = Ideas.clean(s.ideas);
  if (!s.deviceId) s.deviceId = base.deviceId;
  return s;
}
let S = (function(){
  try { const raw = Store.get(STORE_KEY); if (raw) return migrate(JSON.parse(raw)); } catch(e){}
  return newState();
})();
let saveTimer = null;
function save(){ try { Store.set(STORE_KEY, JSON.stringify(S)); } catch(e){} }
/* Registre des pièces par appareil : chaque appareil note ce qu'il a fait gagner et dépenser.
   À la synchronisation on garde, appareil par appareil, le plus grand compteur : rien n'est
   compté deux fois et rien n'est perdu, même si deux appareils ont joué hors-ligne. */
function ledger(p){
  if (!p.led || typeof p.led !== 'object') p.led = {};
  const L = p.led[S.deviceId] = p.led[S.deviceId] || { ce:0, cs:0, be:0, bs:0 };
  if (typeof p._c !== 'number'){ p._c = 0; p._b = 0; }
  const dc = p.coins - p._c, db = p.bank - p._b;
  if (dc > 0) L.ce += dc; else L.cs -= dc;
  if (db > 0) L.be += db; else L.bs -= db;
  p._c = p.coins; p._b = p.bank;
}
function touch(p){ ledger(p); p.touched = now(); save(); }
const profileById = id => S.profiles.find(p => p.id === id);
const activeProfile = () => S.active ? profileById(S.active) : null;
EA.state = () => S;
EA.save = save;

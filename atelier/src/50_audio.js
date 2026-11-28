/* ═════════════════════════════════════════════════════════════
   SON : la voix (enregistrements gravés dans le fichier) et les bruitages.
   — AUDIO_PACK[clé] = MP3 en base64 ; la clé est une empreinte de « langue|texte ».
   — Si une phrase n'a pas d'enregistrement (ne devrait pas arriver), on se
     rabat sur la voix de l'appareil et on le note pour l'espace parents.
   — Bruitages : synthétisés (aucun fichier), courts et doux.
   ═════════════════════════════════════════════════════════════ */
const AUDIO_PACK = (typeof window !== 'undefined' && window.__EA_AUDIO) || {};
function fnv36(s){
  let h = 0x811c9dc5;
  const u = unescape(encodeURIComponent(s));
  for (let i = 0; i < u.length; i++){ h ^= u.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
const clipKey = x => typeof x === 'string' ? fnv36('fr|' + x) : fnv36('en|' + x.en);
const clipText = x => typeof x === 'string' ? x.replace(/^§/, '') : x.en;

const Sound = EA.Sound = {
  ctx: null, unlocked: false, cache: new Map(), cur: null, token: 0, missing: {}, absent: {}, lastSaid: null,
  init(){
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
      // iPhone : jouer même si le bouton « silencieux » est activé
      if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch(e){} }
    } catch(e){ this.ctx = null; }
  },
  unlock(){
    this.init();
    if (this.ctx && this.ctx.state !== 'running'){ try { this.ctx.resume(); } catch(e){} }
    if (!this.unlocked && this.ctx){
      try { const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination); s.start(0); } catch(e){}
      this.unlocked = true;
    }
  },
  has: x => !!AUDIO_PACK[clipKey(x)],
  decode(key){
    if (this.cache.has(key)) return Promise.resolve(this.cache.get(key));
    const b64 = AUDIO_PACK[key];
    if (!b64 || !this.ctx) return Promise.resolve(null);
    const bin = atob(b64), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new Promise(res => {
      const done = b => { if (b){ this.cache.set(key, b); if (this.cache.size > 80) this.cache.delete(this.cache.keys().next().value); } res(b || null); };
      try { const pr = this.ctx.decodeAudioData(buf.buffer, done, () => res(null)); if (pr && pr.catch) pr.catch(() => res(null)); } catch(e){ res(null); }
    });
  },
  stop(){
    this.token++;
    if (this.cur){ try { this.cur.stop(); } catch(e){} this.cur = null; }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch(e){}
  },
  playBuffer(b, tok){
    return new Promise(res => {
      if (tok !== this.token) return res(false);
      try {
        const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination);
        this.cur = s; let fin = false;
        const end = () => { if (fin) return; fin = true; if (this.cur === s) this.cur = null; res(tok === this.token); };
        s.onended = end; s.start(0);
        setTimeout(end, b.duration * 1000 + 400);
      } catch(e){ res(false); }
    });
  },
  fallback(x, tok){ // voix de l'appareil (secours)
    return new Promise(res => {
      const t = clipText(x);
      this.missing[t] = (this.missing[t] || 0) + 1;
      try {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return setTimeout(() => res(true), 300);
        const u = new SpeechSynthesisUtterance(t); u.lang = typeof x === 'string' ? 'fr-FR' : 'en-GB'; u.rate = 0.8;
        const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(typeof x === 'string' ? 'fr' : 'en'));
        const v = vs.find(v => /fr-FR|en-GB/i.test(v.lang) && !/compact/i.test(v.voiceURI || '')) || vs[0]; if (v) u.voice = v;
        let fin = false; const end = () => { if (!fin){ fin = true; res(tok === this.token); } };
        u.onend = end; u.onerror = end; speechSynthesis.speak(u); setTimeout(end, 1500 + t.length * 90);
      } catch(e){ res(true); }
    });
  },
  /* dit une suite de phrases ; renvoie une promesse (false si interrompu) */
  async say(list, opt){
    opt = opt || {};
    list = says(list);
    this.stop();
    const tok = this.token;
    if (!list.length) return true;
    this.lastSaid = list;
    list.forEach(x => { if (!AUDIO_PACK[clipKey(x)]) this.absent[clipText(x)] = 1; });   // phrase sans enregistrement : notée (tests, espace parents)
    if (!S.sound.voice && !opt.force) return true;
    this.unlock();
    if (this.ctx && this.ctx.state !== 'running'){ try { await Promise.race([this.ctx.resume(), new Promise(r => setTimeout(r, 400))]); } catch(e){} }
    for (let i = 0; i < list.length; i++){
      if (tok !== this.token) return false;
      const key = clipKey(list[i]);
      const b = await this.decode(key);
      if (tok !== this.token) return false;
      const ok = b ? await this.playBuffer(b, tok) : await this.fallback(list[i], tok);
      if (!ok) return false;
      if (i < list.length - 1) await new Promise(r => setTimeout(r, opt.gap === undefined ? 300 : opt.gap));
    }
    return tok === this.token;
  },
  /* ---------- bruitages ---------- */
  tone(freq, t0, dur, type, vol, slideTo){
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, c.currentTime + t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + t0 + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, c.currentTime + t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.03);
  },
  fx(name){
    if (!S.sound.fx) return;
    this.unlock(); if (!this.ctx) return;
    const T = (f, t, d, ty, v, s) => this.tone(f, t, d, ty, v, s);
    switch (name){
      case 'tap':  T(520, 0, 0.06, 'triangle', 0.08); break;
      case 'ok':   T(660, 0, 0.11, 'triangle', 0.16); T(880, 0.09, 0.13, 'triangle', 0.16); T(1320, 0.19, 0.22, 'triangle', 0.14); break;
      case 'ko':   T(300, 0, 0.16, 'sine', 0.12, 220); break;
      case 'pop':  T(900, 0, 0.07, 'sine', 0.14, 300); break;
      case 'flip': T(420, 0, 0.05, 'triangle', 0.08, 640); break;
      case 'coin': T(1320, 0, 0.07, 'square', 0.05); T(1760, 0.06, 0.16, 'square', 0.05); break;
      case 'star': T(1047, 0, 0.1, 'triangle', 0.14); T(1568, 0.08, 0.26, 'triangle', 0.14); break;
      case 'step': T(440, 0, 0.05, 'triangle', 0.07); break;
      case 'open': [392, 523, 659, 784].forEach((f, i) => T(f, i * 0.07, 0.16, 'triangle', 0.12)); break;
      case 'win':  [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => T(f, i * 0.11, 0.2, 'triangle', 0.14)); break;
      case 'grow': [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => T(f, i * 0.09, 0.25, 'sine', 0.14)); break;
      case 'count': T(700, 0, 0.07, 'triangle', 0.1); break;
    }
  },
};
if (IS_BROWSER){
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, () => Sound.unlock(), { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.stop(); });
}

"""Contrôle final et réparation des clips.
Phase 0 : relit les clips « douteux » avec une comparaison mieux normalisée (11h30, l 'eau…).
Phase 1 : réécoute le fichier FINAL de chaque mot court / syllabe, replacé derrière « Écoute bien. »
          (vérifie aussi la découpe : un clip tronqué ou contenant un bout de phrase porteuse échoue).
Phase 2 : réenregistre ce qui échoue, avec d'autres graphies / porteuses / réglages, jusqu'à validation.
Usage : python3 tts_fix.py [--no-repair] [--match REGEX]"""
import json, os, re, sys, time
import numpy as np, soundfile as sf
import tts_lib as L, tts_build as B

SR = 44100
def norm_h(h):
    h = (h or '').replace('’', "'").replace(" '", "'").replace(' -', '-')
    h = re.sub(r"\b1\s*h\s*30", "une heure et demie", h)
    h = re.sub(r"(\d+)\s*h\s*30", r"\1 heures et demie", h)
    h = re.sub(r"(\d+)\s*h\b", r"\1 heures", h)
    return h

# syllabes : phonèmes acceptés quand espeak lit mal la syllabe écrite
ACC = {
    'è': {'e'}, 'ille': {'ij', 'ijœ', 'iji'}, 'ke': {'kœ'}, 'gne': {'ɲœ', 'ɲ', 'njœ'}, 'che': {'ʃ', 'ʃœ'},
    'to': {'to'}, 'do': {'do'}, 'fan': {'fã'}, 'van': {'vã'}, 'dan': {'dã'}, 'nan': {'nã'}, 'lan': {'lã'}, 'man': {'mã'},
}
ACC_TXT = {'che': {'chœ', 'cheu', 'cheux', 'che'}}
# texte réellement prononcé quand la graphie normale est mal dite (sert aussi de référence au contrôle)
OVERRIDE = {
    'Comme dans sapin.': 'Comme dans le mot sapin.', 'Qui fait hou hou ?': 'Qui fait hou ! hou ! ?', 'Où est le hibou ?': 'Où est… le hibou ?',
    'I, comme île.': 'La lettre i, comme île.', 'Qui fait croa croa ?': 'Qui fait croix croix ?',
    'Neil Armstrong': 'Nil Armstrong', 'Neil Armstrong a été le premier homme à marcher sur la lune.': 'Nil Armstrong a été le premier homme à marcher sur la lune.',
}
# autres graphies à essayer (même son) quand la voix ou la découpe rate
ALT = {
    'è': ['ai', 'haie'], 'ille': ['iye', 'ille'], 'ke': ['que', 'queu'], 'gne': ['gneu', 'nieu'], 'che': ['cheu', 'cheu', 'cheux'],
    'to': ['tôt', 'taux'], 'do': ['dos'], 'fan': ['fend', 'fant'], 'van': ['vent'], 'dan': ['dent', 'dans'], 'nan': ['nant', "n'en"],
    'lan': ['lent'], 'man': ['ment', 'mant'], 'an': ['en', 'han'], 'ran': ['rang', 'rend'], 'chan': ['chant'], 'rou': ['roue'], 'sou': ['sous'],
    'cha': ['chat'], 'da': ['dah'], 'bi': ['bie'], 'ti': ['tie'], 'su': ['sue'],
}
# mots à réécrire dans une phrase (essayés tour à tour après la graphie normale)
ALTW = [
    (r"s['’]envolent", ["s'envole"]), (r'\bours\b', ['ourse']), (r'\bhibou\b', ['ibou', 'hi-bou']), (r'\bquilles\b', ['quille', 'kiye']),
    (r'\byaourt\b', ['yaourte', 'ya-ourt']), (r'\bos\b', ['osse', 'oss']), (r'\bécureuil\b', ['écureuille']), (r'\bloup\b', ['lou']),
    (r'\bœil\b', ['euil', 'euille']), (r'\btee-shirt\b', ['ti-shirt', 'ticheurte']), (r'\bmiaou\b', ['mia-ou', 'miaow']),
    (r'\bfoot\b', ['foute']), (r'\bBasile\b', ['Bazeel', 'Bah-zeel']), (r'\bAmicie\b', ['Ameecee']),
]

def raw_of(it): return it['t'][1:] if it['kind'] == 's' else it['t']
def is_bare(it):
    raw = raw_of(it); return it['kind'] == 's' or (B.nwords(raw) <= 3 and not raw.rstrip().endswith(('.', '!', '?')))
def tts_text(raw, l):
    if l != 'fr': return raw
    if raw in OVERRIDE: return OVERRIDE[raw]
    m = re.match(r'^Trace la lettre ([A-Za-z])\.$', raw)
    if m and m.group(1).upper() in ('Y', 'W'): return 'Trace la lettre ' + B.LETTER[m.group(1).upper()] + '.'
    return B.tts_text(raw)
def ref_text(it): return tts_text(raw_of(it), it['l'])
def nphon(it): return len(L.phon(raw_of(it), it['l']))

def check(it, hyp):
    """(valide ?, taux d'erreur) d'une transcription face à ce qui devait être dit."""
    hyp = norm_h(hyp); raw = raw_of(it)
    if it['kind'] == 's':
        h = re.sub(r"[^\wàâäéèêëîïôöùûüçœ'-]", ' ', hyp.lower()).strip()
        if not h: return False, 1.0
        ok = h == raw or h in ACC_TXT.get(raw, ()) or L.phon(h) in (ACC.get(raw) or {L.phon(raw)})
        return ok, 0.0 if ok else 1.0
    p, _, _ = L.per(ref_text(it), hyp, it['l'])
    return bool(B.good_enough(p, it)), float(p)

def min_dur(it): return 0.16 + 0.05 * max(1, nphon(it))

_car = {}
def carrier(lang):
    if lang not in _car:
        s, _ = L.synth('Écoute bien.' if lang == 'fr' else 'Listen.', lang, B.SID, B.SPEED, 10); s = L.normalize(L.trim(s, SR))
        _car[lang] = s
    return _car[lang]
CAR_WORDS = {'fr': ['écoute', 'bien'], 'en': ['listen']}

def embed_check(pairs, lang):
    """pairs = [(item, samples)] → transcription de chaque clip réécouté derrière la phrase porteuse."""
    g1 = np.zeros(int(.35 * SR), np.float32); g2 = np.zeros(int(1.0 * SR), np.float32)
    parts = []; pos = 0; wins = []
    for it, s in pairs:
        c = carrier(lang); parts += [c, g1]; pos += len(c) + len(g1); a = pos
        parts.append(s); pos += len(s); b = pos; parts.append(g2); pos += len(g2); wins.append((a / SR, b / SR))
    words = L.words_ts(np.concatenate(parts), SR, lang); out = []
    for (a, b), (it, _) in zip(wins, pairs):
        # le premier mot après un silence a souvent un début « étiré » vers l'arrière : on se fie à sa FIN
        ws = [w for w, st, en in words if a - 0.2 < en < b + 0.6]
        low = raw_of(it).lower(); isc = lambda w: re.sub(r'\W', '', w.lower()) in CAR_WORDS[lang] and re.sub(r'\W', '', w.lower()) not in low
        while ws and isc(ws[0]): ws = ws[1:]
        while ws and isc(ws[-1]): ws = ws[:-1]
        out.append(' '.join(ws))
    return out

def listen(it, s):
    """Réécoute d'un clip final : derrière la porteuse, puis seul. → (transcription, valide ?, erreur)"""
    h = embed_check([(it, s)], it['l'])[0]; ok, p = check(it, h)
    if not ok:
        h2 = L.transcribe(s, SR, it['l']); ok2, p2 = check(it, h2)
        if ok2 or p2 < p: h, ok, p = h2, ok2, p2
    return h, ok, p

def meta_path(it): return os.path.join(B.CACHE, B.key(it['l'], it['t']) + '.json')
def wav_path(it): return os.path.join(B.CACHE, B.key(it['l'], it['t']) + '.wav')
def load_meta(it):
    p = meta_path(it); return json.load(open(p)) if os.path.exists(p) else None
def save_meta(it, m): json.dump(m, open(meta_path(it), 'w'), ensure_ascii=False)

def verify_final(its):
    """Phase 1 : réécoute des fichiers finaux des clips nus ; renvoie la liste de ceux qui échouent."""
    bad = []
    for lang in ('fr', 'en'):
        todo = [it for it in its if it['l'] == lang]
        for i in range(0, len(todo), 8):
            chunk = todo[i:i + 8]; pairs = [(it, sf.read(wav_path(it), dtype='float32')[0]) for it in chunk]
            hyps = embed_check(pairs, lang)
            for (it, s), h in zip(pairs, hyps):
                ok, p = check(it, h); d = len(s) / SR
                if ok and d < min_dur(it): ok = False; h += ' [trop court %.2fs]' % d
                if not ok and d >= min_dur(it):                # secondes chances : seul derrière la porteuse, puis tout seul
                    h2, ok2, p2 = listen(it, s)
                    if ok2: ok, h, p = True, h2, p2
                m = load_meta(it); m['v2'] = bool(ok); m['v2hyp'] = h; m['ok'] = bool(ok); save_meta(it, m)
                if not ok: bad.append(it); print('  À REFAIRE %r -> %r (%.2fs)' % (it['t'], h, d), flush=True)
            print('  réécoute %s : %d/%d, %d à refaire' % (lang, min(i + 8, len(todo)), len(todo), len(bad)), flush=True)
    return bad

def text_variants(raw, l):
    base = tts_text(raw, l); out = [base]
    for rx, alts in ALTW:
        if re.search(rx, base):
            for a in alts: out.append(re.sub(rx, a, base))
    return out

def repair(it):
    l = it['l']; raw = raw_of(it); best = None; tries = 0
    if is_bare(it):
        alts = ([raw] + ALT.get(raw, [])) if it['kind'] == 's' else text_variants(raw, l)
        cars = B.CARRIERS_FR if l == 'fr' else B.CARRIERS_EN
        plan = [(a, c, st) for st in (10, 16) for c in cars for a in alts]
        for a, c, st in plan[:14]:
            tries += 1
            tail, hyp, full = L.synth_tail(a, l, c, B.SID, B.SPEED, st)
            if tail is None: continue
            s = L.normalize(L.trim(tail, SR)); d = len(s) / SR
            h, ok, p = listen(it, s)
            if d < min_dur(it) or d > 0.6 + 0.22 * max(1, nphon(it)): ok = False; p = max(p, 0.5)
            cand = (ok, p, s, h, 'fix/tail:%s|%s|%d' % (a, c.strip(), st))
            if best is None or (cand[0], -cand[1]) > (best[0], -best[1]): best = cand
            if ok: break
    if best is None or not best[0]:
        vs = text_variants(raw, l) if it['kind'] != 's' else [raw] + ALT.get(raw, [])
        plan = [(v, st, sp) for (st, sp) in ((10, B.SPEED), (16, B.SPEED), (10, 0.85), (12, 1.0)) for v in vs]
        for v, st, sp in plan[:10]:
            tries += 1
            form = v if v.rstrip().endswith(('.', '!', '?')) else v[0].upper() + v[1:] + '.'
            s0, _ = L.synth(form, l, B.SID, sp, st); s = L.normalize(L.trim(s0, SR))
            if is_bare(it): h, ok, p = listen(it, s)
            else: h = L.transcribe(s, SR, l); ok, p = check(it, h)
            cand = (ok, p, s, h, 'fix/direct:%s|%d|%.2f' % (v, st, sp))
            if best is None or (cand[0], -cand[1]) > (best[0], -best[1]): best = cand
            if ok: break
    ok, p, s, h, how = best
    sf.write(wav_path(it), s, SR)
    m = {'k': B.key(l, it['t']), 'l': l, 't': it['t'], 'per': round(p, 3), 'hyp': h, 'how': how, 'tries': tries, 'dur': round(len(s) / SR, 2), 'ok': bool(ok), 'v2': bool(ok), 'v2hyp': h}
    save_meta(it, m); return m

if __name__ == '__main__':
    args = sys.argv[1:]; t0 = time.time()
    items = json.load(open(os.path.join(B.ROOT, 'build', 'speech.json')))
    if '--match' in args: rx = re.compile(args[args.index('--match') + 1]); items = [x for x in items if rx.search(x['t'])]
    have = [x for x in items if os.path.exists(meta_path(x)) and os.path.exists(wav_path(x))]
    print('%d phrases, %d enregistrées' % (len(items), len(have)), flush=True)
    # phase 0 : phrases entières douteuses → comparaison mieux normalisée
    n0 = 0
    for it in have:
        m = load_meta(it)
        if not m['ok'] and not is_bare(it):
            ok, p = check(it, m.get('hyp', ''))
            if ok: m['ok'] = True; m['per'] = round(p, 3); m['renorm'] = True; save_meta(it, m); n0 += 1
    print('phase 0 : %d phrases validées après normalisation' % n0, flush=True)
    # phase 1 : réécoute des fichiers finaux des clips nus
    bare = [it for it in have if is_bare(it) and not (load_meta(it).get('v2') is True)]
    print('phase 1 : %d clips courts à réécouter' % len(bare), flush=True)
    verify_final(bare)
    # phase 2 : réparation
    if '--no-repair' not in args:
        todo = [it for it in items if not os.path.exists(meta_path(it)) or not load_meta(it)['ok']]
        print('phase 2 : %d clips à refaire' % len(todo), flush=True)
        for i, it in enumerate(todo):
            m = repair(it)
            print('%4d/%d %s per=%.2f essais=%d %.2fs %r -> %r  [%s]' % (i + 1, len(todo), 'OK ' if m['ok'] else 'BAD', m['per'], m['tries'], m['dur'], it['t'][:60], m['hyp'][:50], m['how'][:40]), flush=True)
    left = [it['t'] for it in items if not os.path.exists(meta_path(it)) or not load_meta(it)['ok']]
    print('terminé en %.0f s — %d douteux restants : %s' % (time.time() - t0, len(left), left), flush=True)

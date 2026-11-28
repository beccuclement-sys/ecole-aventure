"""Réenregistre TOUTES les phrases à une nouvelle vitesse de voix, en rejouant pour chaque clip la recette
qui avait marché (graphie, phrase porteuse, réglages : notés dans audio/meta.json), puis en réécoutant le
résultat. Ce qui ne passe pas le contrôle est repris par tts_fix.repair(). Reprenable.
Usage : python3 tts_respeed.py 0.80 [--part i/n]"""
import json, os, re, sys, time
import numpy as np, soundfile as sf
import tts_lib as L, tts_build as B, tts_fix as F
SR = 44100; NEW = float(sys.argv[1]); OLD = 0.92
B.SPEED = NEW                                   # utilisé par tts_fix.repair et les reprises
part = (0, 1)
if '--part' in sys.argv: a, b = sys.argv[sys.argv.index('--part') + 1].split('/'); part = (int(a), int(b))
items = json.load(open(os.path.join(B.ROOT, 'build', 'speech.json')))
recipes = {m['k']: m.get('how', '') for m in json.load(open(os.path.join(B.ROOT, 'audio', 'meta.json')))}
for it in items:                                # les recettes plus récentes du cache l'emportent
    if os.path.exists(F.meta_path(it)):
        m = F.load_meta(it)
        if m.get('sp') != NEW and m.get('how'): recipes[m['k']] = m['how']
heard_rex = lambda h: bool(re.search(r"\b(rex|rexe|recs|reks|rax)\b", h.lower()))
def name_ok(it, h): return not re.search(r'\bRex\b', it['t']) or it['l'] != 'fr' or heard_rex(h)
def clean(t): return t.replace('’', "'").replace('« ', '').replace(' »', '')

def attempt(it, how):
    """rejoue la recette ; renvoie (échantillons, transcription, erreur, méthode) ou None"""
    l = it['l']; raw = F.raw_of(it); kind = how.split(':')[0]; rest = how.split(':', 1)[1] if ':' in how else ''
    if kind in ('lot/tail', 'tail', 'fix/tail'):
        if kind == 'fix/tail': alt, car, st = (rest.split('|') + ['', '10'])[:3]; st = int(st or 10)
        else: alt, car, st = (F.tts_text(raw, l) if it['kind'] != 's' else raw), rest, 10
        tail, hyp, full = L.synth_tail(alt, l, car.strip() + ' ', B.SID, NEW, st)
        if tail is None: return None
        s = L.normalize(L.trim(tail, SR)); d = len(s) / SR
        h, ok, p = F.listen(it, s)
        if d < F.min_dur(it) or d > 0.7 + 0.26 * max(1, F.nphon(it)): ok = False
        return (s, h, p, 'fix/tail:%s|%s|%d' % (alt, car.strip(), st)) if ok else None
    v, st, sp = (F.tts_text(raw, l) if it['kind'] != 's' else raw), 10, NEW
    if kind in ('fix/direct', 'nom/direct'):
        a = rest.split('|'); st = int(a[1]) if len(a) > 1 and a[1].isdigit() else 10
        try: sp = NEW * float(a[2]) / OLD if len(a) > 2 else NEW
        except ValueError: sp = NEW
        v = re.sub(r'\bRex\b', a[0], clean(it['t'])) if kind == 'nom/direct' else a[0]
    elif kind in ('direct', 'lot/direct'):
        mm = re.match(r'(\d+)/([\d.]+)', rest)
        if mm: st = int(mm.group(1)); sp = NEW * float(mm.group(2)) / OLD
    form = v if v.rstrip().endswith(('.', '!', '?')) else v[0].upper() + v[1:] + '.'
    s0, _ = L.synth(form, l, B.SID, max(0.68, sp), st); s = L.normalize(L.trim(s0, SR))
    if F.is_bare(it): h, ok, p = F.listen(it, s)
    else: h = L.transcribe(s, SR, l); ok, p = F.check(it, h)
    return (s, h, p, 'fix/direct:%s|%d|%.2f' % (v, st, sp)) if ok and name_ok(it, h) else None

ETIRE = '--etire' in sys.argv
_pack = None
def stretch(it):
    """Ralentit l'ancien enregistrement (validé à la vitesse précédente) sans changer la hauteur de la voix :
    même prononciation, garantie. Sert quand la recette rejouée à la nouvelle vitesse ne passe plus le contrôle."""
    global _pack
    import base64, subprocess, tempfile
    if _pack is None: _pack = json.load(open(os.path.join(B.ROOT, 'audio', 'pack.json')))
    k = B.key(it['l'], it['t'])
    if k not in _pack: return None
    with tempfile.TemporaryDirectory() as d:
        open(d + '/a.mp3', 'wb').write(base64.b64decode(_pack[k]))
        r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.mp3', '-af', 'rubberband=tempo=%.4f' % (NEW / OLD), '-ar', str(SR), '-ac', '1', d + '/b.wav'], capture_output=True)
        if r.returncode: return None
        s, sr = sf.read(d + '/b.wav', dtype='float32')
    s = L.normalize(L.trim(s, SR)); sf.write(F.wav_path(it), s, SR)
    return {'k': k, 'l': it['l'], 't': it['t'], 'per': 0, 'hyp': '(ancien clip ralenti)', 'how': 'etire:%.3f' % (NEW / OLD), 'tries': 1, 'dur': round(len(s) / SR, 2), 'ok': True}

todo = [it for i, it in enumerate(items) if i % part[1] == part[0] and not (os.path.exists(F.meta_path(it)) and os.path.exists(F.wav_path(it)) and F.load_meta(it).get('sp') == NEW and F.load_meta(it).get('ok'))]
print('à refaire à la vitesse %.2f : %d clips (partie %d/%d)' % (NEW, len(todo), part[0] + 1, part[1]), flush=True)
t0 = time.time(); n_ok = 0; n_fix = 0; bad = []
for i, it in enumerate(todo):
    k = B.key(it['l'], it['t']); how = recipes.get(k, ''); r = None
    try: r = attempt(it, how) if how else None
    except Exception as e: print('  exception', repr(it['t'][:40]), e, flush=True)
    if r:
        s, h, p, meth = r; sf.write(F.wav_path(it), s, SR)
        F.save_meta(it, {'k': k, 'l': it['l'], 't': it['t'], 'per': round(float(p), 3), 'hyp': h, 'how': meth, 'tries': 1, 'dur': round(len(s) / SR, 2), 'ok': True, 'sp': NEW}); n_ok += 1
    else:
        m = stretch(it) if ETIRE else None            # reprise rapide : l'ancien clip, déjà validé, simplement ralenti
        if m is None: m = F.repair(it)               # autres graphies, porteuses, réglages
        if m['ok'] and not name_ok(it, m['hyp']): m['ok'] = False
        m['sp'] = NEW; F.save_meta(it, m); n_fix += 1
        if not m['ok']: bad.append(it['t'])
        print('  repris : %s %r -> %r [%s]' % ('OK ' if m['ok'] else 'BAD', it['t'][:50], m['hyp'][:50], m['how'][:40]), flush=True)
    if (i + 1) % 25 == 0: print('%4d/%d — %d recettes rejouées, %d repris, %d douteux, %.0f s' % (i + 1, len(todo), n_ok, n_fix, len(bad), time.time() - t0), flush=True)
print('terminé en %.0f s — %d recettes rejouées, %d repris — douteux : %s' % (time.time() - t0, n_ok, n_fix, bad), flush=True)

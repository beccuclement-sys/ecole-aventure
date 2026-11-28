"""Enregistre toutes les phrases de build/speech.json avec la voix neuronale,
contrôle chaque clip par reconnaissance vocale, et garde le meilleur essai.
Reprenable : chaque clip validé est mis en cache (audio/cache/<clé>.wav + .json).
Usage : python3 tts_build.py [--only N] [--kind s|p] [--redo-bad]"""
import json, os, re, sys, hashlib, time, unicodedata
import numpy as np, soundfile as sf
import tts_lib as L

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CACHE = os.path.join(ROOT, 'audio', 'cache'); os.makedirs(CACHE, exist_ok=True)
SID = 3; SPEED = 0.80          # vitesse de la voix (0.92 jusqu'à la 4.2.0 : jugée trop rapide)

def fnv(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'): h = ((h ^ b) * 0x01000193) & 0xffffffff
    return h
def b36(n):
    d = '0123456789abcdefghijklmnopqrstuvwxyz'; s = ''
    while True:
        s = d[n % 36] + s; n //= 36
        if n == 0: return s
def key(l, t): return b36(fnv(l + '|' + t))

LETTER = {'A':'a','B':'bé','C':'cé','D':'dé','E':'eu','F':'èffe','G':'jé','H':'ache','I':'i','J':'ji','K':'ka','L':'èlle','M':'ème','N':'ène','O':'o','P':'pé','Q':'ku','R':'ère','S':'èsse','T':'té','U':'u','V':'vé','W':'double vé','X':'ixe','Y':'i grec','Z':'zède'}
SON = {'ch':'che','ou':'ou','on':'on','an':'an','oi':'oua','in':'ain','ai':'è','eau':'o','gn':'gne','qu':'ke','ill':'ille'}
# réécritures phonétiques : (motif, remplacement) — n'affectent que le texte envoyé à la voix
RESPELL = [
    (r'\bœufs\b', 'eux'), (r'\bœuf\b', 'euf'), (r'\bbissap\b', 'bissap'),   # « Rex » s'écrit tel quel : « Rèx » donnait parfois « Rè » (voir tts_names.py)
    (r'« ', ''), (r' »', ''), (r'’', "'"),
]
def tts_text(t):
    m = re.match(r'^Touche la lettre ([A-Z])\.$', t)
    if m: return 'Touche la lettre ' + LETTER[m.group(1)] + '.'
    m = re.match(r'^Ton prénom commence par la lettre ([A-Z])\.$', t)
    if m: return 'Ton prénom commence par la lettre ' + LETTER[m.group(1)] + '.'
    m = re.match(r'^([A-Z]), comme (.+)\.$', t)
    if m: return LETTER[m.group(1)].capitalize() + ', comme ' + m.group(2) + '.'
    m = re.match(r'^([a-z]{2,3}), comme dans (.+)\.$', t)
    if m and m.group(1) in SON: return 'Le son ' + SON[m.group(1)] + ', comme dans ' + m.group(2) + '.'
    for a, b in RESPELL: t = re.sub(a, b, t)
    return t

def nwords(t): return len(re.findall(r"[\wàâäéèêëîïôöùûüçœ'-]+", t))
CARRIERS_FR = ['Écoute bien… ', 'On dit… ', 'Voici… ']
CARRIERS_EN = ['Listen… ', 'We say… ', 'The word is… ']

def variants(txt):
    out = [txt]
    if 'Rèx' in txt: out += [txt.replace('Rèx', 'Rex'), txt.replace('Rèx', 'Rexe')]
    return out

def candidates(item):
    """Génère des essais (samples, sr, per, hyp, méthode) du plus sûr au moins sûr."""
    l, t, kind = item['l'], item['t'], item['kind']
    raw = t[1:] if kind == 's' else t
    txt = tts_text(raw) if l == 'fr' else raw
    bare = kind == 's' or (nwords(raw) <= 3 and not raw.rstrip().endswith(('.', '!', '?')))
    if bare:
        target = txt
        for car in (CARRIERS_FR if l == 'fr' else CARRIERS_EN):
            for steps in (10, 16):
                tail, hyp, full = L.synth_tail(target, l, car, SID, SPEED, steps)
                if tail is None: continue
                hw = hyp.split()
                tail_h = ' '.join(hw[len(car.replace('…', ' ').split()):])   # la cible telle que reconnue dans la phrase entière
                p, a, b = L.per(target, tail_h, l)
                d = len(tail) / 44100
                if d < 0.16 or d > 0.5 + 0.2 * max(1, len(a)): p = max(p, 0.5)   # découpe ratée
                yield tail, 44100, p, tail_h, 'tail:' + car.strip()
    for v in variants(txt):
        form = v if v.rstrip().endswith(('.', '!', '?')) else v[0].upper() + v[1:] + '.'
        for steps, sp in ((10, SPEED), (16, SPEED), (10, 0.85)):
            s, sr = L.synth(form, l, SID, sp, steps)
            hyp = L.transcribe(s, sr, l)
            p, a, b = L.per(form, hyp, l)
            yield s, sr, p, hyp, 'direct:%d/%.2f' % (steps, sp)

def good_enough(p, item):
    n = len(L.phon(item['t'].lstrip('§'), item['l']))
    return p <= (0.0 if n <= 4 else 0.12 if n <= 12 else 0.1)

def build(item, redo=False):
    k = key(item['l'], item['t']); meta_p = os.path.join(CACHE, k + '.json'); wav_p = os.path.join(CACHE, k + '.wav')
    if os.path.exists(meta_p) and os.path.exists(wav_p) and not redo:
        return json.load(open(meta_p))
    best = None; tries = 0
    for s, sr, p, hyp, how in candidates(item):
        tries += 1
        if best is None or p < best[2]: best = (s, sr, p, hyp, how)
        if good_enough(p, item) or tries >= 8: break
    s, sr, p, hyp, how = best
    s = L.normalize(L.trim(s, sr))
    sf.write(wav_p, s, sr)
    meta = { 'k': k, 'l': item['l'], 't': item['t'], 'per': round(float(p), 3), 'hyp': hyp, 'how': how, 'tries': tries, 'dur': round(len(s) / sr, 2), 'ok': bool(good_enough(p, item)) }
    json.dump(meta, open(meta_p, 'w'), ensure_ascii=False)
    return meta

if __name__ == '__main__':
    items = json.load(open(os.path.join(ROOT, 'build', 'speech.json')))
    args = sys.argv[1:]
    if '--kind' in args: items = [x for x in items if x['kind'] == args[args.index('--kind') + 1]]
    if '--match' in args: rx = re.compile(args[args.index('--match') + 1]); items = [x for x in items if rx.search(x['t'])]
    if '--only' in args: items = items[:int(args[args.index('--only') + 1])]
    redo_bad = '--redo-bad' in args
    keys = {}
    for x in items:
        k = key(x['l'], x['t'])
        if k in keys and keys[k] != (x['l'], x['t']): print('COLLISION', k, x, keys[k])
        keys[k] = (x['l'], x['t'])
    # d'abord les phrases longues (rapides et sûres), puis les mots courts
    t0 = time.time(); done = 0; bad = 0
    for i, x in enumerate(items):
        k = key(x['l'], x['t']); mp = os.path.join(CACHE, k + '.json')
        redo = False
        if redo_bad and os.path.exists(mp) and not json.load(open(mp)).get('ok'): redo = True
        cached = os.path.exists(mp) and not redo
        m = build(x, redo)
        if not m['ok']: bad += 1
        if not cached:
            done += 1
            print('%4d/%d %s %-5s per=%.2f tries=%d %.2fs [%s] %r -> %r' % (i + 1, len(items), 'OK ' if m['ok'] else 'BAD', m['how'][:5], m['per'], m['tries'], m['dur'], m['l'], m['t'][:50], m['hyp'][:50]), flush=True)
    print('terminé : %d nouveaux, %d douteux sur %d, %.0f s' % (done, bad, len(items), time.time() - t0), flush=True)

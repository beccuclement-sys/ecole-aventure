"""Convertit les clips validés en MP3 et fabrique audio/pack.json (clé → base64)."""
import json, os, sys, subprocess, base64, concurrent.futures as cf
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); CACHE = os.path.join(ROOT, 'audio', 'cache'); MP3 = os.path.join(ROOT, 'audio', 'mp3'); os.makedirs(MP3, exist_ok=True)
BR = sys.argv[1] if len(sys.argv) > 1 else '32k'
def fnv(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'): h = ((h ^ b) * 0x01000193) & 0xffffffff
    return h
def b36(n):
    d = '0123456789abcdefghijklmnopqrstuvwxyz'; s = ''
    while True:
        s = d[n % 36] + s; n //= 36
        if n == 0: return s
items = json.load(open(os.path.join(ROOT, 'build', 'speech.json')))
def conv(x):
    k = b36(fnv(x['l'] + '|' + x['t'])); w = os.path.join(CACHE, k + '.wav'); m = os.path.join(MP3, k + '.' + BR + '.mp3')
    if not os.path.exists(w): return k, None
    if not os.path.exists(m) or os.path.getmtime(m) < os.path.getmtime(w):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-af', 'afade=t=in:d=0.012,apad=pad_dur=0.05', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', BR, '-write_xing', '0', '-id3v2_version', '0', m], check=True)
    return k, base64.b64encode(open(m, 'rb').read()).decode()
# on repart du paquet existant : après une restauration, les anciens clips n'existent plus qu'en MP3 dans le paquet
PP = os.path.join(ROOT, 'audio', 'pack.json'); old = json.load(open(PP)) if os.path.exists(PP) else {}
pack = {}; missing = []
with cf.ThreadPoolExecutor(4) as ex:
    for k, b in ex.map(conv, items):
        if b is not None: pack[k] = b
        elif k in old: pack[k] = old[k]
        else: missing.append(k)
json.dump(pack, open(os.path.join(ROOT, 'audio', 'pack.json'), 'w'), separators=(',', ':'))
size = sum(len(v) for v in pack.values())
print('%d clips dans le paquet (%s) — %.2f Mo en base64 — %d phrases sans enregistrement' % (len(pack), BR, size / 1e6, len(missing)))

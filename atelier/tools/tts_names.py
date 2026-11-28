"""Contrôle des prénoms : réécoute chaque phrase enregistrée qui dit « Rex » et la refait tant que
le nom n'est pas entendu (la graphie « Rèx » donnait parfois « Rè »). Usage : python3 tts_names.py"""
import json, base64, subprocess, re, os, numpy as np, soundfile as sf
import tts_lib as L, tts_build as B, tts_fix as F
SR = 44100
pack = json.load(open(os.path.join(B.ROOT, 'audio', 'pack.json'))); items = json.load(open(os.path.join(B.ROOT, 'build', 'speech.json')))
heard = lambda h: bool(re.search(r"\b(rex|rexe|recs|reks|rax)\b", h.lower()))
def from_pack(it):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'mp3', '-i', 'pipe:0', '-f', 'f32le', '-ac', '1', '-ar', '44100', '-'], input=base64.b64decode(pack[B.key('fr', it['t'])]), capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
todo = []
for it in items:
    if it['l'] != 'fr' or not re.search(r'\bRex\b', it['t']): continue
    if os.path.exists(F.wav_path(it)): s, _ = sf.read(F.wav_path(it), dtype='float32')
    else: s = from_pack(it)
    h = L.transcribe(s, SR, 'fr')
    if not heard(h): todo.append(it); print('À REFAIRE', repr(it['t'][:60]), '->', repr(h[:60]), flush=True)
left = []
for it in todo:
    done = False
    for name in ['Rex', 'Rexe', 'Rèxe', 'Rekss', 'Rex-e']:
        for st, sp in ((10, B.SPEED), (16, B.SPEED), (10, 0.85), (16, 0.85)):
            v = re.sub(r'\bRex\b', name, it['t'].replace('’', "'").replace('« ', '').replace(' »', ''))
            s0, _ = L.synth(v, 'fr', B.SID, sp, st); s = L.normalize(L.trim(s0, SR)); h = L.transcribe(s, SR, 'fr'); ok, p = F.check(it, h)
            if ok and heard(h):
                sf.write(F.wav_path(it), s, SR)
                F.save_meta(it, {'k': B.key('fr', it['t']), 'l': 'fr', 't': it['t'], 'per': round(p, 3), 'hyp': h, 'how': 'nom/direct:%s|%d|%.2f' % (name, st, sp), 'tries': 1, 'dur': round(len(s) / SR, 2), 'ok': True, 'sp': B.SPEED})
                print('OK  ', repr(it['t'][:60]), '->', repr(h[:70]), '[%s %d %.2f]' % (name, st, sp), flush=True); done = True; break
        if done: break
    if not done: left.append(it['t'])
print('restent :', left)

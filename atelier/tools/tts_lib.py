"""Synthèse vocale (Supertonic 3 via sherpa-onnx) + contrôle qualité par
reconnaissance vocale (Whisper small) comparée en phonèmes (espeak-ng).
Utilisé hors-ligne à la construction : les clips sont ensuite gravés dans l'app."""
import os, re, unicodedata, numpy as np
T = '/tmp/claude-0/-home-claude/8b813a61-b3dc-520a-a247-15fff788349a/scratchpad/tts/'
M = T + 'model/'
_tts = None
def tts():
    global _tts
    if _tts is None:
        import sherpa_onnx
        cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
            supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(
                duration_predictor=M+'duration_predictor.onnx', text_encoder=M+'text_encoder.onnx',
                vector_estimator=M+'vector_estimator.onnx', vocoder=M+'vocoder.onnx',
                tts_json=M+'tts.json', unicode_indexer=M+'unicode_indexer.bin', voice_style=M+'voice.bin'),
            num_threads=2))
        _tts = sherpa_onnx.OfflineTts(cfg)
    return _tts

def synth(text, lang='fr', sid=3, speed=0.92, steps=10):
    import sherpa_onnx
    g = sherpa_onnx.GenerationConfig(); g.sid = sid; g.num_steps = steps; g.speed = speed; g.extra = {'lang': lang}
    a = tts().generate(text, g)
    return np.array(a.samples, dtype=np.float32), a.sample_rate

# ---------- reconnaissance ----------
_asr = None
def asr():
    global _asr
    if _asr is None:
        from faster_whisper import WhisperModel
        _asr = WhisperModel(T + 'asr/whisper', device='cpu', compute_type='int8', cpu_threads=2)
    return _asr

def to16k(s, sr):
    from scipy.signal import resample_poly
    from math import gcd
    s = np.asarray(s, dtype=np.float32)
    if sr != 16000:
        g = gcd(16000, sr); s = resample_poly(s, 16000 // g, sr // g).astype(np.float32)
    return s

def transcribe(s, sr, lang='fr', prompt=None):
    x = to16k(s, sr)
    x = np.concatenate([np.zeros(4800, np.float32), x, np.zeros(4800, np.float32)])
    segs, _ = asr().transcribe(x, language=lang, beam_size=1, initial_prompt=prompt,
                               condition_on_previous_text=False, without_timestamps=True)
    return ' '.join(z.text.strip() for z in segs).strip()

# ---------- phonèmes ----------
_ph_ready = False
def phon(text, lang='fr'):
    global _ph_ready
    if not _ph_ready:
        import espeakng_loader
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        try: EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        except Exception: pass
        _ph_ready = True
    from phonemizer import phonemize
    t = text.replace('œ', 'oe').replace('’', "'")
    p = phonemize(t, language='fr-fr' if lang == 'fr' else 'en-us', backend='espeak', strip=True, preserve_punctuation=False)
    p = re.sub(r'\(.*?\)', '', p)             # bascules de langue d'espeak
    p = p.replace(' ', '').replace('ː', '').replace('ˈ', '').replace('ˌ', '')
    # neutralisations : oppositions que ni l'oreille d'un enfant ni Whisper ne tranchent
    for a, b in [('ɛ', 'e'), ('ɔ', 'o'), ('ɑ̃', 'ã'), ('ɑ', 'a'), ('œ̃', 'ɛ̃'), ('ø', 'œ'), ('ə', 'œ'), ('ɛ̃', 'ẽ')]:
        p = p.replace(a, b)
    return p

def lev(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p = d[:]; d[0] = i
        for j, y in enumerate(b, 1):
            d[j] = min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (x != y))
    return d[-1]

def per(expected, hyp, lang='fr'):
    """Taux d'erreur en phonèmes ; on prend le meilleur de deux lectures (avec et sans liaisons)."""
    b = phon(hyp, lang) if hyp else ''
    a = phon(expected, lang)
    best = lev(a, b) / max(1, len(a))
    words = re.findall(r"[\w'’-]+", expected)
    if len(words) > 1:
        a2 = ''.join(phon(w, lang) for w in words)
        b2 = ''.join(phon(w, lang) for w in re.findall(r"[\w'’-]+", hyp or ''))
        best = min(best, lev(a2, b2) / max(1, len(a2)), lev(a2, b) / max(1, len(a2)), lev(a, b2) / max(1, len(a)))
    return best, a, b

def trim(s, sr, thr=0.012, pad=0.06):
    """Coupe les silences de début et de fin (garde une petite marge)."""
    w = int(sr * 0.01); n = len(s) // w
    if n < 3: return s
    e = np.abs(s[:n * w]).reshape(n, w).max(axis=1)
    idx = np.where(e > thr)[0]
    if len(idx) == 0: return s
    a = max(0, idx[0] * w - int(pad * sr)); b = min(len(s), (idx[-1] + 1) * w + int(pad * 1.6 * sr))
    return s[a:b]

def normalize(s, target=0.09):
    """Niveau homogène d'un clip à l'autre (RMS sur les parties actives)."""
    act = s[np.abs(s) > 0.02]
    if len(act) < 100: return s
    g = target / (np.sqrt((act ** 2).mean()) + 1e-9)
    g = min(g, 0.97 / (np.abs(s).max() + 1e-9))
    return (s * g).astype(np.float32)

# ---------- mots courts : synthèse dans une phrase porteuse puis découpe ----------
def silences(s, sr, thr=0.015, minlen=0.07):
    w = int(sr * 0.005); n = len(s) // w
    e = np.abs(s[:n * w]).reshape(n, w).max(axis=1) < thr
    runs = []; i = 0
    while i < n:
        if e[i]:
            j = i
            while j < n and e[j]: j += 1
            if (j - i) * 0.005 >= minlen: runs.append((i * w, j * w))
            i = j
        else: i += 1
    return runs

def words_ts(s, sr, lang='fr'):
    x = to16k(s, sr)
    segs, _ = asr().transcribe(x, language=lang, beam_size=1, word_timestamps=True, condition_on_previous_text=False)
    out = []
    for z in segs:
        for w in (z.words or []): out.append((w.word.strip(), w.start, w.end))
    return out

def synth_tail(target, lang='fr', carrier=None, sid=3, speed=0.92, steps=10):
    """Synthétise « porteuse : cible. » et renvoie (cible seule, transcription entière, texte entier)."""
    if carrier is None: carrier = 'Écoute bien : ' if lang == 'fr' else 'Listen carefully: '
    full = carrier + target + '.'
    s, sr = synth(full, lang, sid, speed, steps)
    ws = words_ts(s, sr, lang)
    hyp = ' '.join(w for w, _, _ in ws)
    ncar = len(carrier.replace(':', ' ').split())
    runs = [r for r in silences(s, sr) if r[0] > 0.25 * sr and r[1] < len(s) - 0.05 * sr]
    if not runs: return None, hyp, full
    if len(ws) > ncar: tb = ws[ncar][1] * sr
    else: tb = 0.55 * len(s)
    r = min(runs, key=lambda r: abs((r[0] + r[1]) / 2 - tb))
    cut = max(r[0], r[1] - int(0.05 * sr))
    return s[cut:], hyp, full

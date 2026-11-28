"""Version rapide : synthétise les phrases en attente puis les fait relire PAR LOTS
(plusieurs clips mis bout à bout pour une seule passe de reconnaissance).
Ce qui ne passe pas le contrôle est repris un par un par tts_build.build()."""
import json, os, sys, time, re
import numpy as np, soundfile as sf
import tts_lib as L, tts_build as B

SR = 44100
def cut_tail(s, tb):
    runs = [r for r in L.silences(s, SR) if r[0] > 0.25 * SR and r[1] < len(s) - 0.05 * SR]
    if not runs: return None
    r = min(runs, key=lambda r: abs((r[0] + r[1]) / 2 - tb))
    return s[max(r[0], r[1] - int(0.05 * SR)):]

def prepare(item):
    l, t, kind = item['l'], item['t'], item['kind']
    raw = t[1:] if kind == 's' else t
    txt = B.tts_text(raw) if l == 'fr' else raw
    bare = kind == 's' or (B.nwords(raw) <= 3 and not raw.rstrip().endswith(('.', '!', '?')))
    if bare:
        car = (B.CARRIERS_FR if l == 'fr' else B.CARRIERS_EN)[0]
        full = car + txt + '.'
        s, sr = L.synth(full, l, B.SID, B.SPEED, 10)
        return dict(item=item, s=s, bare=True, car=car, target=txt, form=full)
    form = txt if txt.rstrip().endswith(('.', '!', '?')) else txt[0].upper() + txt[1:] + '.'
    s, sr = L.synth(form, l, B.SID, B.SPEED, 10)
    return dict(item=item, s=s, bare=False, form=form)

def flush(batch, lang, stats):
    gap = np.zeros(int(0.9 * SR), np.float32); parts = []; pos = 0
    for b in batch:
        b['a'] = pos / SR; parts.append(b['s']); pos += len(b['s']); b['b'] = pos / SR; parts.append(gap); pos += len(gap)
    words = L.words_ts(np.concatenate(parts), SR, lang)
    for b in batch:
        ws = [(w, st - b['a'], en - b['a']) for (w, st, en) in words if b['a'] - 0.25 <= (st + en) / 2 <= b['b'] + 0.25]
        it = b['item']; k = B.key(it['l'], it['t']); out = None
        if b['bare']:
            ncar = len(b['car'].replace('…', ' ').split())
            tail_h = ' '.join(w for w, _, _ in ws[ncar:])
            if len(ws) > ncar:
                tail = cut_tail(b['s'], ws[ncar][1] * SR)
                if tail is not None:
                    p, a, _ = L.per(b['target'], tail_h, it['l']); d = len(tail) / SR
                    if 0.16 <= d <= 0.5 + 0.2 * max(1, len(a)) and B.good_enough(p, it): out = (tail, p, tail_h, 'tail:' + b['car'].strip())
        else:
            hyp = ' '.join(w for w, _, _ in ws); p, _, _ = L.per(b['form'], hyp, it['l'])
            if B.good_enough(p, it): out = (b['s'], p, hyp, 'direct:10/%.2f' % B.SPEED)
        if out:
            s = L.normalize(L.trim(out[0], SR)); sf.write(os.path.join(B.CACHE, k + '.wav'), s, SR)
            json.dump({'k': k, 'l': it['l'], 't': it['t'], 'per': round(float(out[1]), 3), 'hyp': out[2], 'how': 'lot/' + out[3], 'tries': 1, 'dur': round(len(s) / SR, 2), 'ok': True}, open(os.path.join(B.CACHE, k + '.json'), 'w'), ensure_ascii=False)
            stats['ok'] += 1
        else: stats['retry'].append(it)

if __name__ == '__main__':
    items = json.load(open(os.path.join(B.ROOT, 'build', 'speech.json')))
    todo = [x for x in items if not os.path.exists(os.path.join(B.CACHE, B.key(x['l'], x['t']) + '.json'))]
    print('à enregistrer :', len(todo), flush=True)
    stats = {'ok': 0, 'retry': []}; t0 = time.time()
    for lang in ('fr', 'en'):
        batch = []; dur = 0
        for i, it in enumerate([x for x in todo if x['l'] == lang]):
            b = prepare(it); d = len(b['s']) / SR
            if batch and dur + d + 0.9 > 24: flush(batch, lang, stats); batch = []; dur = 0; print('  %d validés par lot, %d à reprendre, %.0f s' % (stats['ok'], len(stats['retry']), time.time() - t0), flush=True)
            batch.append(b); dur += d + 0.9
        if batch: flush(batch, lang, stats)
    print('lots terminés : %d validés, %d à reprendre un par un (%.0f s)' % (stats['ok'], len(stats['retry']), time.time() - t0), flush=True)
    bad = 0
    for i, it in enumerate(stats['retry']):
        m = B.build(it)
        if not m['ok']: bad += 1
        print('%4d/%d %s per=%.2f tries=%d [%s] %r -> %r' % (i + 1, len(stats['retry']), 'OK ' if m['ok'] else 'BAD', m['per'], m['tries'], m['l'], m['t'][:50], m['hyp'][:50]), flush=True)
    print('terminé : %d douteux, %.0f s au total' % (bad, time.time() - t0), flush=True)

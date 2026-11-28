"""Enregistre seulement les phrases NOUVELLES (absentes du paquet audio/pack.json),
avec le même contrôle que tts_fix (réécoute par reconnaissance vocale, autres graphies si besoin).
Utile quand l'atelier a été remonté depuis la sauvegarde : les anciens clips ne sont plus qu'en MP3 dans le paquet."""
import json, os, sys, time
import tts_build as B, tts_fix as F
items = json.load(open(os.path.join(B.ROOT, 'build', 'speech.json')))
pp = os.path.join(B.ROOT, 'audio', 'pack.json'); pack = json.load(open(pp)) if os.path.exists(pp) else {}
todo = [x for x in items if B.key(x['l'], x['t']) not in pack and not (os.path.exists(F.meta_path(x)) and F.load_meta(x).get('ok') and '--redo' not in sys.argv)]
print('nouvelles phrases à enregistrer :', len(todo), flush=True); t0 = time.time(); bad = []
for i, it in enumerate(todo):
    m = F.repair(it)
    if not m['ok']: bad.append(it['t'])
    print('%3d/%d %s per=%.2f essais=%d %.2fs %r -> %r [%s]' % (i + 1, len(todo), 'OK ' if m['ok'] else 'BAD', m['per'], m['tries'], m['dur'], it['t'][:70], m['hyp'][:60], m['how'][:36]), flush=True)
print('terminé en %.0f s — douteux : %s' % (time.time() - t0, bad), flush=True)

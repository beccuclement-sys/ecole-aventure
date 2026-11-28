"""Range toutes les sources et tous les outils dans build/extra/sources.json (publié avec la copie de secours)."""
import json, glob, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
ver = re.search(r"APP_VERSION = '([^']+)'", open('src/00_core.js', encoding='utf-8').read()).group(1)
out = {'note': 'Sources complètes École Aventure v%s. Reconstruire : écrire chaque fichier, extraire le paquet audio de index.html (window.__EA_AUDIO → audio/pack.json), puis python3 tools/build.py. Nouvelles phrases : node tools/collect.js, python3 tools/tts_new.py, python3 tools/pack.py 32k. Modèles de voix : paquets npm @3sln/donki-lle-voice-multi(-2,-3) (Supertonic 3, morceaux base64 listés dans voice.js) et @skillninja/shortmovie-telop-model-p0..p3 (Whisper small, model.bin en 4 parts), chemins dans tools/tts_lib.py. repo/ = fichiers du dépôt GitHub beccuclement-sys/ecole-aventure à pousser avec index.html.' % ver, 'files': {}}
for pat in ['src/*', 'tools/*.py', 'tools/*.js', 'dashboard/*.html', 'doc/*.md', 'idees/*.html']:
    for f in sorted(glob.glob(pat)): out['files'][f] = open(f, encoding='utf-8').read()
for f in ['sw.js', 'DEPLOY.md', 'version.json', 'CLAUDE.md']: out['files']['repo/' + f] = open('build/extra/repo/' + f, encoding='utf-8').read()
metas = {m['k']: m for m in (json.load(open('audio/meta.json')) if os.path.exists('audio/meta.json') else [])}
for f in sorted(glob.glob('audio/cache/*.json')):
    m = json.load(open(f)); metas[m['k']] = {k: m[k] for k in ('k', 'l', 't', 'how', 'per', 'dur', 'sp') if k in m}
json.dump(list(metas.values()), open('audio/meta.json', 'w'), ensure_ascii=False)
out['files']['audio/meta.json'] = json.dumps(list(metas.values()), ensure_ascii=False)
json.dump(out, open('build/extra/sources.json', 'w'), ensure_ascii=False)
print('v%s — %d fichiers — %d Ko' % (ver, len(out['files']), os.path.getsize('build/extra/sources.json') // 1024))

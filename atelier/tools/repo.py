"""Prépare build/extra/repo/ : les fichiers exacts à déposer dans le dépôt GitHub (index.html, sw.js, DEPLOY.md, version.json).
version.json est lu en premier par la tâche de mise en ligne : version, date et empreintes md5 des fichiers."""
import json, os, re, sys, hashlib, shutil, datetime
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(ROOT)
ver = re.search(r"APP_VERSION = '([^']+)'", open('src/00_core.js', encoding='utf-8').read()).group(1)
R = 'build/extra/repo'; os.makedirs(R, exist_ok=True)
html = open('build/index.html', encoding='utf-8').read()
assert html.startswith('<!DOCTYPE html>\n<html lang="fr">') and 'ECOLE_AVENTURE_OTA_OK' in html and ("APP_VERSION = '%s'" % ver) in html
shutil.copyfile('build/index.html', R + '/index.html')
for f in ['sw.js', 'DEPLOY.md']:                 # dans le dépôt GitHub, ces deux fichiers vivent à la racine
    if not os.path.exists(R + '/' + f): shutil.copyfile('../' + f, R + '/' + f)
sw = open(R + '/sw.js', encoding='utf-8').read()
sw = re.sub(r'(Service worker École Aventure v)[\d.]+', r'\g<1>' + ver, sw); sw = re.sub(r"(const CACHE = 'ecole-aventure-v)[\d.]+'", r"\g<1>" + ver + "'", sw)
assert sw.count(ver) == 2; open(R + '/sw.js', 'w', encoding='utf-8').write(sw)
md5 = lambda f: hashlib.md5(open(R + '/' + f, 'rb').read()).hexdigest()
info = {'version': ver, 'date': datetime.date.today().isoformat(), 'md5': {f: md5(f) for f in ['index.html', 'sw.js', 'DEPLOY.md']}, 'octets': {'index.html': os.path.getsize(R + '/index.html')}}
json.dump(info, open(R + '/version.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(info, ensure_ascii=False))
if '--racine' in sys.argv:                        # atelier rangé dans le dépôt : pose les quatre fichiers à la racine, prêts à committer
    assert os.path.exists('../.git') and os.path.exists('../manifest.webmanifest'), 'la racine du dépôt est introuvable'
    for f in ['index.html', 'sw.js', 'DEPLOY.md', 'version.json']: shutil.copyfile(R + '/' + f, '../' + f)
    print('fichiers posés à la racine du dépôt')

"""Ressort le paquet audio (audio/pack.json) d'un index.html déjà fabriqué. Usage : python3 tools/unpack.py [chemin/index.html]
Dans le dépôt GitHub, le fichier de départ est ../index.html (la version en ligne)."""
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'index.html')
html = open(src, encoding='utf-8').read()
m = re.search(r'window\.__EA_AUDIO\s*=\s*(\{.*?\});?\s*</script>', html, re.S)
assert m, 'paquet audio introuvable dans ' + src
pack = json.loads(m.group(1)); os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
json.dump(pack, open(os.path.join(ROOT, 'audio', 'pack.json'), 'w'), separators=(',', ':'))
print('%d clips ressortis de %s' % (len(pack), src))

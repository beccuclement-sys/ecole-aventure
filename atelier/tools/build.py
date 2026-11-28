"""Assemble le fichier unique index.html (+ variante « page claude.ai ») et y grave les enregistrements."""
import os, re, json, base64, sys, subprocess, hashlib
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SRC = os.path.join(ROOT, 'src'); OUT = os.path.join(ROOT, 'build'); os.makedirs(OUT, exist_ok=True)
JS = ['00_core.js','10_vocab.js','20_gfx.js','25_trace.js','21_gen_A.js','22_gen_B_math.js','23_gen_B_lire.js','24_gen_B_autres.js','30_engine.js','40_game.js','45_arcade.js','50_audio.js','60_art.js','70_ui.js','72_ui_play.js','74_ui_rewards.js','76_ui_arcade.js','85_sync.js','80_parent.js','90_init.js']
rd = lambda f: open(os.path.join(SRC, f), encoding='utf-8').read()
head = rd('head.html')
js = '\n'.join(rd(f) for f in JS)
SYNC_URL = 'https://ecole-aventure-default-rtdb.europe-west1.firebasedatabase.app/famille-Tuconnais7!/ea4.json'
js = js.replace('__SYNC_B64__', base64.b64encode(SYNC_URL.encode()).decode())
version = re.search(r"APP_VERSION = '([^']+)'", js).group(1)
pack = {}
pp = os.path.join(ROOT, 'audio', 'pack.json')
if os.path.exists(pp) and '--no-audio' not in sys.argv: pack = json.load(open(pp))
audio = '<script>window.__EA_AUDIO=' + json.dumps(pack, separators=(',', ':')) + ';</script>\n'
full = head + audio + '<script>\n' + js + '\n</script>\n</body>\n</html>\n'
hosted = full.replace('<meta name="theme-color" content="#f3eefc">', '<meta name="theme-color" content="#f3eefc">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(hosted)
# variante artefact : sans doctype/html/head/body (la plateforme ajoute le squelette)
style = re.search(r'<style>[\s\S]*?</style>', head).group(0)
body = head[head.index('<body>') + 6:]
art = '<title>École Aventure</title>\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n' + style + body + audio + '<script>\n' + js + '\n</script>\n'
open(os.path.join(OUT, 'artifact.html'), 'w', encoding='utf-8').write(art)
print('build OK — v%s — %d clips — index.html %.2f Mo — artifact.html %.2f Mo' % (version, len(pack), len(hosted.encode()) / 1e6, len(art.encode()) / 1e6))

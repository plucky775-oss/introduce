"""Create a self-contained copy of the Powercat guide. Uses only Python's standard library."""
import base64
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent
app = root
def uri(name):
    path = app / 'assets' / name
    kind = {'.webp':'image/webp', '.woff2':'font/woff2', '.svg':'image/svg+xml'}[path.suffix]
    return 'data:' + kind + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')

html = (app / 'index.html').read_text()
html = re.sub('<link rel="preload".*?>','',html)
css = (app / 'style.css').read_text()
html = html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
for name in ['island.webp','mobile.webp','cat.webp','kepco.svg','pretendard.woff2']:
    html = html.replace('assets/'+name,uri(name))

scenes = [uri('scene'+str(i)+'.webp') for i in range(8)]
html=html.replace('  <script src="icons.js"', '<script>const sceneData='+json.dumps(scenes)+'</script>\n  <script src="icons.js"')
for file in ['icons.js','content.js','app.js','guide-rules.js','guide.js']:
    js = (app / file).read_text()
    js = js.replace('assets/scene${i}.webp','${sceneData[i]}').replace('assets/scene7.webp','${sceneData[7]}')
    js = js.replace('assets/scene${scene}.webp','${sceneData[scene]}').replace('assets/cat.webp',uri('cat.webp'))
    html = html.replace('<script src="'+file+'"></script>','<script>'+js+'</script>')
for path in (app/'assets').glob('*LICENSE.txt'):
    html+='\n<!-- '+path.name+'\n'+path.read_text()+' -->'
assert 'assets/' not in html
(root/'KEPCO-Energy-World.html').write_text(html)


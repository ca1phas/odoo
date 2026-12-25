#!/usr/bin/env python3
"""Copy the result page into the repository as one file that opens with a double click, and write the hand-over document."""
import base64, collections, json, re, shutil, sys
from pathlib import Path
H=Path(__file__).resolve().parent; SITE=H/'site'; UAT=H.parent/'uat'; REPO=Path('/home/user/odoo/nocoly'); OUT=REPO/'artifacts/ems-user-flow-test'
BUILD='''#!/usr/bin/env python3
"""Put the page together: src/ + data.json -> index.html, one file that opens with a double click.   python3 build.py"""
import base64, re
from pathlib import Path
H = Path(__file__).resolve().parent; S = H / 'src'
css = re.sub(r'url\\("(fonts/[^"]+)"\\)', lambda m: 'url("data:font/woff2;base64,' + base64.b64encode((S / m[1]).read_bytes()).decode() + '")', (S / 'style.css').read_text('utf-8'))
page = (S / 'page.html').read_text('utf-8'); data = (H / 'data.json').read_text('utf-8').replace('</', '<\\\\/')
for old, new in (('<link rel="stylesheet" href="style.css">', '<style>\\n' + css + '\\n</style>'),
                 ('<script src="app.js"></script>', '<script type="application/json" id="data">' + data + '</script>\\n<script>\\n' + (S / 'app.js').read_text('utf-8').replace('</script', '<\\\\/script') + '\\n</script>')):
    assert page.count(old) == 1, old
    page = page.replace(old, new)
(H / 'index.html').write_text(page, 'utf-8'); print('index.html', len(page.encode()) // 1024, 'KB')
'''
(OUT/'src/fonts').mkdir(parents=True,exist_ok=True)
for a,b in (('index.html','src/page.html'),('app.js','src/app.js'),('style.css','src/style.css'),('data.json','data.json')): shutil.copyfile(SITE/a,OUT/b)
for f in (SITE/'fonts').iterdir(): shutil.copyfile(f,OUT/'src/fonts'/f.name)
(OUT/'build.py').write_text(BUILD,'utf-8')
import subprocess; print(subprocess.run([sys.executable,str(OUT/'build.py')],capture_output=True,text=True,check=True).stdout.strip())

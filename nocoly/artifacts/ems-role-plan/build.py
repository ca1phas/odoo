#!/usr/bin/env python3
"""Put the page together: src/ + data.json -> index.html, one file that opens with a double click.   python3 build.py"""
import base64, re
from pathlib import Path
H = Path(__file__).resolve().parent; S = H / 'src'
css = re.sub(r'url\("(fonts/[^"]+)"\)', lambda m: 'url("data:font/woff2;base64,' + base64.b64encode((S / m[1]).read_bytes()).decode() + '")', (S / 'style.css').read_text('utf-8'))
page = (S / 'page.html').read_text('utf-8'); data = (H / 'data.json').read_text('utf-8').replace('</', '<\\/')
for old, new in (('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '\n</style>'),
                 ('<script src="app.js"></script>', '<script type="application/json" id="data">' + data + '</script>\n<script>\n' + (S / 'app.js').read_text('utf-8').replace('</script', '<\\/script') + '\n</script>')):
    assert page.count(old) == 1, old
    page = page.replace(old, new)
(H / 'index.html').write_text(page, 'utf-8'); print('index.html', len(page.encode()) // 1024, 'KB')

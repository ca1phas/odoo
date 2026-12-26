#!/usr/bin/env python3
"""Pages of Word files side by side in one picture.   python3 look.py <out.jpg> <dpi> <columns> <file.docx[:page]> …"""
import os, subprocess, sys, tempfile
from PIL import Image
out, dpi, cols, *files = sys.argv[1:]; cols = int(cols); by = {}
for f in {x.rsplit(':', 1)[0] if ':' in x else x for x in files}:
    pdf = os.path.dirname(f) + 'pdf/' + os.path.basename(f)[:-5] + '.pdf'
    if not os.path.exists(pdf) or os.path.getmtime(pdf) < os.path.getmtime(f): by.setdefault(os.path.dirname(f) + 'pdf', []).append(f)
for d, fs in by.items(): os.makedirs(d, exist_ok=True); subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', d, *fs], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=200)
ims = []
for x in files:
    f, pg = (x.rsplit(':', 1) + ['1'])[:2] if ':' in x else (x, '1'); pdf = os.path.dirname(f) + 'pdf/' + os.path.basename(f)[:-5] + '.pdf'; t = tempfile.mktemp()
    subprocess.run(['pdftoppm', '-r', dpi, '-f', pg, '-l', pg, '-png', '-singlefile', pdf, t], check=True); ims.append(Image.open(t + '.png').convert('RGB')); os.remove(t + '.png')
w, h = max(i.width for i in ims) + 10, max(i.height for i in ims) + 10; rows = (len(ims) + cols - 1) // cols; im = Image.new('RGB', (w * cols, h * rows), (110, 120, 130))
for k, i in enumerate(ims): im.paste(i, (k % cols * w + 5, k // cols * h + 5))
im.save(out, quality=85); print(out, im.size)

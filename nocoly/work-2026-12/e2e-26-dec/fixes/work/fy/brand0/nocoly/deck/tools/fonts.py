#!/usr/bin/env python3
"""Writes src/gen/fonts.js: the two fonts of the NOCOLY brand guide, ready to stand inside the plug-in.
    git clone --depth 1 https://github.com/mingdaocom/mingdao-brand-skill.git <folder>
    python3 tools/fonts.py <folder>            needs: pip install fonttools brotli
Inter goes in whole, as the guide gives it. Of Material Symbols (4 MB) only the icons named in src/ui/symbols.js go in."""
import base64, io, pathlib, re, shutil, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
HERE = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) != 2: sys.exit(__doc__)
assets = pathlib.Path(sys.argv[1]) / 'assets/common'; symbols = assets / 'icons/material-symbols'; inter = assets / 'fonts/nocoly/InterVariable.woff2'
names = sorted(set(re.findall(r"\w+: '(\w+)'", (HERE / 'src/ui/symbols.js').read_text('utf-8'))))
known = dict(l.split() for l in (symbols / 'codepoints.txt').read_text().splitlines() if l.strip())
wrong = [n for n in names if n not in known]
if wrong or not names: sys.exit(f'not in Material Symbols: {wrong}')
font = TTFont(symbols / 'MaterialSymbolsOutlined.ttf')
cmap = font.getBestCmap(); letters = {cmap[ord(c)] for c in ''.join(names)}
o = subset.Options(); o.layout_closure = False; o.layout_features = ['liga', 'rlig', 'ccmp']; o.flavor = 'woff2'; o.notdef_outline = True  # no closure: else the letters bring every icon back
s = subset.Subsetter(o); s.populate(glyphs=letters | {cmap[int(known[n], 16)] for n in names}); s.subset(font)
font = instancer.instantiateVariableFont(font, {'wght': 400, 'GRAD': 0, 'opsz': 24})  # the guide's fixed style; FILL stays, 1 means switched on
have = {g.LigGlyph for t in font['GSUB'].table.LookupList.Lookup for st in t.SubTable for ls in getattr(getattr(st, 'ExtSubTable', st), 'ligatures', {}).values() for g in ls}
if len(have) < len(names): sys.exit(f'only {len(have)} of {len(names)} icons can be written by name')
out = io.BytesIO(); font.flavor = 'woff2'; font.save(out)
uri = lambda b: 'data:font/woff2;base64,' + base64.b64encode(b).decode()
(HERE / 'src/gen/fonts.js').write_text('// Made by tools/fonts.py out of the NOCOLY brand guide; do not change it by hand. Licences: LICENSE-Inter.txt, LICENSE-Material-Symbols.txt beside it.\n'
    f"export const INTER = '{uri(inter.read_bytes())}';\nexport const MATERIAL_SYMBOLS = '{uri(out.getvalue())}';\n", 'utf-8')
shutil.copyfile(inter.with_name('LICENSE-Inter.txt'), HERE / 'src/gen/LICENSE-Inter.txt'); shutil.copyfile(symbols / 'LICENSE', HERE / 'src/gen/LICENSE-Material-Symbols.txt')
print(f'{len(names)} icons, {len(out.getvalue()) // 1024} KB; Inter {inter.stat().st_size // 1024} KB')

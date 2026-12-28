"""Dates in the notices and texts of Time Off, Employees and Fleet as DD/MM/YYYY (hours as hh:mm AM/PM) instead of "8 Mar 2027".   masterr_dates.py [--go] [workflow id …]"""
import sys, os, subprocess; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
G = json.load(open(f'{UAT}/fixes/work/masterr_months.json')); GO = '--go' in sys.argv; only = [a for a in sys.argv[1:] if not a.startswith('-')]
WANT = '6b2033e59f49f7a967ff3eb3 6b2a9ebcf628c04aa3b02a2c 6b203434406cffbe8aa832d1 6b2a9e41f628c04aa3af1fda 6b2a9e99becccd95cf80dac6 6b2032949f49f7a967ff32db 6b2bb811becccd95cf7009b9 6b2bb7bcbecccd95cf6f7ce1 6b2aa3f7f628c04aa3b77077 6b2aa9caf628c04aa3bdd65e 6b202c7d37de72479d009b0e 6b2ab333e4b29d3f7da16fef 6b2bb1e3ffa867db913dea38 6b2ab5c0becccd95cf9e874a'.split()
D = "('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear()"
R = [("d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear()", D),
     ("p.d + ' ' + MONTHS[p.m].slice(0, 3) + ' ' + p.y", "('0' + p.d).slice(-2) + '/' + ('0' + (p.m + 1)).slice(-2) + '/' + p.y"),
     ("d.getUTCDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()] + ' ' + d.getUTCFullYear()", D),
     ("return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : '';", "return m ? ('0' + (+m[1] % 12 || 12)).slice(-2) + ':' + m[2] + (+m[1] % 24 < 12 ? ' AM' : ' PM') : '';")]
def edit(c):
    n = 0
    for a, b in R:
        if a in c: assert c.count(a) == 1, a[:40]; c = c.replace(a, b); n += 1
    if len(re.findall(r'\bMONTHS\b', c)) == 1: c = re.sub(r"[ \t]*var MONTHS = \[[^\]]*\];[ \t]*\n", '', c)
    return c, n
def sample(c):
    out = []
    for name in ('date', 'said', 'show', 'written', 'clock'):
        if not re.search(r'function ' + name + r'\(', c): continue
        r = subprocess.run(['node', '-e', "var input={},output;try{" + c + "\n}catch(e){};try{console.log(" + name + "(" + ("'13:30'" if name == 'clock' else '9930') + "))}catch(e){console.log('ERR '+e.message)}"], capture_output=True, text=True); out.append(name + ' ' + (r.stdout.strip() or r.stderr.strip()[:90]))
    if 'text: d.getUTC' in c or "text: ('0'" in c:
        m = re.search(r"text: (.*?) \};", c, re.S); r = subprocess.run(['node', '-e', "var d=new Date(Date.UTC(2027,2,8));console.log(" + m.group(1) + ")"], capture_output=True, text=True); out.append('text ' + (r.stdout.strip() or r.stderr.strip()[:90]))
    return out
for wid in only or WANT:
    steps = G[wid]; news = {n: edit(c) for n, _, c in steps}
    if not GO: print(wid[-6:], [(name[:24], k, sample(c), '->', sample(news[n][0]), 'MONTHS left' if 'MONTHS' in news[n][0] else '') for n, name, c in steps for k in [news[n][1]]]); continue
    try:
        f = Flow(wid, 'MONTH-NAMES', lane='masterr'); names = []
        for n, name, _ in steps:
            c, k = edit(f.code(n));
            if k: f.set(n, lambda d: d.update(code=edit(d['code'])[0])); names.append(name)
        if names: f.publish(names, 'Dates in this text stand as DD/MM/YYYY')
        else: f.drop(); print('done before')
    except Stop as e: print('LEFT', wid, str(e)[:260]); (os.path.exists(f'{FIX}/locks/{wid}') and f.drop())

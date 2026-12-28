#!/usr/bin/env python3
"""run a stored flow of ANOTHER module again in my own browser (tag masterr); the results go to results/masterr.jsonl under the flow's own id
   masterr_run.py <module> <FLOW> [--upto n] [-s secs]"""
import sys, os, json, time, subprocess, urllib.request
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, R); a = sys.argv[1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
upto = int(opt('--upto', 0)); watch = min(int(opt('-s', 230)), 235); mod, flow = a
sys.argv = ['t', 'masterr']; from meter import guard; guard()
if os.path.exists(R + '/STOP'): sys.exit('STOP: ' + open(R + '/STOP').read())
P = json.load(open(R + '/ports.json'))['masterr']; O = urllib.request.build_opener(urllib.request.ProxyHandler({}))
call = lambda p, b=b'': json.load(O.open(urllib.request.Request(f'http://127.0.0.1:{P}{p}', data=b, method='POST'), timeout=25))
txt = open(f'{R}/tests/{mod}/{flow}.js', encoding='utf-8').read(); parts = [x.split('\n', 1)[1].strip('\n') if '\n' in x else '' for x in txt.split('// ═══ part ')[1:]]
r = call('/start', json.dumps(dict(flow=flow, run='new', upto=upto, code='\n'.join('{\n' + p + '\n}' for p in parts))).encode())
if r.get('error'): sys.exit(r['error'])
t0 = time.time()
while time.time() - t0 < watch:
    r = call('/poll')
    for l in r.get('lines') or []: print(l[:420], flush=True)
    if r.get('done'): break
else: print('… still running: ./t masterr --wait')

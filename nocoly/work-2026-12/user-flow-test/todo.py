#!/usr/bin/env python3
"""./todo.py <lane> [--gaps] list with states;  ./todo.py <lane> <ID> the whole finding;  ./todo.py all  counts"""
import json, os, re, sys, glob, collections
R=os.path.dirname(os.path.abspath(__file__)); L=json.load(open(f'{R}/fixes/lanes.json')); T={}; C={}
for p in glob.glob(f'{R}/verdicts/*.json'):
    for y in json.load(open(p))['findings']: T[y['id']]=y
for p in glob.glob(f'{R}/recheck/*.json'):
    for c in json.load(open(p))['checks']: C[c['id']]=c
S={}
for p in glob.glob(f'{R}/fixes/*.jsonl'):
    if p.endswith(('changes.jsonl','verify.jsonl','extra.jsonl')): continue
    for l in open(p,encoding='utf-8'):
        if l.strip():
            o=json.loads(l)
            if o['id'] not in S or o['at']>=S[o['id']]['at']: S[o['id']]=o      # the newest word on a finding, whichever lane wrote it
V={}
if os.path.exists(f'{R}/fixes/verify.jsonl'):
    for l in open(f'{R}/fixes/verify.jsonl',encoding='utf-8'):
        if l.strip(): o=json.loads(l); V[o['id']]=o
def st(i):
    s=S.get(i); v=V.get(i)
    if s and v and not v['ok'] and v['at']>s['at']: return 'BACK: '+v['seen'][:150]
    return s['state'] if s else 'open'
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('--')]
    if '--unchecked' in sys.argv or '--back' in sys.argv:      # what the second tester still has to see / what came back
        for i in L[a[0]].get('bugs',[])+L[a[0]].get('gaps',[]):
            s=S.get(i); v=V.get(i)
            if '--back' in sys.argv and st(i).startswith('BACK'): print(i, st(i))
            if '--unchecked' in sys.argv and s and s['state'] in ('done','partly','already_fixed') and (not v or v['at']<s['at']) and 'browser by Teh Li Wei' not in (s.get('seen') or ''): print(f"{i:13}{s['state']:14}| {T[i]['title'][:100]}")
        sys.exit()
    if a[0]=='all':
        for l,d in L.items(): print(f"{l:9}", *[f"{k} {dict(collections.Counter(st(i).split(':')[0] for i in d[k]))}" for k in ('bugs','gaps') if d.get(k)])
    elif len(a)>1:
        y=T[a[1]]; print(f"{y['id']} ({y['kind']}, seen in {y['flow']} step {y.get('step')}, sits with {y['owner']})  state: {st(y['id'])}")
        for k in ('title','happens','should','effect','repeat','cause','where'): print(f"{k.upper()}: {y.get(k)}")
        print('EVIDENCE:', '; '.join(map(str,y.get('evidence') or []))[:600]); c=C.get(y['id'])
        if c: print(f"SECOND CHECK {c.get('at')}: {c['result']}, cause {c.get('cause_ok')}: {c.get('seen')} {c.get('note','')} records {c.get('records')}")
        if y['id'] in S: print('LOGGED:', json.dumps(S[y['id']],ensure_ascii=False)[:1200])
        if y['id'] in V: print('VERIFIED:', json.dumps(V[y['id']],ensure_ascii=False)[:700])
    else:
        k='gaps' if '--gaps' in sys.argv else 'bugs'
        for i in L[a[0]][k]: print(f"{i:12} {st(i)[:170]:9} | {T[i]['title'][:120]}")

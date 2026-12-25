#!/usr/bin/env python3
"""Check flows/<module>.json: shape, and which worksheets, buttons and pages of the module no flow mentions."""
import json,sys,os,re
R=os.path.dirname(os.path.abspath(__file__)); M=json.load(open(f'{R}/modules.json'))['modules']; menu=json.load(open(f'{R}/snap/menu.json')); by={r['name']:r for r in menu if r['type']==0}
tot=[0,0]
for k in (sys.argv[1:] or M):
    p=f'{R}/flows/{k}.json'
    if not os.path.exists(p): print(f'{k}: no flows yet'); continue
    d=json.load(open(p)); bad=[]; ids=[f['id'] for f in d['flows']]
    if len(set(ids))!=len(ids): bad.append('double flow ids')
    for f in d['flows']:
        for key in ('id','name','who','goal','kind','steps','covers'):
            if not f.get(key): bad.append(f"{f.get('id')}: no {key}")
        for s in f['steps']:
            if not (s.get('do') and s.get('expect') and s.get('no') is not None): bad.append(f"{f['id']} step {s.get('no')}: incomplete")
    txt=json.dumps(d,ensure_ascii=False).lower(); nc=json.dumps(d.get('not_covered',[]),ensure_ascii=False).lower()
    ws=[w for w in M[k]['worksheets'] if w.lower() not in txt]; pg=[w for w in M[k]['pages'] if w.lower() not in txt]; bt=[]
    for w in M[k]['worksheets']:
        for b in json.load(open(f"{R}/snap/ws/{by[w]['id']}.json"))['btns'] or []:
            if b['name'].lower() not in txt: bt.append(f"{w} › {b['name']}")
    n=sum(len(f['steps']) for f in d['flows']); tot[0]+=len(ids); tot[1]+=n
    ref=sum(s.get('type')=='refusal' for f in d['flows'] for s in f['steps'])
    print(f"{k}: {len(ids)} flows, {n} steps ({ref} refusals), not_covered listed {len(d.get('not_covered',[]))}; shape {'ok' if not bad else bad[:6]}"); 
    if ws: print('   worksheets never named:',', '.join(ws))
    if pg: print('   pages never named:',', '.join(pg))
    if bt: print('   buttons never named:',', '.join(bt))
print('total flows',tot[0],'steps',tot[1])

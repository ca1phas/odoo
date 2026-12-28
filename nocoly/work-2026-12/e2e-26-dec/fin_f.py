#!/usr/bin/env python3
"""fields of a worksheet in short: ./fin_f.py <Worksheet> [word …]  (-r rules, -b buttons)"""
import json,sys,glob,re
a=sys.argv[1:]; R=[x for x in a if x in('-r','-b')]; a=[x for x in a if x not in R]
P='/tmp/claude-0/s/540252497051/scratchpad/uft/snap/'
idx={}
for f in glob.glob(P+'ws/*.json'):
    d=json.load(open(f)); i=d['info']; i=i.get('data',i); idx[i['name']]=(f,d,i)
f,d,i=idx[a[0]]; w=a[1:]
T=i['template']['controls'] if 'template' in i else i['controls']
nm={c['controlId']:c['controlName'] for c in T}
for c in T:
    if w and not any(x.lower() in c['controlName'].lower() for x in w): continue
    if not w and c['type'] in (22,52): continue
    s=c.get('advancedSetting') or {}
    o='' if c['type'] not in(9,10,11) else ' opts='+'/'.join(x['value'] for x in c.get('options',[]) if not x.get('isDeleted'))[:200]
    print(c['controlId'],c['type'],c['controlName'],'perm',c.get('fieldPermission'),'req' if c.get('required') else '','uniq' if c.get('unique') else '','show='+str(s.get('showtype')) if c['type'] in(29,34) else '','def='+str(s.get('defsource'))[:150] if s.get('defsource') else '','hint='+c.get('hint','')[:60] if c.get('hint') else '',o)
if '-b' in R:
    for b in d['btns']: print('BTN',b.get('btnId'),b.get('name'),b.get('workflowId'))

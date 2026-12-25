#!/usr/bin/env python3
"""read-only: texts written or told, and branch conditions, of one or more workflows"""
import sys,json,re,os
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
import concurrent.futures as cf
s=Session.load('nocoly'); R='/tmp/claude-0/s/904649822862/scratchpad/uat'
names={}; opts={}
for f in os.listdir(f'{R}/snap/ws'):
    for c in json.load(open(f'{R}/snap/ws/{f}'))['info']['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opts[o['key']]=o['value']
def rd(t):
    t=re.sub(r'\$[0-9a-f]{24}-([0-9a-zA-Z_]+)\$',lambda m:'{'+names.get(m.group(1),m.group(1))+'}',t)
    return re.sub(r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}',lambda m:opts.get(m.group(),m.group()),t)
CID={'1':'is','2':'is not','3':'contains','7':'not empty','8':'empty','9':'is','10':'is not','11':'<','12':'>','13':'<=','14':'>=','29':'ticked','30':'unticked','31':'rel not empty','32':'rel empty','33':'rel is','34':'rel is not'}
for wf in sys.argv[1].split(','):
    st=fn.get_nodes(s,wf); rows=[r for r in fn.summarize_flow_nodes(st,wf)['nodes'] if not r.get('detached')]
    def one(r):
        try:
            d=fn.get_node_detail(s,wf,r['id'],r['type']); return d.get('data',d)
        except Exception as e: return {}
    with cf.ThreadPoolExecutor(8) as ex: ds=list(ex.map(one,rows))
    print('=====',wf)
    for r,d in zip(rows,ds):
        p='  '*(r['depth']+1)
        t=r['type_name']
        if t=='BRANCH_ITEM' or t=='START':
            c=d.get('conditions') or d.get('operateCondition') or []
            txt=' OR '.join(' AND '.join(f"{x.get('nodeName','')}.{x.get('filedValue') or x.get('filedId')} {CID.get(str(x.get('conditionId')),x.get('conditionId'))} {[ (v.get('value') or {}).get('value') if isinstance(v.get('value'),dict) else (v.get('value') or (v.get('nodeName') or '')+'.'+(v.get('controlName') or '')) for v in x.get('conditionValues') or []] or ''}" for x in g) for g in c if g)
            print(f"{p}- {r['name']} [{t}] {txt}")
        elif t=='NOTICE':
            print(f"{p}- {r['name']} [NOTICE] to {[a.get('roleName') or a.get('entityName') for a in d.get('accounts') or []]}: {rd(d.get('sendContent') or '')}")
        elif t=='EMAIL': print(f"{p}- {r['name']} [EMAIL]")
        elif t=='ACTION':
            fs=[]
            for x in d.get('fields') or []:
                v='(cleared)' if x.get('isClear') else rd(str(x.get('fieldValue') or ''))  or f"{x.get('nodeName','')}.{x.get('fieldValueName','')}"
                fs.append(f"{names.get(x['fieldId'],x['fieldId'])} = {v}")
            print(f"{p}- {r['name']} [ACTION {r.get('action')}] {d.get('appName') or ''} :: "+' ; '.join(fs)[:6000])
        else: print(f"{p}- {r['name']} [{t} {r.get('action') or ''}]")

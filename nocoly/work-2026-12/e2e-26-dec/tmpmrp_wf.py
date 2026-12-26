#!/usr/bin/env python3
"""Read a workflow (read-only).  ./wf.py <workflow id or part of its name> [--detail] [--grep word]
   Prints its steps as a tree; --detail adds each step's conditions, field writes and code (long). Several ids: comma-separated."""
import json, os, sys, re, base64, concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
R=os.path.dirname(os.path.abspath(__file__)); W=json.load(open(f'{R}/snap/wfindex.json'))
a=[x for x in sys.argv[1:] if not x.startswith('--')]; det='--detail' in sys.argv
if not a: sys.exit(__doc__)
q=a[0]; W+=[dict(id=i,name='(new)',ws='?',kind='?',on=True,owner='?',modified='?',explain='') for i in q.split(',') if re.fullmatch('[0-9a-f]{24}',i) and i not in {w['id'] for w in W}]; sel=[w for w in W if w['id'] in q.split(',')] or [w for w in W if q.lower() in w['name'].lower()]
if len(sel)>8 or not sel: sys.exit(f'{len(sel)} workflows match:\n'+'\n'.join(f"{w['id']} {w['ws']} › {w['name']} [{w['kind']}, {'on' if w['on'] else 'off'}, {w['owner']}]" for w in sel[:60]))
s=Session.load('nocoly')
names={}
for f in os.listdir(f'{R}/snap/ws'):
    for c in json.load(open(f'{R}/snap/ws/{f}'))['info']['template']['controls']: names[c['controlId']]=c['controlName']
def rd(t): return re.sub(r'\b[0-9a-f]{24}\b',lambda m:names.get(m.group())+'«'+m.group()[-4:]+'»' if m.group() in names else m.group(),t)
DROP={'addControls','flowNodeAppDtos','advancedSetting','options','sourceEntityName','sourceTitleControlId','nodeType','appType','filedTypeId','spliceType','enumDefault','sorts','numberFieldValue','sourceType','sourceControlType','flowNodeList','appList','controls','formulaMap','outputFields','relationControls','flowNodeMap','sourceAppId','isException','resultTypeId','selectNodeObj','template','actionList','desc','companyId','processId','nodeId','errorMsg','iconColor','iconName'}
def slim(o,d=0):
    if isinstance(o,dict): return {k:slim(v,d+1) for k,v in o.items() if k not in DROP and v not in (None,'',[],{},False,0)}
    if isinstance(o,list): return [slim(x,d+1) for x in o[:60]]
    return o
for w in sel:
    st=fn.get_nodes(s,w['id']); rows=fn.summarize_flow_nodes(st,w['id'])['nodes']
    print(f"\n=== {w['ws']} › {w['name']} [{w['kind']}, {'on' if w['on'] else 'OFF'}] owner {w['owner']}, last changed {w['modified']} {w['id']}\n    {w['explain']}")
    rows=[r for r in rows if not r.get('detached')]
    if det:
        with cf.ThreadPoolExecutor(8) as ex: ds=list(ex.map(lambda r: _try(r) , rows)) if False else [None]*len(rows)
        def one(r):
            try: return fn.get_node_detail(s,w['id'],r['id'],r['type'])
            except Exception as e: return {'unreadable':str(e)[:120]}
        with cf.ThreadPoolExecutor(8) as ex: ds=list(ex.map(one,rows))
    for k,r in enumerate(rows):
        print('  '*(r['depth']+1)+f"- {r['name']} ({r['type_name']}{', '+str(r['action']) if r.get('action') else ''})")
        if det:
            d=ds[k]; d=d.get('data',d) if isinstance(d,dict) else d
            code=d.get('code') if isinstance(d,dict) else None
            if code:
                try: code=base64.b64decode(code).decode()
                except Exception: pass
                print('      code: '+code[:6000]); d={k2:v for k2,v in d.items() if k2!='code'}
            print('      '+rd(json.dumps(slim(d),ensure_ascii=False))[:60000])

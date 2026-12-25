#!/usr/bin/env python3
"""Compact read of a workflow (read-only): steps with conditions and writes in one line each. Usage: wfp.py id,id  """
import json, os, sys, re, base64, concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
R='/tmp/claude-0/s/904649822862/scratchpad/uat'; W=json.load(open(f'{R}/snap/wfindex.json'))
a=[x for x in sys.argv[1:] if not x.startswith('--')]
q=a[0]; sel=[w for w in W if w['id'] in q.split(',')] or [w for w in W if q.lower() in w['name'].lower()]
if len(sel)>12 or not sel: sys.exit(f'{len(sel)} match')
s=Session.load('nocoly')
names={}; wsn={}; opt={}
for f in os.listdir(f'{R}/snap/ws'):
    info=json.load(open(f'{R}/snap/ws/{f}'))['info']; wsn[f[:-5]]=info.get('name') or f
    for c in info['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opt[o['key']]=o['value']
COND={'1':'is','2':'is not','3':'contains','4':'not contains','5':'starts','6':'ends','7':'not empty','8':'empty','9':'is(num)','10':'!=','11':'<','12':'>','13':'<=','14':'>=','15':'between','16':'not between','17':'date=','18':'date!=','19':'date<','20':'date<=?','21':'?21','22':'>?','29':'ticked','30':'not ticked','31':'rel set','32':'rel empty','33':'rel is','34':'rel is not','41':'>date','42':'>=date','43':'is one of','44':'not one of'}
def nm(i): return names.get(i,i)
def rd(t):
    if t is None: return ''
    t=str(t)
    t=re.sub(r'\$([0-9a-f]{24})-([^$]+)\$',lambda m:'{'+nodes.get(m.group(1),m.group(1)[-4:])+'.'+nm(m.group(2))+'}',t)
    t=re.sub(r'\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b',lambda m:'«'+opt.get(m.group(),m.group())+'»',t)
    return re.sub(r'\b[0-9a-f]{24}\b',lambda m:names.get(m.group()) or wsn.get(m.group()) or m.group(),t)
def cval(v):
    if not isinstance(v,dict): return rd(v)
    if v.get('nodeId') or v.get('nodeName'): return '{'+str(v.get('nodeName'))+'.'+str(v.get('controlName') or nm(v.get('controlId')))+'}'
    x=v.get('value'); 
    if isinstance(x,dict): x=x.get('value') or x.get('name') or x
    return rd(x)
def conds(o):
    out=[]
    for g in o or []:
        if isinstance(g,dict) and 'conditions' in g: out.append(conds(g['conditions'])); continue
        t=[]
        for c in g:
            t.append(f"[{c.get('nodeName')}].{c.get('filedValue') or nm(c.get('filedId'))} {COND.get(str(c.get('conditionId')),c.get('conditionId'))} {'/'.join(cval(v) for v in c.get('conditionValues') or [])}".strip())
        out.append(' AND '.join(t))
    return ' OR '.join('('+x+')' for x in out)
nodes={}
for w in sel:
    st=fn.get_nodes(s,w['id']); rows=fn.summarize_flow_nodes(st,w['id'])['nodes']; rows=[r for r in rows if not r.get('detached')]
    for r in rows: nodes[r['id']]=r['name']
    print(f"\n=== {w['ws']} › {w['name']} [{w['kind']}, {'on' if w['on'] else 'OFF'}] {w['owner']}, {w['modified']} {w['id']}\n    {w['explain']}")
    def one(r):
        try: return fn.get_node_detail(s,w['id'],r['id'],r['type'])
        except Exception as e: return {'unreadable':str(e)[:120]}
    with cf.ThreadPoolExecutor(8) as ex: ds=list(ex.map(one,rows))
    for k,r in enumerate(rows):
        d=ds[k]; d=d.get('data',d) if isinstance(d,dict) else d
        if not isinstance(d,dict): d={}
        pre='  '*(r['depth']+1); line=f"{pre}- {r['name']} ({r['type_name']}{', '+str(r['action']) if r.get('action') else ''})"
        ex=[]
        if d.get('unreadable'): ex.append('UNREADABLE '+d['unreadable'])
        if d.get('appId'): ex.append('ws='+wsn.get(d['appId'],str(d['appId'])))
        if d.get('triggerId'): ex.append('trigger='+{'1':'new','2':'new/changed','4':'changed','3':'deleted'}.get(str(d['triggerId']),str(d['triggerId'])))
        if d.get('assignFieldIds'): ex.append('watch='+','.join(nm(x) for x in d['assignFieldIds']))
        if d.get('operateCondition'): ex.append('IF '+conds(d['operateCondition']))
        if d.get('conditions') : ex.append('IF '+conds(d['conditions']))
        if d.get('filters'): ex.append('FILTER '+conds(d['filters']))
        if d.get('selectNodeId'): ex.append('on={'+str(nodes.get(d['selectNodeId'],d['selectNodeId'][-4:]))+'}')
        if d.get('sorts'): ex.append('SORT '+rd(json.dumps(d['sorts'],ensure_ascii=False))[:200])
        if d.get('numberFieldValue') is not None and d.get('actionId')=='400': ex.append('limit '+str(d.get('numberFieldValue')))
        for f in d.get('fields') or []:
            v=f.get('fieldValue'); nv=f.get('fieldValueId')
            if f.get('nodeName') or (nv and not v): vv='{'+str(f.get('nodeName'))+'.'+str(f.get('fieldValueName') or nm(nv) or '')+'}'
            else: vv=rd(v)
            if vv in ('','{None.}') and not f.get('isClear'): continue
            ex.append(f"\n{pre}    {nm(f.get('fieldId'))} := {vv}{' [add]' if str(f.get('addType'))=='1' else ''}{' [CLEAR]' if f.get('isClear') else ''}")
        if d.get('fieldId'): ex.append('field='+nm(d['fieldId']))
        for kk in ('formulaValue','fieldValue','sendContent','content','subProcessId','subProcessName','executeType','nextExecute','startCondition','reFlow','isException','number','processId2'):
            if d.get(kk) not in (None,'',False,[],{}): ex.append(f"{kk}={rd(json.dumps(d[kk],ensure_ascii=False) if not isinstance(d[kk],str) else d[kk])[:700]}")
        for m in d.get('subProcessVariables') or []: ex.append(f"\n{pre}    var {m.get('controlName') or m.get('name')}")
        if d.get('accounts'): ex.append('TO '+rd(json.dumps([{k:x.get(k) for k in('fullName','entityName','entityId','roleName','controlName')} for x in d['accounts']],ensure_ascii=False))[:300])
        code=d.get('code')
        if code:
            try: code=base64.b64decode(code).decode()
            except Exception: pass
            ex.append(f"\n{pre}    inputs: "+rd(json.dumps([{x.get('name'):x.get('value')} for x in d.get('inputDatas') or []],ensure_ascii=False))[:900])
            ex.append(f"\n{pre}    code: "+code.replace('\n','\n'+pre+'      ')[:3500])
        print(line+' '+' | '.join(ex))

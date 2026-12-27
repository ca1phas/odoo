"""E2E-MRP-B2: the order for the rest keeps the sales order, the order it is made for and the reordering rule of the first one"""
import json,sys,copy; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn
W='6b2939bee4b29d3f7dd88f2f'; WANT={'6b2b5d634c38d63d3e808687':'Sales Order','6b2b5d5cbb0a1fd6d9c36095':'Made For','6b2b5d5cbb0a1fd6d9c36097':'Reordering Rule'}; BOM='bom_id'
f=Flow(W,'E2E-MRP-B2','mrpr')
try:
    n=f.id('The backorder'); d=f.d(n); src=[x for x in d['fields'] if x.get('alias')==BOM][0]; say('model:',json.dumps({k:v for k,v in src.items() if v not in (None,'',False,0,[],{})},ensure_ascii=False)[:500])
    have={x['fieldId']:x for x in d['fields']}; say('there now:',[(v,have.get(k,{}).get('fieldValueId') if k in have else 'no entry') for k,v in WANT.items()])
    def ch(x):
        for k,nm in WANT.items():
            e=[y for y in x['fields'] if y['fieldId']==k]; new=copy.deepcopy(src); new.update(fieldId=k,fieldName=nm if src.get('fieldName') else src.get('fieldName'),fieldValueId=k,fieldValueName=nm,alias=[c['alias'] for c in MO.controls if c['controlId']==k][0],desc='')
            if e and (e[0].get('fieldValueId') or e[0].get('fieldValue')): raise Stop(nm+' has a value already')
            if e: x['fields'][x['fields'].index(e[0])]=new
            else: x['fields'].append(new)
    MO=Sheet('Manufacturing Orders'); f.set(n,ch)
    got=[(x.get('alias'),x.get('type'),x.get('nodeName'),x.get('fieldValueName'),x.get('fieldValueId')) for x in f.det[n]['fields'] if x['fieldId'] in WANT]; say('  stored:',got)
    if len(got)!=3 or any(g[4] not in WANT for g in got): raise Stop('not stored as meant')
    if '--publish' in sys.argv: f.publish(['The backorder'],'The order for the rest keeps the sales order, the order it is made for and the reordering rule of the first one')
    else: f.diff(); f.drop()
except Exception: f.drop(); raise

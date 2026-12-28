"""E2E-WMS-B2: every warehouse gets its own operation type Repairs, found or made in the same place as its Manufacturing type (Odoo: repair/models/stock_warehouse.py)"""
import json,sys,copy; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fixlib import *
from mrpr_same import order_only
from mrpr_tree import cond
W='6b2b5df4ffa867db9106b50d'; OLD='Its Manufacturing operation type'; NEW='Its Repairs operation type'; KIND='c32d7a20-5157-5df4-b69f-b1434eb8f4ee'; PROD='b9867f5a-0378-4ebe-a0fe-a2a76c5d3e14'; CODE_='6ac322a55e337edf2bf1bdec'
f=Flow(W,'E2E-WMS-B2','mrpr')
try:
    if any(r['name']==NEW for r in f.rows): raise Stop('it is there already')
    m=f.d(OLD); st=f.rows[0]['id']; WN,SN=f'${st}-6ac322a5896787ba36304902$',f'${st}-6ac322a5896787ba36304903$'
    opt=[o for o in (Sheet('Operation Types').c(CODE_).get('options') or []) if o['key']==KIND]; say('  kind:',[o['value'] for o in opt])
    n=f.add(OLD,SEARCH,NEW,action='406',ws=m['appId']); fl=copy.deepcopy(m['fields']); seen={}
    for x in fl:
        a=x.get('alias')
        if a=='name': x['fieldValue']=WN+': Repairs'
        elif a=='code': x['fieldValue']=KIND
        elif a=='sequence_code': x['fieldValue']=SN+'/REP/'
        elif a=='barcode': x['fieldValue']=SN+'RO'
        elif a=='default_location_dest_id': x.update(fieldValue=PROD,fieldValueId='',fieldValueName='',fieldValueType='',nodeId='',nodeName='',nodeAppId='',nodeAppType=0,nodeTypeId=0,sourceType=None,sureNodeId='')
        else: continue
        seen[a]=1
    if len(seen)!=5: raise Stop(f'fields: {seen}')
    cs=copy.deepcopy(m.get('conditions') or []); flt=copy.deepcopy(m.get('filters') or [])
    for g in cs+[g for q in flt for g in q.get('conditions') or []]:
        for c in g:
            c.update(nodeId=n,nodeName=NEW)
            if c.get('filedId')==CODE_:
                for v in c['conditionValues']: v['value']={**(v['value'] if isinstance(v['value'],dict) else {}),'key':KIND,'value':'Repair'}
    f.set(n,{**{k:v for k,v in m.items() if k not in('name','id','fields','conditions','filters')},'fields':fl,'conditions':cs,'filters':flt}); d=f.d(n)
    say('  finds:',cond(d.get('conditions')) or [cond(q.get('conditions')) for q in d.get('filters') or []],'| when none:',d.get('executeType')); say('  makes:',[(x.get('alias'),str(x.get('fieldValue') or x.get('fieldValueName')).replace(st,'WH')) for x in d['fields'] if x.get('alias') in('name','code','sequence_code','barcode','default_location_src_id','default_location_dest_id','warehouse_id','company_id','active')])
    if '--publish' in sys.argv: f.publish([NEW]+order_only(f,[NEW]),'A new warehouse gets its own operation type for repairs, as it gets one for manufacturing')
    else: say('  differs:',list(f.diff(quiet=True))); f.drop()
except Exception: f.drop(); raise

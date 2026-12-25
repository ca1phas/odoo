import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf
OL=ws_id('Order Lines'); ST='6ab0a847e54d2a34fa4e7b96'; QT='e43e8565-506a-47c9-9883-29aabeded2c0'
wid=open('work-sales/dpwf.id').read(); st='6b2df453e4b29d3f7dc5ad50'; od='6b2df481f628c04aa3d932a8'; p1='6b2df483becccd95cf9eadfe'; p2='6b2df483becccd95cf9eadff'
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-B5','sales',set(),set(); f._read(); lock(wid,'SALES-B5','sales')
try:
    src=_fn.get_node_detail(s,'6b2b5c9affa867db9104af03',next(n['id'] for n in _fn.summarize_flow_nodes(_fn.get_nodes(s,'6b2b5c9affa867db9104af03'),'x')['nodes'] if n['type']==2 and n['name']=='Yes'),2); src=src.get('data',src)
    c=copy.deepcopy(next(x for g in src['conditions'] for x in g if x['filedId']==ST)); c['nodeId']=od; c['conditionValues'][0]['value'].update(key=QT,value='Quotation')
    f.set(p1,{'name':'Yes, so it is a copy','operateCondition':[[c]]}); f.set(p2,{'name':'No, a down payment of this order'})
    d=f.add(p1,ACTION,'The old down payment line goes',{'selectNodeId':st,'appId':OL},action='3',ws=OL)
    f.set(st,{'name':'A down payment line is made'})
    f._read(); f.show(); print(json.dumps({k:v for k,v in f.d(d).items() if v not in(None,'',[],{})},ensure_ascii=False)[:500]); print(json.dumps(f.d(p1).get('conditions'))[:400]); print(f.d(od).get('executeType'),f.d(od)['actionId'])
    ok,t=f.check(); print(ok,t[-600:])
    if ok:
        r=_wf.publish(s,wid,True); i=wf_info(wid); print(i)
        change_log(kind='workflow',id=wid,name=i['name'],finding='SALES-B5',lane='sales',steps=[x['name'] for x in f.rows],what='new workflow',before='',after=i['version'])
finally: unlock(wid)

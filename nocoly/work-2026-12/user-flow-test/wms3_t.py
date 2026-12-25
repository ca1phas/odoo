from fixlib import *
for n in ('Taxes','States','Payment Methods','Package Types','Storage Categories','Storage Capacity Lines'):
    w=Sheet(n,'x','wms3'); r=s.api_call('Worksheet','GetRowIndexes',{'worksheetId':w.id,'appId':APP}); print('##',n,json.dumps((r.get('data',r))['worksheetRowIndexConfigs'],ensure_ascii=False)[:900])
    for c in w.controls:
        if c['type'] in (53,2,30,33) or 'Key' in c['controlName']: print('  ',c['controlId'],c['type'],c['controlName'],c.get('alias'),c.get('dataSource','')[:250],c.get('sourceControlId'), 'unique' if c.get('unique') else '')
W=json.load(open('snap/wfindex.json'))
import concurrent.futures as cf
L=ws_id('Lots & Serial Numbers'); C=ws_id('Storage Capacity Lines')
def one(x):
    try: n=_fn.get_nodes(s,x['id'])
    except Exception as e: return x,['ERR']
    ns=n.get('flowNodeMap') or {}
    return x,[(v['name'],v.get('actionId'),v['typeId'],'LOT' if v.get('appId')==L else 'CAP') for v in ns.values() if v.get('typeId')==6 and v.get('appId') in (L,C)]
e=0
with cf.ThreadPoolExecutor(12) as ex:
    for x,h in ex.map(one,[x for x in W if x['on']]):
        if h==['ERR']: e+=1
        elif h: print(x['id'],x['ws'],'›',x['name'],x['owner'][:8],h)
print('errors',e,len(W))

import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import workflow as _wf
wid=open('work-sales/seenwf.id').read().strip(); SEEN=open('work-sales/seen.id').read().strip(); OL=ws_id('Order Lines')
code='6b2e1269fde3866cd8c6926e'; y='6b2e126bfde3866cd8c692be'; n='6b2e127be4b29d3f7ddafd85'; pr='6b2e1268fde3866cd8c69256'
src=json.load(open('work-sales/write421.json'))
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-B2','sales',set(),set(); f._read(); lock(wid,'SALES-B2','sales')
try:
    t=copy.deepcopy([z for z in src['fields'] if z['fieldId']==SEEN][0]); t['fieldValue']='$'+code+'-discount$'
    f.set(n,{'appId':OL,'actionId':'421','fields':[t]})
    f.set(y,{'name':'Only the discount'}); f.set('6b2e126bfde3866cd8c692bf',{'name':'Nothing to note'})
    d=f.d(n); print(d['appId'],[(z['fieldId'],z['fieldValue']) for z in d['fields']]); print(json.dumps([f.d(pr).get('filters'),f.d(pr).get('conditions')])[:900])
    ok,t=f.check(); print(ok,t[-300:])
    if ok and d['fields'] and '6ab0c864e43d174ab37535f8' in json.dumps([f.d(pr).get('filters'),f.d(pr).get('conditions')]):
        r=_wf.publish(s,wid,True); i=wf_info(wid); print(i)
        change_log(kind='workflow',id=wid,name=i['name'],finding='SALES-B2',lane='sales',steps=[x['name'] for x in f.rows],what='new workflow: notes a discount typed alone',before='',after=i['version'])
except BaseException as e: print('ERR',repr(e)[:600])
finally: unlock(wid)

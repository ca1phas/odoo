import sys; sys.path.insert(0,'.')
from fixlib import *
p=Sheet('POS System','POS-B20','pos'); v=p.view('Point of Sale'); i=v['pluginInfo']
print(json.dumps({k:x for k,x in i.items() if k not in('organization','configuration')},ensure_ascii=False)[:2500]); print('org',i.get('organization'),'creator',i.get('creator'))
for m,a in (('GetDetail',{'id':i['id'],'source':0}),('GetCommitHistory',{'id':i['id'],'pageIndex':1,'pageSize':20,'source':0}),('GetReleaseHistory',{'id':i['id'],'pageIndex':1,'pageSize':20,'source':0})):
    try: print(m,json.dumps(s.api_call('PluginView',m,a),ensure_ascii=False)[:1800])
    except Exception as e: print(m,'ERR',str(e)[:300])

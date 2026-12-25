from fixlib import *
from fixlib import _ws
import subprocess
M=Sheet('Mediums'); act=[c for c in M.controls if c['controlName']=='Active'][0]
mb={b['name']:b for b in M.buttons()}; mv={v['name']:M.view(v['viewId']) for v in M.views()}
print({k:act.get(k) for k in('type','fieldPermission','desc','hint','default','row','size','enumDefault')},act['advancedSetting'])
print('views',{n:json.dumps({k:x for k,x in v.items() if k in('filters','controls','displayControls','showControls','sortCid','advancedSetting')})[:900] for n,v in mv.items()})
for wn in ('Stages','Sources','Activity Plans'):
    W=Sheet(wn,'CRM-G1','crm')
    if not any(c['controlName']=='Active' for c in W.controls):
        a={k:act[k] for k in('controlName','type','enumDefault','default','hint','desc','size','strDefault') if k in act}; a.update(alias='active',fieldPermission='110',required=False,advancedSetting=dict(act['advancedSetting']),row=9,col=0)
        W.add([a],'so that it can be archived'); W.load(); W.change({'Active':{'row':{'Stages':5,'Sources':1}[wn],'col':0,'size':6}},'its place')
    else: W.change({'Active':{'fieldPermission':'110'}},'shown like on the other lists'); 
    A=W.c('Active')['controlId']
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W.id,'viewId':W.id,'appId':APP,'pageSize':300,'pageIndex':1,'status':1,'searchType':1,'filterControls':[]}); d=r.get('data',r); rows=d if isinstance(d,list) else d.get('data',[])
    t=[c for c in W.controls if c.get('attribute')==1][0]['controlId']
    print(wn,A,[(x.get(t),x.get(A),x['rowid'][:8]) for x in rows])
    json.dump([x['rowid'] for x in rows if x.get(A) in(None,'')],open(f'r4_g1_{ws_id(wn)}.json','w'))

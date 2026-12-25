import json,copy,sys,uuid
from fixlib import *
from hap_cli.core import chart as ch
JI=ws_id('Journal Items'); d=json.load(open('r6_ch_0453.json'))
DT={'CI':'af9b889e-8e84-41ba-ac42-39a1b7a26039','CC':'eab71e3d-2d43-4cd3-af65-28c3f35ebd8c','SR':'82d8153e-55f1-4482-9990-7a8071f0a1b3','VB':'85e5899a-cc81-4f02-a4d1-a77fbd62ce55','VC':'9811176a-1c10-40bd-99fa-adcf3e9245bf','PR':'1a4c9b60-1c40-41b1-b734-3f891525b225'}
def body(d,types,yname,y):
  x={k:copy.deepcopy(d[k]) for k in('displaySetup','desc','filter','sorts','summary','style','formulas','xaxes','split','yaxisList') if k in d}
  f=x['filter']; f.pop('conditions',None); f['filterId']=''
  f['filterControls'][1]['values']=[DT[t] for t in types]; f['items']=[]
  f['items']=f.pop('filterControls')
  x['yaxisList']=[y]; return x
fid=str(uuid.uuid4()); fc={'controlId':fid,'controlName':'Billed','controlType':10000001,'dataSource':'$6b1520c66833155b66a413e8$-$6b1520c66833155b66a413e7$','dot':2}
y={**d['yaxisList'][0],**fc,'rename':'Billed'}
b=body(d,('VB','VC','PR'),'Billed',y); b['formulas']=[fc]
r=ch.save_chart(s,app_id=JI,name='TEST UAT FIN billed',report_type=1,extra=b,worksheet_id=JI,owner_app_id=APP); r=r.get('data',r) if isinstance(r,dict) else r; print(json.dumps(r,ensure_ascii=False)[:300])
rid=(r.get('reportId') or r.get('id')) if isinstance(r,dict) else r
g=ch.get_chart(s,rid); g=g.get('data',g); print(g.get('formulas'),g['yaxisList'][0]['dataSource'],[len(c['values']) for c in g['filter']['filterControls']])
o=s.report_call('report/getData',{'reportId':rid,'version':'6.5','reload':True}); print([ (m['key'],m['value']) for m in o['map']]); open('r6_rid','w').write(rid)

import sys; sys.path.insert(0,'.')
from g7_lib import *
from fixlib import _fn,_wf,_ws
X=json.load(open('work-pos/b15/state.json')); U=X['U']; W='6b2e17b9e4b29d3f7ddcb4f2'
for k in('a','gi','m1','m2'):
    t=7 if k=='a' else 13; d=det(U,X[k],t); print(k,json.dumps([[[(c['filedId'][-4:],c['conditionId'],[(v.get('nodeId','')[-4:],v.get('controlId') or v.get('value')) for v in c['conditionValues']]) for c in y] for y in g['conditions']] for g in d['filters']],ensure_ascii=False)[:500],[f['fieldValue'] for f in d.get('fields') or []])
d=det(U,X['m'],6); print([(f['fieldId'][-4:],f.get('fieldValueId') or f.get('fieldValue')) for f in d['fields'] if f.get('fieldValueId') or f.get('fieldValue')])
_wf.rename_process(s,U,'Invoicing Sub - Match two journal items','Matches one open journal item with the one its Reconcile With names, and gives their matches one number. Called by Invoicing - Reconcile journal items.')
_wf.rename_process(s,W,'Invoicing - Reconcile journal items','Matches an open journal item with the ones chosen in the window of the button Reconcile, one after the other.')
J=Sheet('Journal Items','POS-B15','pos'); b=J.button('Reconcile'); DT=J.c('Document Type')['controlId']
if not any(x['controlId']==DT for x in b['filters']):
    J._backup('buttons',J.buttons()); g=lambda cid,dt,ft,v,sp=1:{**copy.deepcopy(b['filters'][0]),'controlId':cid,'dataType':dt,'spliceType':sp,'filterType':ft,'value':v,'values':[v] if v else []}
    CC=J.c('Currency code')['controlId']; grp={**g('',1,0,''),'isGroup':True,'dateRangeType':0,'groupFilters':[g(CC,2,2,'MYR',2),g(CC,2,7,'',2)]}
    b['filters']+= [g(DT,11,51,'2bb605fc-e40a-4a1d-983e-fb88e99993b8'),grp]; print(_ws.save_button(s,J.id,b,btn_id=b['btnId'],app_id=APP)); n=J.button('Reconcile'); print([(x['controlId'][-4:],x['filterType'],x['value'],len(x.get('groupFilters') or [])) for x in n['filters']],n['writeControls'],n['clickType'],n.get('workflowId'))
for w in(U,W):
    o=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True).stdout; print(o[-400:])
    if 'pub' in sys.argv: r=_wf.publish(s,w,True); print(w,r.get('isPublish'),str(r.get('processWarnings'))[:300]); i=wf_info(w); print(i); change_log(kind='new workflow',id=w,name=i['name'],finding='POS-B15',lane='pos',what='reconcile journal items',before='')

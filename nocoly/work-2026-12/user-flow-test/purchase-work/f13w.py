import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn,_wf,_clean
PO=ws_id('Purchase Orders'); ADDR='6b2530784c38d63d3e7c92af'; PATHF='6b2a1f514c38d63d3e7e8c17'; DT='6b221efd7b41a95eb723bcee'
def rows(w): return _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']
def det(w,i,t): d=_fn.get_node_detail(s,w,i,t); return _clean(d.get('data',d))
base=[det('6b1fcb097550ca82e61c1ab7',r['id'],2) for r in rows('6b1fcb097550ca82e61c1ab7') if r['type']==2]
nm=[c for d in base for g in (d.get('conditions') or []) for c in g if c.get('filedValue')=='Dropship Address Name'][0]; print(json.dumps(nm)[:500])
r=subprocess.run(['hap','--profile','nocoly','workflow','create','-a',APP,'--type','worksheet','-n','Purchase - The dropship address goes when the order is delivered to a warehouse','-d','Deliver To of a purchase order is changed from Dropship to a warehouse: its Dropship Address is emptied, so the receipt does not carry the customer.','--json'],capture_output=True,text=True)
d=json.loads(r.stdout); d=d.get('data',d); w=d.get('id') if isinstance(d,dict) else d; print('WID',w); open('purchase-work/f13w.id','w').write(w)
st=rows(w)[0]
def cond(cid,val=None):
    c=copy.deepcopy(nm); c.update(nodeId=st['id'],nodeName='An order is delivered somewhere',nodeType=0,actionId='',filedId=PATHF,filedValue='Deliver To Path (Service)',conditionId=cid,conditionValues=[{'value':val}] if val else []); return c
a=cond('7'); a.update(filedId=nm['filedId'],filedValue=nm['filedValue'])
_fn.save_node(s,w,st['id'],0,{'appId':PO,'appType':1,'triggerId':'2','assignFieldIds':[DT],'operateCondition':[[a,cond('7'),cond('4','Customers')]],'returns':[]},name='An order is delivered somewhere')
had={x['id'] for x in rows(w)}; _fn.add_node(s,w,6,st['id'],name='No customer to deliver to',action_id='2',app_id=PO); n=[x for x in rows(w) if x['id'] not in had][0]['id']
_fn.save_node(s,w,n,6,{'appId':PO,'appType':1,'actionId':'2','selectNodeId':st['id'],'fields':[{'fieldId':ADDR,'type':29,'isClear':True,'fieldValue':'','fieldValueType':'29'}]},name='No customer to deliver to')
D=det(w,st['id'],0); print(D['triggerId'],D['assignFieldIds'],[(c['filedValue'],c['filedTypeId'],c['conditionId'],c.get('conditionValues')) for c in D['operateCondition'][0]]); print(json.dumps(det(w,n,6)['fields'])[:500])
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-200:])
p=_wf.publish(s,w,True); print('publish',(p or {}).get('isPublish')); print(wf_info(w))
change_log(kind='new workflow',id=w,name=wf_info(w)['name'],finding='PURCHASE-B13',lane='purchase',what='empties Dropship Address when Deliver To is a warehouse',before='did not exist: switch it off to go back')

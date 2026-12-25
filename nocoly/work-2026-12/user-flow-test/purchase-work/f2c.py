import sys; sys.path.insert(0,'.')
exec(open('purchase-work/f2b.py').read().split("R=[r for r")[0])
N=json.load(open('purchase-work/f2n.json')); w=N['w']; ids={S['Button Trigger'][0]['id']:N['st'],S['The order as it is now'][0]['id']:N['q']}
def sw(o):
    t=json.dumps(o,ensure_ascii=False)
    for a,b in ids.items(): t=t.replace(a,b)
    return json.loads(t)
def new(after,typ,name,action='',ws='',extra=None):
    had={r['id'] for r in rows(w)}; _fn.add_node(s,w,typ,after,name=name,action_id=action,app_id=ws,extra=extra); return [r for r in rows(w) if r['id'] not in had]
d=det(w,N['k'],14)
_fn.test_code(s,w,N['k'],d['code'],[{'name':'pdf','value':'["https://x.y/a.pdf"]'}],action_id='102')
print([c['controlId'] for c in _fn.get_node_detail(s,w,N['k'],14).get('controls',[])])
P=None
for x in json.load(open('purchase-work/scan.json')):
    for i,n,t,a,dd in x[1]:
        if t==17: P=json.loads(dd)
p=new(N['k'],17,'It is downloaded')[0]['id']
_fn.save_node(s,w,p,17,{'pushType':6,'openMode':1,'content':f"${N['k']}-url$",'accounts':P['accounts'],'duration':5,'promptType':1,'buttons':[]},name='It is downloaded')
print({k:v for k,v in det(w,p,17).items() if k in('pushType','openMode','content','accounts')})
br=new(p,1,'Is it to read RFQ Sent?','','',{'gatewayType':2}); b=[x for x in br if x['type']==1][0]['id']; y,n=sorted(x['id'] for x in br if x['type']==2)
yn='Yes, it was not sent before'; c=sw(S[yn][1])['conditions']; print([(z['nodeId'],z['filedValue'],z['conditionId'],[v.get('value') for v in z['conditionValues']]) for g in c for z in g],N['q'])
_fn.save_node(s,w,y,2,{'operateCondition':c},name=yn); _fn.update_node_name(s,w,y,yn); _fn.save_node(s,w,n,2,{'operateCondition':[]},name='No'); _fn.update_node_name(s,w,n,'No')
un='The request reads RFQ Sent'; u=new(y,6,un,'2',PO)[0]['id']; c=sw(S[un][1]); c.pop('name'); c.update(appId=PO,appType=1,actionId='2',selectNodeId=N['st']); c.pop('selectNodeObj',None); _fn.save_node(s,w,u,6,c,name=un)
print([(z['fieldId'],z['fieldValue']) for z in det(w,u,6)['fields']],det(w,u,6)['selectNodeId'])
N.update(p=p,y=y,u=u); json.dump(N,open('purchase-work/f2n.json','w'))
_wf.update_workflow if hasattr(_wf,'update_workflow') else None
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(r.stdout[-400:],r.stderr[-200:])
q=_wf.publish(s,w,True); print('publish',(q or {}).get('isPublish'))

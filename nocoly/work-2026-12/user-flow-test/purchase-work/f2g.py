import sys; sys.path.insert(0,'.')
exec(open('purchase-work/f2b.py').read().split("R=[r for r")[0])
N=json.load(open('purchase-work/f2n.json')); w=N['w']
W=Sheet('Purchase Orders','PURCHASE-B2','purchase'); print([(c['controlName'],c['fieldPermission']) for c in W.controls if c['type']==14])
nm='Printed Request (Service)'
if not any(c['controlName']==nm for c in W.controls):
    W.add([dict(controlName=nm,type=14,alias='x_purchase__printed_rfq',fieldPermission='011',row=9999,col=0,size=6,desc='The PDF made last by Print RFQ.',advancedSetting={})],'holds the PDF that is handed to the browser')
fid=W.c(nm)['controlId']; print(fid)
def new(after,typ,name,action='',ws=''):
    had={r['id'] for r in rows(w)}; _fn.add_node(s,w,typ,after,name=name,action_id=action,app_id=ws); return [r for r in rows(w) if r['id'] not in had]
att=[f for f in json.loads(next(d for x in json.load(open('purchase-work/scan.json')) if x[0]['name']=='Purchase - Send RFQ' for i,n,t,a,d in x[1] if n=='Email to the vendor'))['fields'] if f['fieldId']=='attachments'][0]
if 'keep' not in N:
    a=new(N['f'],6,'The order keeps it','2',PO)[0]['id']; fld=copy.deepcopy(att); fld.update(fieldId=fid,type=14,nodeId=N['f'],sureNodeId=N['f'],require=False,alias='x_purchase__printed_rfq')
    _fn.save_node(s,w,a,6,{'appId':PO,'appType':1,'actionId':'2','selectNodeId':N['st'],'fields':[fld]},name='The order keeps it')
    q=new(a,7,'The order with the PDF','406',PO)[0]['id']; c=det(w,N['q'],7); c.pop('name'); c.update(appId=PO,appType=1,actionId='406'); t=json.dumps(c,ensure_ascii=False).replace(N['q'],q).replace('The order as it is now','The order with the PDF'); _fn.save_node(s,w,q,7,json.loads(t),name='The order with the PDF')
    N.update(keep=a,q2=q); json.dump(N,open('purchase-work/f2n.json','w'))
d=det(w,N['k'],14); _fn.save_node(s,w,N['k'],14,{'actionId':'102','code':base64.b64encode(d['code'].encode()).decode() if '--b64' in sys.argv else d['code'],'inputDatas':[{'name':'pdf','value':f"${N['q2']}-{fid}$"}]},name='Its address')
d=det(w,N['k'],14); print(d['code'][:60],d['inputDatas'],[c['controlId'] for c in _fn.get_node_detail(s,w,N['k'],14).get('controls',[])])
print([(f['fieldId'],f['nodeId']==N['f'],f['fieldValueId']) for f in det(w,N['keep'],6)['fields']])
print((_wf.publish(s,w,True) or {}).get('isPublish'))

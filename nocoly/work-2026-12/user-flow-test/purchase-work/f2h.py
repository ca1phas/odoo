import sys; sys.path.insert(0,'.')
exec(open('purchase-work/f2b.py').read().split("R=[r for r")[0])
N=json.load(open('purchase-work/f2n.json')); w=N['w']; fid='6b2e13434c38d63d3e83e09f'
raw=_fn.get_node_detail(s,w,N['keep'],6); raw=raw.get('data',raw); print(raw.get('selectNodeId'),raw.get('appId'),raw.get('actionId'),len(raw.get('fields') or []))
# another workflow of the app that writes a PDF into a field?
for x in json.load(open('purchase-work/scan.json')):
    for i,n,t,a,d in x[1]:
        if t==6:
            for f in json.loads(d).get('fields') or []:
                if f['type']==14 and (f.get('nodeId') or f.get('fieldValueId')): print(x[0]['name'],{k:v for k,v in f.items() if v not in (None,'',False,0,[])})
f={'fieldId':fid,'type':14,'nodeAppType':14,'nodeId':N['f'],'nodeAppId':'6b2a886ec47d1d4bfbd49ee2','fieldValueId':'pdf','fieldValueName':'pdf','nodeName':'The PDF','nodeTypeId':18,'fieldValueType':'14','fieldValue':'','alias':'x_purchase__printed_rfq','sureNodeId':N['f']}
r=_fn.save_node(s,w,N['keep'],6,{'appId':ws_id('Purchase Orders'),'appType':1,'actionId':'2','selectNodeId':N['st'],'fields':[f]},name='The order keeps it'); print(str(r)[:300])
raw=_fn.get_node_detail(s,w,N['keep'],6); raw=raw.get('data',raw); print([{k:v for k,v in z.items() if v} for z in raw.get('fields') or []], raw.get('selectNodeId'))
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(r.stdout[-300:])

import sys; sys.path.insert(0,'.')
exec(open('purchase-work/f2b.py').read().split("R=[r for r")[0])
N=json.load(open('purchase-work/f2n.json')); w=N['w']
raw=_fn.get_node_detail(s,w,N['p'],17); raw=raw.get('data',raw); print('acc',raw.get('accounts'))
base=[c for r in rows('6b1fb7dfa7d279fdd1b116cd') if r['type']==2 for g in (det('6b1fb7dfa7d279fdd1b116cd',r['id'],2).get('conditions') or []) for c in g if c['filedValue']=='Status'][0]
c=copy.deepcopy(base); c.update(nodeId=N['q'],nodeName='The order as it is now',nodeType=7,actionId='406',conditionId='9'); v=copy.deepcopy(c['conditionValues'][0]); v['value']={'key':'471bb0aa-7888-41a0-b7db-724e16ecf9f4','value':'RFQ'}; c['conditionValues']=[v]
yn='Yes, it was not sent before'; _fn.save_node(s,w,N['y'],2,{'operateCondition':[[c]]},name=yn)
print([(z['nodeId']==N['q'],z['filedValue'],z['conditionId'],[v.get('value') for v in z['conditionValues']]) for g in det(w,N['y'],2)['conditions'] for z in g])
print(subprocess.run(['hap','--profile','nocoly','workflow','update',w,'-n','Purchase - Print RFQ','-d','Downloads this request for quotation as a PDF. The request then reads RFQ Sent.'],capture_output=True,text=True))
q=_wf.publish(s,w,True); print('publish',(q or {}).get('isPublish'),(q or {}).get('errorNodeIds'))
print(wf_info(w))

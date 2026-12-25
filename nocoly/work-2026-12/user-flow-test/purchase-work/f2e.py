import sys; sys.path.insert(0,'.')
exec(open('purchase-work/f2b.py').read().split("R=[r for r")[0])
N=json.load(open('purchase-work/f2n.json')); w=N['w']
if sys.argv[1]=='raw': _fn.save_node(s,w,N['p'],17,{'pushType':7,'title':'Print RFQ','content':f"RAW[${N['k']}-raw$] DIRECT[${N['f']}-pdf$]",'accounts':[],'duration':5,'promptType':4,'buttons':[]},name='It is downloaded')
else: _fn.save_node(s,w,N['p'],17,{'pushType':6,'openMode':1,'content':f"${N['k']}-url$",'accounts':[],'duration':5,'promptType':1,'buttons':[]},name='It is downloaded')
print((_wf.publish(s,w,True) or {}).get('isPublish'))

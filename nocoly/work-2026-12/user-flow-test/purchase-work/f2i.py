import sys; sys.path.insert(0,'.'); sys.argv=['x','link']
exec(open('purchase-work/f2b.py').read().split("R=[r for r")[0])
N=json.load(open('purchase-work/f2n.json')); w=N['w']
CODE='''// The address of the PDF just made. An attachment reaches a code step as a list of addresses.
var a=[];try{a=JSON.parse(input.pdf||'[]');}catch(e){}
if(!a.length||!/^https:/.test(String(a[0])))throw new Error('The PDF was not made');
output={url:String(a[0])};'''
d=det(w,N['k'],14); _fn.save_node(s,w,N['k'],14,{'actionId':'102','code':CODE,'inputDatas':[{'name':'pdf','value':d['inputDatas'][0]['value']}]},name='Its address')
_fn._test_code_raw(s,w,N['k'],CODE,[{'name':'pdf','value':'["https://x.y/a.pdf"]'}],'102','')
r=_fn.get_node_detail(s,w,N['k'],14); r=r.get('data',r); print([c['controlId'] for c in r.get('controls',[])], (r.get('code') or '')[:40])

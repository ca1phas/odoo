import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn,_wf,_clean,_ws
import base64
PO=ws_id('Purchase Orders'); SRC='6b2a8ad7ffa867db9166ae7f'; w=json.load(open('purchase-work/f2p.json'))[0]['id']
def rows(w): return _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']
def det(w,i,t): d=_fn.get_node_detail(s,w,i,t); return _clean(d.get('data',d))
S={r['name']:(r,det(SRC,r['id'],r['type'])) for r in rows(SRC) if r['name'] in ('Button Trigger','The order as it is now','The PDF','Is it to read RFQ Sent?','Yes, it was not sent before','The request reads RFQ Sent')}
R=[r for r in rows(w) if not r['detached']]; assert len(R)==1; st=R[0]['id']; ids={S['Button Trigger'][0]['id']:st}
def sw(o):
    t=json.dumps(o,ensure_ascii=False)
    for a,b in ids.items(): t=t.replace(a,b)
    return json.loads(t)
def new(after,typ,name,action='',ws='',extra=None):
    had={r['id'] for r in rows(w)}; _fn.add_node(s,w,typ,after,name=name,action_id=action,app_id=ws,extra=extra); return [r for r in rows(w) if r['id'] not in had]
n='The order as it is now'; q=new(st,7,n,'406',PO)[0]['id']; ids[S[n][0]['id']]=q; c=sw(S[n][1]); c.pop('name'); c.update(appId=PO,appType=1,actionId='406'); _fn.save_node(s,w,q,7,c,name=n)
n='The PDF'; f=new(q,18,n)[0]['id']; ids[S[n][0]['id']]=f; c=sw(S[n][1]); [c.pop(k,None) for k in('name','selectNodeObj')]; _fn.save_node(s,w,f,18,c,name=n)
k=new(f,14,'Its address','102')[0]['id']
CODE='''// The address of the PDF just made; an attachment reaches a code step as a list.
var t=input.pdf==null?'':typeof input.pdf==='string'?input.pdf:JSON.stringify(input.pdf);
var m=t.match(/https?:\\/\\/[^"'\\s\\]\\\\]+/);
output={url:m?m[0]:'',raw:t.slice(0,1500)};'''
cfg={'actionId':'102','version':S and '', 'inputDatas':[{'name':'pdf','value':f'${f}-pdf$'}],'code':CODE}
cfg.pop('version'); _fn.save_node(s,w,k,14,cfg,name='Its address')
print(json.dumps(ids)); json.dump(dict(w=w,st=st,q=q,f=f,k=k),open('purchase-work/f2n.json','w'))
d=det(w,k,14); print({x:str(d.get(x))[:200] for x in ('code','inputDatas','version','actionId')})
d=det(w,f,18); print({x:str(d.get(x))[:200] for x in ('appId','selectNodeId','pdf','fileName','appType')})

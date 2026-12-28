from q import *
import sys, fixlib; from fixlib import *; _fn=fixlib._fn

def det(w,n,t):
    d=_fn.get_node_detail(s,w,n,t); return d.get('data',d)
raw=_fn.get_nodes(s,'6b10b5cd406cffbe8a9f893f'); R={r['name']:r for r in _fn.summarize_flow_nodes(raw,'6b10b5cd406cffbe8a9f893f')['nodes']}
raw2=_fn.get_nodes(s,'6afaa371714186313dc33390'); M={r['name']:r for r in _fn.summarize_flow_nodes(raw2,'6afaa371714186313dc33390')['nodes']}
a=det('6b10b5cd406cffbe8a9f893f',R['The order, when nothing came after']['id'],7); print('ORDER',json.dumps({k:a.get(k) for k in('conditions','filters','executeType','relation','returns','sorts')},ensure_ascii=False)[:1900])
b=det('6b10b5cd406cffbe8a9f893f',R['Its goods lines']['id'],13); print('LINES',json.dumps([c for c in b['filters'][0]['conditions'][0] if c['filedValue'] in('Stock line','Orders')],ensure_ascii=False)[:1500])
c=det('6afaa371714186313dc33390',M['Lines that name a route']['id'],13); print('MARK',json.dumps([x for x in c['filters'][2]['conditions'][0] if x['filedValue']=='Stock line'],ensure_ascii=False)[:900])
t=det('6afaa371714186313dc33390',M['Order confirmed']['id'],0); print('START',t.get('triggerId'),t.get('assignFieldIds'))
# runs of the purchase follower that waited
from hist2 import runs
for r in sorted(runs('6b2a9e29f628c04aa3aee1be',pages=3),key=lambda r:r['createDate']):
    if r['title'] in('P00641','P00096'): print(r['title'],r['createDate'][5:],r['completeDate'][11:],r['id'])

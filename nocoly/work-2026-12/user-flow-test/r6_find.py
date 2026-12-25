import json,base64,concurrent.futures as cf
from fixlib import *
from fixlib import _fn
W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and any(k in (w['name']+w['ws']).lower() for k in('myinvois','e-invoice','einvoice','lhdn','confirm one','send one'))]
def one(w):
  o=[]
  for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,w['id']),w['id'])['nodes']:
    if r['type']!=14: continue
    d=_fn.get_node_detail(s,w['id'],r['id'],14); d=d.get('data',d)
    try: c=base64.b64decode(d['code']).decode()
    except Exception: c=d['code']
    if 'KIND_ORDER' in c or "'02'" in c: o.append((r['name'],r['id'],len(c),hash(c)%9999,'orig_number' in json.dumps(d['inputDatas']), [i['value'] for i in d['inputDatas'] if i['name']=='op' or i['name']=='mode']))
  return w,o
with cf.ThreadPoolExecutor(8) as ex:
  for w,o in ex.map(one,W):
    if o: print(w['id'],w['name'],w['owner'][:8],w['modified'],*o,sep='\n   ')

import json,concurrent.futures as cf
from fixlib import *
from fixlib import _fn
W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and w['ws'] in('Invoices','Payments','Bank Transactions','Bank Statements','Invoice Lines','Journal Items','Accounting Reports','Expenses','POS Sessions','Bank Reconciliation Lines')]
def one(w):
  o=[]
  try:
    for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,w['id']),w['id'])['nodes']:
      if r['type'] not in(6,7,9,14,13): continue
      if r['type']==6 and r['name'] in('Draw a ticket',): o.append((r['name'],r['id'])); continue
      if r['type']==9 and any(k in r['name'].lower() for k in('prefix','number')):
        d=_fn.get_node_detail(s,w['id'],r['id'],9); d=d.get('data',d)
        if d.get('formulaValue'): o.append((r['name'],d['formulaValue'][:240]))
  except Exception as e: o.append(('ERR',str(e)[:60]))
  return w,o
with cf.ThreadPoolExecutor(12) as ex:
  for w,o in ex.map(one,W):
    if o and (any(x[0]=='Draw a ticket' for x in o) or 'prefix' in str(o).lower()): print(w['id'],w['ws'],'›',w['name'],*o,sep='\n   ')

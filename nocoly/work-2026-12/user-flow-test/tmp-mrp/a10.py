import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core import flow_node as fn
from fixlib import *
import json
W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and w['ws']=='Stock']
C='6ac323b70e590eb436fe2e2c'
def one(w):
    try:
        raw=fn.get_nodes(s,w['id']); o=[]
        for r in fn.summarize_flow_nodes(raw,w['id'])['nodes']:
            if r['type'] not in(6,14,0,7): continue
            d=fn.get_node_detail(s,w['id'],r['id'],r['type']); d=d.get('data',d)
            if r['type']==14 and C in json.dumps(d.get('inputDatas')): o.append(('code reads',r['name']))
            for x in d.get('fields') or []:
                if x.get('fieldId')==C and (x.get('fieldValue') or x.get('fieldValueId')): o.append(('writes',r['name'],str(x.get('fieldValue'))[:60]))
        return w,o
    except Exception as e: return w,[('ERR',str(e)[:40])]
with cf.ThreadPoolExecutor(20) as ex:
    for w,o in ex.map(one,W):
        if o: print(w['name'],w['id'],w['owner'],o[:4],flush=True)
unlock('6ac5b655acc2cad9b0361e64')

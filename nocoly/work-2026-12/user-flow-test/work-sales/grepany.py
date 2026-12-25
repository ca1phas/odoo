"""python3 grepany.py <text> : live workflows (on) of any worksheet whose step settings mention the text, outside field lists"""
import json,sys,concurrent.futures as cf
from fixlib import *
import fixlib
W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and (len(sys.argv)<3 or w['ws'] in sys.argv[2].split(','))]
from hap_cli.core import flow_node as fn
def one(w):
    h=[]
    try:
        for r in fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']:
            try: d=fn.get_node_detail(s,w['id'],r['id'],r['type'])
            except Exception: continue
            d={k:v for k,v in d.items() if k not in fixlib.HEAVY and k not in('filedControls','outputFields')}
            if sys.argv[1] in json.dumps(d): h.append(r['name'])
    except Exception as e: return w,['ERR '+str(e)[:60]]
    return w,h
with cf.ThreadPoolExecutor(12) as ex:
    for w,h in ex.map(one,W):
        if h: print(w['id'],w['ws'],'›',w['name'],'|',w['owner'][:8],h[:5])

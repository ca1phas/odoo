"""which live workflows contain a text (id) anywhere in their steps: callers.py <text> <out>"""
import sys,json,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); W=[w for w in json.load(open('snap/wfindex.json')) if w['on']]
T=sys.argv[1:]
def one(w):
    try: r=json.dumps(fn.get_nodes(s,w['id']))
    except Exception as e: return w,'ERR'
    return w,[t for t in T if t in r]
with cf.ThreadPoolExecutor(12) as ex:
    n=0
    for w,h in ex.map(one,W):
        if h=='ERR': n+=1
        elif h: print(w['id'],w['ws'],'›',w['name'],h)
print(n,'unread of',len(W))

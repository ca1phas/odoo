import sys, json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
N=json.load(open('tmp/salesr/nodes.json')); W={w['id']:w for w in json.load(open('snap/wfindex.json'))}
for nm in sys.argv[1:]:
    i=ws_id(nm); print('##',nm,i)
    for k,v in N.items():
        if not isinstance(v['nodes'],list): continue
        h=[n for n in v['nodes'] if n.get('app')==i]
        if h: print(k,'on' if v['on'] else 'OFF',v['name'][:88],'|',v.get('ws') if isinstance(v.get('ws'),str) else '','|',' ; '.join(f"{n['type']}/{n['action']} {n['name'][:26]}" for n in h[:4]))

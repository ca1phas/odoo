"""g2.py <field id> : steps that write (W), read as value (R) or test (C) the field"""
import json,sys,os,re
R=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/scan.json')); F=sys.argv[1]
def walk(o,hit):
    if isinstance(o,dict):
        if o.get('fieldId')==F: hit.add('W')
        if o.get('fieldValueId')==F or o.get('controlId')==F and 'nodeId' in o: hit.add('R')
        if o.get('filedId')==F: hit.add('C')
        for k,v in o.items():
            if k in ('controls','filedControls','flowNodeList','appList','relationControls','flowNodeAppDtos','formulaMap'): continue
            walk(v,hit)
    elif isinstance(o,list): [walk(x,hit) for x in o]
    elif isinstance(o,str) and F+'$' in o: hit.add('R')
last=None
for w,o in R:
    for i,n,t,a,d in o:
        if F not in d: continue
        h=set(); walk(json.loads(d),h)
        if h:
            if last!=w['id']: print(w['id'],w['ws'],'›',w['name'][:90],'|',w['owner'][:8]); last=w['id']
            print('    ',i[-6:],n[:70],t,''.join(sorted(h)))

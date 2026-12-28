"""Notices of buttons that run once for all ticked records printed names as ["..."] (26 Dec 2026, lane audit); Orders › Confirm also did not say which order.   python3 fixes/me/lost2.py 2e86a c471e d0f8b a6da2 b9531 86eb3"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/health','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/me']
from lost1 import *
SRC="// The names of the ticked records as people write them: A, B and C. A button that runs once for all ticked records hands them over as a list.\nfunction words(v) { v = v === undefined || v === null ? '' : v; if (typeof v === 'string') { var t = v.trim(); if (t.charAt(0) === '[') { try { v = JSON.parse(t); } catch (e) { v = [t]; } } else v = t ? [t] : []; } if (!Array.isArray(v)) v = [v]; v = v.map(function (x) { return String(x === null || x === undefined ? '' : x).trim(); }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); return v.length < 2 ? (v[0] || '') : v.slice(0, -1).join(', ') + ' and ' + v[v.length - 1]; }\n"
def names(f,extra=None):
    st=next(r['id'] for r in f.rows if r['type']==START); used={}; msgs=[]
    for i,x in f.nodes.items():
        if x['type'] in (CC,17):
            d=f.d(i); t=str(d.get('sendContent') or d.get('content') or ''); u=[c for a,c in re.findall(r'\$([0-9a-f]{24})-(\w+)\$',t) if a==st]
            if u or (extra and x['name'] in extra): msgs.append(i); [used.setdefault(c,None) for c in u]
    if extra: used.setdefault(fid(*extra['field']),None)
    for n,c in enumerate(used): used[c]='names' if n==0 else 'names%d'%(n+1)
    k=f.add(st,CODE,'The names as people write them',action='102'); out=', '.join(f'{v}: words(input.{v})' for v in used.values())
    f.set(k,dict(code=SRC+'output = { '+out+' };\n',inputDatas=[I(v,V(st,c)) for c,v in used.items()])); r=f.results(k,{v:'["Cash","Bank"]' for v in used.values()}); say('  test:',re.findall(r'"value": "([^"]*)"',json.dumps(r,ensure_ascii=False))[:3])
    for i in msgs:
        d=f.d(i); key='sendContent' if d.get('sendContent') else 'content'; o=d[key]; t=o
        for c,v in used.items(): t=t.replace(V(st,c),V(k,v))
        if extra and f.nodes[i]['name'] in extra and V(k,used[fid(*extra['field'])]) not in t: t=V(k,used[fid(*extra['field'])])+': '+t
        f.set(i,{key:t})
    return ['The names as people write them']+[f.nodes[i]['name'] for i in msgs]
for e in sys.argv[1:]:
    if e=='86eb3': go(full(e),'LOST-10',lambda f:names(f,{'field':('Orders','Number'),'Some order lines are missing a product':1,'A service has no project':1,'No exchange rate yet':1,'A combo is not complete':1}),'The notices name the order; the currency without brackets')
    else: go(full(e),'LOST-11',names,'The notice prints the name without brackets and quotes')

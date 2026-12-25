import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def rows(name):
    w=Sheet(name); out=[]; p=1
    cs=[v for v in vars(w).values() if isinstance(v,list) and v and isinstance(v[0],dict) and 'controlId' in v[0]][0]; nm={c['controlId']:c for c in cs}
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'pageSize':200,'pageIndex':p,'appId':APP}); r=r.get('data') or r; r=r.get('data',r) if isinstance(r,dict) else r
        for x in r:
            o={'rowid':x['rowid']}
            for k,v in x.items():
                if k in nm:
                    if nm[k]['type'] in(29,11) and isinstance(v,str) and v.startswith('['):
                        try: v=[(i.get('name') if isinstance(i,dict) else i) for i in json.loads(v)]
                        except Exception: pass
                    o[nm[k]['controlName']]=v
            out.append(o)
        if len(r)<200: return out
        p+=1

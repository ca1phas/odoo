import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
def rows(w,**k):
    r=s.api_call('Worksheet','GetFilterRows',dict({'worksheetId':w,'pageSize':500,'pageIndex':1,'searchType':1,'status':1,'getType':7,'keyWords':'','filterControls':[],'sortControls':[]},**k)); r=r.get('data',r); return r['data'] if isinstance(r,dict) else r
V='6b2a00a260452c88e554e886'; w=Sheet(V)
say([(c['controlName'],c['type'],c['controlId'][-6:],(c.get('dataSource') or '')[:26]) for c in w.controls if c['type'] not in (9999,)][:22])
nm=lambda x,c: (lambda v: (json.loads(v)[0].get('name') if isinstance(v,str) and v.startswith('[{') else v))(x.get(c))
T=[c for c in w.controls if c.get('attribute')==1][0]; 
rel=[c for c in w.controls if c['type']==29]
for x in rows(V)[:12]: say(x['ctime'][5:],x.get('autoid'),nm(x,T['controlId']),{c['controlName'][:14]:str(nm(x,c['controlId']))[:34] for c in rel})
for c in rel: say(c['controlName'],c['dataSource'])

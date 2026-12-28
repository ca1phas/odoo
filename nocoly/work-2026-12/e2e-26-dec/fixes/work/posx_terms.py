"""what the terminals of the test shop, and of every shop with two or more, show now"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('POS Terminals'); f={c['controlName']:c for c in w.controls}; st={o['key']:o['value'] for o in f['Station Status']['options']}
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'pageSize':300,'pageIndex':1,'searchType':1,'status':1,'getType':7,'keyWords':'','filterControls':[],'sortControls':[]}); r=r.get('data',r); r=r['data'] if isinstance(r,dict) else r
nm=lambda x,n:(json.loads(x.get(f[n]['controlId']) or '[]') or [{}])[0]
T=[c for c in w.controls if c.get('attribute')==1][0]['controlId']; by={}
for x in r: by.setdefault(nm(x,'POS Configuration').get('sid'),[]).append((x[T],st.get((json.loads(x.get(f['Station Status']['controlId']) or '[]') or [''])[0]),nm(x,'Active Session').get('name','-'),nm(x,'POS Configuration').get('name')))
for k,l in by.items():
    if len(l)>1 or (l and 'TEST 26DEC POS shop'==l[0][3]): say(l[0][3],[a[:3] for a in l])

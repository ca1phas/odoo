import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from new_b5 import *
L=has(L1)['controlId']; F=has(F1)['controlId']
def one(i):
    o=s.api_call('Worksheet','GetRowDetail',{'worksheetId':w.id,'rowId':i,'getType':1,'appId':APP}); o=o.get('data',o); z=o.get('rowData'); z=json.loads(z) if isinstance(z,str) else (z or {}); return (z.get(EM) or ''),(z.get(L) or ''),(z.get(F) or '')
with cf.ThreadPoolExecutor(6) as p: A=list(p.map(one,[r['rowid'] for r in rows()]))
say(len(A),'orders; own address',sum(1 for a in A if a[0]),'customer address',sum(1 for a in A if a[1]),'function filled',sum(1 for a in A if a[2]),'wrong',sum(1 for a in A if (a[0] or a[1])!=a[2]))

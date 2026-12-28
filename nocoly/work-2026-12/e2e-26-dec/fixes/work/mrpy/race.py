import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/mrpy')
from rec import *
from lg import lines
MO='Manufacturing Orders'
R=[r for r in rows(MO,'order L again',30)]
for r in sorted(R,key=lambda r:r['ctime']):
    n=named(MO,r)
    if 'L again' not in str(n.get('Source')): continue
    f=cid(MO,'Components Transfer'); t=json.loads(r[f])[0] if r.get(f) and r[f]!='[]' else None
    print(n.get('Reference'),n.get('Source')[14:22],n.get('State'),'|',t and t.get('name'))
    ev=[]
    for x in lines(MO,r['rowid'],3):
        for d in x[3]:
            if d[0] in('Requested action','State','MO Readiness') and (d[2] or d[0]=='State'): ev.append((x[0][5:],f'MO {d[0]} -> {d[2]}',x[2].split('#')[0][:34]))
    if t:
        for x in lines('Transfers',t['sid'],3):
            for d in x[3]:
                if d[0] in('Reserving Now (Service)','Validation Started (Service)') or d[0]=='Status' or (d[0]=='Stock Validation Message' and d[2] not in('OK','')): ev.append((x[0][5:],f"   transfer {d[0].replace(' (Service)','')} -> {d[2][:70]}",x[2].split('#')[0][:34]))
    for e in sorted(ev)[:30]: print('    ',' | '.join(e))

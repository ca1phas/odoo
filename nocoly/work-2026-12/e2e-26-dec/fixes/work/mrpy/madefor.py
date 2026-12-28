"""orders made by reordering rules: Made For, and what the rule's log says about the request (read-only)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/mrpy')
from rec import *
from lg import lines
MO='Manufacturing Orders'; since=sys.argv[1] if len(sys.argv)>1 else '2026-12-27 12:00'
src=cid(MO,'Source'); R=[r for r in rows(MO,'REO',300) if str(r['ctime'])>=since and 'REO/' in str(r.get(src) or '')]
R.sort(key=lambda r:r['ctime']); cache={}
for r in R:
    n=named(MO,r); so=str(n.get('Source')); rn=re.search(r'REO/\d+',so).group(0)
    if rn not in cache:
        q=[x for x in rows('Reordering Rules',rn,3) if named('Reordering Rules',x).get('Name')==rn]; cache[rn]=lines('Reordering Rules',q[0]['rowid'],4) if q else []
    t=r['ctime']; L=[(x[0],x[2],d) for x in cache[rn] for d in x[3] if d[0].startswith('Asked to Order')]
    near=[(a[0][11:],('clear' if not a[2][2] else 'ask'),a[1].split('#')[0].strip()[:38]) for a in L if t[:10]==a[0][:10] and abs((int(a[0][11:13])*3600+int(a[0][14:16])*60+int(a[0][17:19]))-(int(t[11:13])*3600+int(t[14:16])*60+int(t[17:19])))<=75]
    print(t[5:],n.get('Reference'),'|',str(n.get('Product'))[-22:],'| Source',so,'| Made For',n.get('Made For'),'|',near)
print(len(R),'orders')

exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
from collections import Counter,defaultdict
W='bed09e0c'; R='6fbc4d9d'; O=defaultdict(int); P=defaultdict(int)
for r in rows(WO):
    st=str(r.get(WF['status'])); op=W in st or R in st
    for m in json.loads(r.get(WF['mo']) or '[]'):
        i=m.get('sid'); O[i]+=op; P[i]+=op and bool(r.get('6b2e2ee73c113f1770644893'))
C=Counter(); bad=[]
for r in rows(MO):
    a=(str(r.get('6b2e40be4c38d63d3e8408f1') or ''),str(r.get('6b2e2eeb60452c88e55a57c5') or '')); i=r['rowid']; b=(O[i],P[i]); C[(a,b)]+=1
    if (float(a[0] or 0),float(a[1] or 0))!=b: bad.append((r.get('6b200bba6833155b66a63a2f') or i,a,b))
print(C); print(len(bad),bad[:8])

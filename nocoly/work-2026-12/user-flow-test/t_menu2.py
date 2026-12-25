from fixlib import *
from fixlib import s
r=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True,'getManager':False}); r=r.get('data',r)
o=json.load(open('work_master/app_before.json'))
def flat(a):
    d={}
    def go(g,p):
        d[p+g['name']]=[x['workSheetId'] for x in g.get('workSheetInfo') or []]
        for c in g.get('childSections') or []: go(c,p+g['name']+'/')
    for g in a['sections']: go(g,'')
    return d
A,B=flat(o),flat(r); N={x['workSheetId']:(x['workSheetName'],x['status'],x['icon']) for a in (o,r) for g in a['sections'] for q in [g]+(g.get('childSections')or[]) for x in q.get('workSheetInfo')or[]}
print(list(A)==list(B))
for k in B:
    if A.get(k)!=B[k]: print(k,[N[x] for x in B[k]])

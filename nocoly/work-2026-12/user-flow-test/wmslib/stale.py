import sys; sys.path[:0]=['/home/user/odoo/nocoly/build','.']
from fixlib import *
def rows(ws):
    out,p=[],1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'pageSize':1000,'pageIndex':p,'status':1,'filterControls':[],'searchType':1,'getType':1}); d=r.get('data') or []; out+=d
        if len(d)<1000: return out
        p+=1
mv=rows('6ac3228d6f62fbbb4fe6e613'); ln=rows('6ac323960e590eb436fe2dd9'); tr={r['rowid']:r for r in rows('6ac303825e337edf2bf1b7b4')}
print(len(mv),len(ln),len(tr))
can={r['rowid']:r for r in mv if 'b8679c1c' in str(r.get('6ac322a60e590eb436fe2d95'))}
def rel(v):
    try: return [x['sid'] for x in json.loads(v or '[]')]
    except Exception: return []
Lc=Sheet('Stock Move Lines').controls; st=[c['controlId'] for c in Lc if c['controlName']=='Status'][0]
bad=[]
for l in ln:
    m=rel(l.get('6ac327555e337edf2bf1bfac')); t=rel(l.get('6ac327555e337edf2bf1bfb4'))
    if m and m[0] in can:
        T=tr.get(t[0]) if t else None; bad.append((l.get('6ac313b75e337edf2bf1ba04') or '', T and T.get('6ac313b75e337edf2bf1ba04'), T and T.get('6ac313b75e337edf2bf1ba0a'), l.get(st)))
print(len(can),'cancelled moves;',len(bad),'lines on them')
import collections; print(collections.Counter(str(b[2])[2:10] for b in bad)); print([b[1] for b in bad if b[2] and '6b909437' not in b[2] and 'fce4e631' not in b[2]])

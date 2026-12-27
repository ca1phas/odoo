import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
import fixlib,glob
W='6b2e1d7ee4b29d3f7ddf1839'; X='Did Recreate copy this heading?'
B=json.load(open(sorted(glob.glob(f'{FIX}/backup/{W}.27172429.json'))[0]))['details']; f=Flow(W,'E2E-SALES-07','financer'); nid=f.id(X)
c=B[nid]['code']
try: c=base64.b64decode(c).decode()
except Exception: pass
OLD="Math.abs(l-o)<=20&&c-o<=30"; assert c.count(OLD)==1, c[:80]
c=c.replace(OLD,"Math.abs(l-o)<=60&&c-o<=60"); k=c.index('\n')+1
c=c[:k]+"// The times reach this step without their seconds (seen 27 Dec 2026: 2026-12-27 17:25): made at 12:18:58 and changed at 12:19:05 are a whole minute apart. So 60, not less.\n"+c[k:]
try:
    def g(d): d['code']=c; d['inputDatas']=[i for i in d['inputDatas'] if i['name']!='now']
    f.set(X,g); ch=[X]
    for n in [r['name'] for r in f.rows if r['name'].startswith('Remember')]:
        keep=[x['fieldId'] for x in B[f.id(n)]['fields']]; f.set(n,lambda d: d.update(fields=[x for x in d['fields'] if x.get('fieldId') in keep])); ch.append(n)
    left=[n for n in ch[1:] if fixlib._canon(f.det[f.id(n)]).get('fields')!=fixlib._canon(B[f.id(n)]).get('fields')]; say('steps that differ from the version before the trial:',left or 'none but the code')
    f.publish(ch,'A copy made in the last seconds of a minute is known as a copy too: the times come without seconds')
except BaseException as e: say('!!',type(e).__name__,str(e)[:300]); f.drop(); fixlib.unlock(W)

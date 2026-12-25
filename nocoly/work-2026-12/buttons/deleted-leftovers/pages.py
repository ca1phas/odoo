"""custom pages and roles that name one of the seven.  Read only."""
import sys,json,time,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from fixlib import *
from seven import SEVEN
r=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}); r=r.get('data',r); P=[]
def walk(l):
    for x in l or []:
        P.extend((w['workSheetId'],w['workSheetName']) for w in x.get('workSheetInfo') or [] if w.get('type')==1); walk(x.get('childSections'))
walk(r['sections']); P=list(dict(P).items())
def page(p):
    for k in range(3):
        for u in('report/custom/getPage','custom/getPage'):
            try: q=s.report_call(u,{'appId':p[0]},method='GET') if hasattr(s,'report_call') else s.api_call('CustomPage','GetPage',{'appId':p[0]}); return p,json.dumps(q)
            except Exception as e: err=e
        time.sleep(.5)
    return p,'ERR '+str(err)[:90]
with cf.ThreadPoolExecutor(6) as ex:
    for p,t in ex.map(page,P): print('page',p[1],len(t),t[:90] if t.startswith('ERR') else [SEVEN[i] for i in SEVEN if i in t] or 'names none of them')
from hap_cli.core import role as rl
print([n for n in dir(rl) if 'role' in n.lower() and not n.startswith('_')][:14])

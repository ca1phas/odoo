import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import chart, page as pg
import json
from hap_cli.core import app as ap
info=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}); d=info.get('data',info)
pages=[]
def walk(x):
    for i in x.get('workSheetInfo') or []:
        if i.get('type')==1: pages.append((i['workSheetId'],i['workSheetName']))
    for c in x.get('childSections') or []: walk(c)
for x in d.get('sections') or []: walk(x)
R='e8a1d5f7-3c64-4b2e-9f80-6d7c1b3a5e92'
def one(p):
    out=[]
    r=json.dumps(s.report_call('custom/getPage',{'appId':p[0]},method='GET'))
    for cid in set(re.findall(r'"value": "([0-9a-f]{24})"',r)):
        try: g=chart.get_chart(s,cid,page_id=p[0]); g=g.get('data',g)
        except Exception: continue
        for x in (g.get('filter') or {}).get('filterControls') or []:
            if R in json.dumps(x): out.append((p[1],cid,g['name'],x['filterType'],x['values']))
    return out
print(len(pages))
with cf.ThreadPoolExecutor(6) as ex:
    for o in ex.map(one,pages):
        for q in o: print(q)

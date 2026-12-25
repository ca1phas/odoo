from fixlib import *
from hap_cli.core import chart
info=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}); d=info.get('data',info); pages=[]
def walk(x):
    for i in x.get('workSheetInfo') or []:
        if i.get('type')==1: pages.append((i['workSheetId'],i['workSheetName']))
    for c in x.get('childSections') or []: walk(c)
for x in d.get('sections') or []: walk(x)
def one(p):
    out=[]; r=json.dumps(s.report_call('custom/getPage',{'appId':p[0]},method='GET'))
    if '6b2acccd54f0997e19fa8999' in r: print('ON PAGE',p)
    for cid in set(re.findall(r'"value": "([0-9a-f]{24})"',r)):
        try: g=chart.get_chart(s,cid,page_id=p[0]); g=g.get('data',g)
        except Exception: continue
        if g.get('formulas'): out.append((p[1],cid,g['name'],g['reportType'],g['formulas'],[y for y in g['yaxisList'] if y['controlId'] in [f.get('controlId') for f in g['formulas']]]))
    return out
with cf.ThreadPoolExecutor(8) as ex:
    n=0
    for o in ex.map(one,pages):
        for q in o:
            n+=1
            if n<3: print(json.dumps(q,ensure_ascii=False)[:1800])
print('charts with formulas',n)

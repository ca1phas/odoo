import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import chart
import json
I=ws_id('Invoices'); R='e8a1d5f7-3c64-4b2e-9f80-6d7c1b3a5e92'; REV='5423c5b7-423e-5a2d-936a-1975ffbb15fa'
def get(i):
    r=chart.get_chart(s,i,app_id=I,app_type=1); return r.get('data',r)
if 'list' in sys.argv:
    r=chart.list_charts(s,I,page_size=100); d=r.get('data',r); L=d if isinstance(d,list) else d.get('list') or d.get('reports') or d
    for c in L:
        cid=c.get('id') or c.get('reportId')
        try: g=get(cid)
        except Exception as e: print(cid,c.get('name'),type(e).__name__); continue
        fc=(g.get('filter') or {}).get('filterControls') or []
        if R in json.dumps(fc): print(cid,g['name'],[(x['filterType'],x['values']) for x in fc if R in json.dumps(x)])
    print(len(L))
else:
    C='6ab3589a3bd0d5cfc3338dcc'; b=get(C)
    items=[ {k:v for k,v in x.items()} for x in b['filter']['filterControls']]
    for x in items:
        if x['controlId']=='6ab357f3bd43f55762240c93': x['values']=[R,REV]
    lock(C,'SALESB-B1','sales')
    try:
        s.api_call('Worksheet','SaveWorksheetFilter',{'name':b['filter'].get('filterName') or '','type':'','worksheetId':I,'appId':APP,'module':2,'items':chart.normalize_filter_items(items),'filterId':b['filter']['filterId']})
        a=get(C)
        A=json.loads(json.dumps(a)); B=json.loads(json.dumps(b))
        for z in (A,B):
            for y in z['filter']['filterControls']: 
                if y['controlId']=='6ab357f3bd43f55762240c93': print(y['filterType'],y['values']); y['values']=0
            z['filter'].pop('conditions',0)
        print('else same:',A==B,[k for k in A if A[k]!=B.get(k)])
        change_log(kind='chart',id=C,name='Overdue invoices',finding='SALESB-B1',lane='sales',what='Payment Status is not Paid -> is not Paid or Reversed',before='fixes/backup/chart-6ab3589a.json')
    finally: unlock(C)

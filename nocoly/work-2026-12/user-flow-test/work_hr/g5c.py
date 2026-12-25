import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _keys
from hap_cli.core import chart
import collections
P='6b2aa571880b6e1f7f905ed5'; C='6b2aa574edbe0c4353941bcf'; U='6b2aa3d5bb0a1fd6d9c224da'; W='6b2aa3d14c38d63d3e7f48a8'
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'appId':APP,'viewId':W,'pageIndex':1,'pageSize':500,'searchType':1,'status':1}); d=r.get('data',r); rows=d['data'] if isinstance(d,dict) else d
print(len(rows),collections.Counter(x.get(U) for x in rows))
if '--save' in sys.argv:
    lock(C,'HR-G5','hr')
    try:
        c=chart.get_chart(s,C,page_id=P); c=c.get('data',c)
        json.dump(c,open(f'{FIX}/backup/chart.{C}.json','x'),ensure_ascii=False)
        sp={**c['split'],'controlId':U,'controlName':'Counted in','controlType':2}
        ds={**c['displaySetup'],'showLegend':True,'isPile':True}
        chart.update_chart(s,report_id=C,app_id=W,worksheet_id=W,owner_app_id=APP,extra={'split':sp,'displaySetup':ds,'name':'Time left by type','desc':'What all employees together have left of each type today. The colour shows whether a type is counted in days or in hours.'})
        n=chart.get_chart(s,C,page_id=P); n=n.get('data',n)
        print(*_keys(c,n)[:20],sep='\n')
        change_log(kind='chart',id=C,name='Days left by type',finding='HR-G5',lane='hr',what='bars coloured by Counted in (days, hours) with a legend; renamed Time left by type',before=f'fixes/backup/chart.{C}.json')
    finally: unlock(C)

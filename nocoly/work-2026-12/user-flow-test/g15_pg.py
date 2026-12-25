from fixlib import *
from hap_cli.core import page,chart
P='6abcad28bd1c7ff41152f308'
d=page.get_page(s,P); d=d.get('data',d); json.dump(d,open(f'fixes/backup/page_{P}.json','w'),ensure_ascii=False)
print(d['version'],d.get('adjustScreen'))
for c in d['components']:
    x=None
    if c['type']==1:
        x=chart.get_chart(s,c['value'],page_id=P); x=x.get('data',x)
    l=c['web']['layout']; print(c['type'],c.get('name'),c.get('value'),(l['x'],l['y'],l['w'],l['h']),x and (x['name'],x['reportType'],x.get('appId'),(x.get('xaxes') or {}).get('controlName'),[y['controlName'] for y in x.get('yaxisList') or []],(x.get('filter') or {}).get('rangeType')))

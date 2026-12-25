from fixlib import *
from hap_cli.core import chart
C='6b2acccd54f0997e19fa8999'; F='c4f0b7e2-5d19-5a63-9c8e-7a21d3f6b916'; T=int(sys.argv[1])
lock(C,'PURCHASE-B16','purchase')
try:
    r=chart.get_chart(s,C); pt=copy.deepcopy(r['pivotTable'])
    for k in ('lineSummary','columnSummary'):
        for x in pt[k]['controlList']:
            if x['controlId']==F: x.update(type=T,name={5:'Calculated',4:'Average of the vendors'}[T]); print(k,x)
    chart.update_chart(s,report_id=C,app_id=r['appId'],extra={'pivotTable':pt,'desc':'Of the lines received: how much was ordered, how much of it came no later than expected, and the share: on time divided by ordered. Under the share stands the average of the vendors.'},worksheet_id=r['appId'],owner_app_id=APP)
    change_log(kind='chart',id=C,name='On-time deliveries',finding='PURCHASE-B16',lane='purchase',what=f'total of the share column: type {T}',before=f'fixes/backup/chart.{C}.json')
finally: unlock(C)

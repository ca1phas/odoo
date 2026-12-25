from fixlib import *
from hap_cli.core import chart
C='6b2acccd54f0997e19fa8999'; PG='6b2acb88880b6e1f7f906176'; Q='6b1fa8ae6833155b66a6261e'; T='6b2acaa6ee32e0febcf08412'; P='6b2acaa9bb0a1fd6d9c22d33'; F='c4f0b7e2-5d19-5a63-9c8e-7a21d3f6b916'
lock(C,'PURCHASE-B16','purchase')
try:
    r=chart.get_chart(s,C); old=json.load(open(f'fixes/backup/chart.{C}.json')); print(old['yaxisList'][2])
    form=f'${T}-1$*100/${Q}-1$'; y=copy.deepcopy(r['yaxisList']); assert y[2]['controlId']==P
    y[2].update(controlId=F,controlName='On time, share of the quantity (%)',controlType=10000001,advancedSetting=None,normType=1,rename='On time, share of the quantity (%)',dataSource=form,dot=2)
    fm=[{'controlId':F,'controlName':'On time, share of the quantity (%)','type':10000001,'dataSource':form,'required':False,'enumDefault':0,'enumDefault2':0,'dot':2,'sourceControlType':0,'sourceDto':2}]
    pt=json.loads(json.dumps(r['pivotTable']).replace(P,F))
    chart.update_chart(s,report_id=C,app_id=r['appId'],extra={'formulas':fm,'yaxisList':y,'pivotTable':pt,'desc':'Of the lines received: how much was ordered, how much of it came no later than expected, and the share: on time divided by ordered.'},worksheet_id=r['appId'],owner_app_id=APP)
    n=chart.get_chart(s,C)
    def cl(d): return {k:v for k,v in d.items() if k not in('controls','account','auth','views')}
    a,b=cl(old),cl(n)
    for k in a:
        if json.dumps(a[k],sort_keys=True)!=json.dumps(b.get(k),sort_keys=True): print('differs',k, json.dumps(b.get(k),ensure_ascii=False)[:700] if k not in('yaxisList','pivotTable') else [ (x['controlId'][-4:],x['normType'],x['rename']) for x in b['yaxisList']])
    change_log(kind='chart',id=C,name='On-time deliveries',finding='PURCHASE-B16',lane='purchase',what='share = sum on time / sum ordered instead of the average of the lines',before=f'fixes/backup/chart.{C}.json')
finally: unlock(C)

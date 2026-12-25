import sys; sys.path.insert(0,'tmp-mrp'); from rl import *
def short(n,flt=lambda c:True):
    i=ctrls(n); i=i.get('data',i)
    for c in i['template']['controls']:
        if len(c['controlId'])==24 and flt(c): print('  ',c['controlId'],c['type'],c['controlName'],'req' if c.get('required') else '',(c.get('dataSource') or '')[:30],','.join(o['value']+'='+o['key'][:8] for o in (c.get('options') or []) if not o.get('isDeleted'))[:150])
print('WC'); short('Work Centers',lambda c:c['type']!=22)
print('WS'); short('Working Schedules'); print('WD'); short('Work Details')
print('TR'); short('Transfer',lambda c:c.get('dataSource')=='6b200bba6833155b66a63a2e'); print('MO'); short('Manufacturing Orders',lambda c:c['controlName'] in('Start','End','# Work Orders'))
r=rows(ws_id('Work Details')); print(len(r), json.dumps({k:v for k,v in r[0].items() if k in('6b',) or len(k)==24},ensure_ascii=False)[:900])

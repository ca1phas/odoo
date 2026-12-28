"""Ends the running recalculations that my own test operations (TEST 28DEC B34) started on my own test quotations. Nothing else is touched."""
from log import *; from hap_cli.core.instance import _history_moment as moment, end_instance
def running(wid,since):
    o=[]
    for p in range(1,40):
        r=s.workflow_call('instance/getHistoryList',{'pageIndex':p,'pageSize':50,'processId':wid,'startDate':moment(since),'status':1},method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or []); o+=r
        if len(r)<50: break
    return o
if __name__=='__main__':
    l=[x for x in running('6b10007ad65a9e3ec9aab8ab',sys.argv[1]) if 'TEST 28DEC B34' in (x.get('title') or '') and x['status']==1]; print(len(l),'running')
    for x in l:
        try: end_instance(s,x['id'])
        except Exception as e: print('not ended',x['id'],str(e)[:80])
    print('left',len([x for x in running('6b10007ad65a9e3ec9aab8ab',sys.argv[1]) if 'TEST 28DEC B34' in (x.get('title') or '') and x['status']==1]))

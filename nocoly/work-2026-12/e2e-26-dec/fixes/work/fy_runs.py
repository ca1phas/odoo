"""runs of given workflows since a time, for one record title or record id: fy_runs.py <since HH:MM:SS> <until HH:MM:SS> <wid,wid> [text]  -> start, end of the last step, title, id"""
from fy_lib import *
from hap_cli.core.instance import _history_moment as moment
def runs(since,until,wids,text=''):
    out=[]
    for w in wids:
        for pg in range(1,8):
            r=tries(s.workflow_call,'instance/getHistoryList',{'pageIndex':pg,'pageSize':50,'processId':w,'startDate':moment(since),'endDate':moment(until)},method='GET'); l=r if isinstance(r,list) else r.get('data') or r.get('list') or []
            out+= [(w,x) for x in l]
            if len(l)<50: break
    return [(w,x) for w,x in out if text in (x.get('title') or '')]
def span(rid):
    d=tries(ins.get_history_detail,s,rid); ws=d.get('works') or []; t=[ (it.get('receiveTime') or '')[:19] for w in ws for it in (w.get('workItems') or [{}])]; u=[(it.get('operationTime') or '')[:19] for w in ws for it in (w.get('workItems') or [{}])]
    return min([x for x in t if x] or ['']), max([x for x in t+u if x] or ['']), d
if __name__=='__main__':
    day=f'{now():%Y-%m-%d} '; a=sys.argv
    L=runs(day+a[1],day+a[2],a[3].split(','),a[4] if len(a)>4 else '')
    N={}
    for w,x in sorted(L,key=lambda q:q[1].get('createDate')):
        b,e,d=span(x['id']); N.setdefault(w,wf_info(w)['name'][:46]); src=(d.get('sourceId') or d.get('triggerId') or '')
        print(b[11:],e[11:],N[w],'|',x.get('title'),'| status',x.get('status'),x['id'])

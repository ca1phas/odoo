import sys, json, datetime as dt
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b33')
from q import *
from hap_cli.core import instance as I
def runs(w, pages=3, size=100):
    out=[]
    for p in range(1,pages+1):
        r=s.workflow_call('instance/getHistoryList',{'processId':w,'pageIndex':p,'pageSize':size},method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or [])
        out+=r
        if len(r)<size: break
    return out
if __name__=='__main__':
    for w in sys.argv[1:]:
        R=runs(w); print('==',w,len(R),{k:(str(v)[:60]) for k,v in R[0].items()} if R else '')

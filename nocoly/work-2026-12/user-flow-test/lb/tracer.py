"""python3 lb/tracer.py <run id>[,<run id>] [depth]   the steps of a run with their times, sub-process runs included"""
import sys,json,time
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core.session import Session
from hap_cli.core import instance as I
s=Session.load('nocoly')
def T(f,*a,**k):
    for i in range(4):
        try: return f(*a,**k)
        except Exception as e: err=e; time.sleep(.6*(i+1))
    raise err
def run(i,depth,maxd,out,tag=''):
    d=T(I.get_history_detail,s,i); d=d.get('data',d)
    for w in d.get('works') or []:
        n=w['flowNode']; 
        out.append((w.get('startDate') or '',w.get('endDate') or '',tag+'  '*depth+n['name'],n['type'],w.get('status'),i))
        if n['type']==16 and depth<maxd:
            h=T(I.get_history_list,s,process_id=n['subProcessId'],instance_id=i,work_id=w['workId'],page_size=50)
            for r in h['data'] or []: run(r['id'],depth+1,maxd,out,tag)
if __name__=='__main__':
    maxd=int(sys.argv[2]) if len(sys.argv)>2 else 1
    out=[]
    for k,i in enumerate(sys.argv[1].split(',')): run(i,0,maxd,out,'AB CDEFG'[k]+' ' if ',' in sys.argv[1] else '')
    if ',' in sys.argv[1]: out.sort(key=lambda x:x[0])
    for a,b,n,t,st,i in out: 
        if t not in (1,2): print(a[11:],b[11:],n,'' if st==2 else f'STATUS {st}')

import sys,json,time,datetime,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import s
from hap_cli.core import instance as I
P=lambda t: datetime.datetime.strptime(t,'%Y-%m-%d %H:%M:%S')
def rows(w,since,until=''):
    out=[];pg=1
    while True:
        for k in range(4):
            try: r=I.get_history_list(s,w,page_index=pg,page_size=100,start_date=since,end_date=until)['data'] or []; break
            except Exception as e: err=e; time.sleep(.6*(k+1))
        else: raise err
        out+=r
        if len(r)<100 or pg>=30: return out
        pg+=1
if __name__=='__main__':
    since=sys.argv[1]
    for w,n in (('6ac628f6f43c1c6efbfc45cd','RESERVE'),('6afc6b3d13d72f8ee4cd4ee6','CHECK'),('6ac5afa8f43c1c6efbf32dea','BUTTON')):
        R=rows(w,since); D=[]
        for r in R:
            if r.get('completeDate') and r.get('createDate'): D.append(((P(r['completeDate'])-P(r['createDate'])).total_seconds(),r['createDate'],r['title'],r['id'],r['status']))
        D.sort(reverse=True)
        import collections
        print(n,len(R),'runs; status',collections.Counter(r['status'] for r in R),'median',D[len(D)//2][0] if D else '-','p90',D[len(D)//10][0] if D else '-','p99',D[len(D)//100][0] if D else '-'); 
        for d in D[:12]: print('   ',d)

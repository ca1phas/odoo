import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
import fixlib; _fn=fixlib._fn
def tree(wid):
    r=s.workflow_call('flowNode/get',{'processId':wid},method='GET'); r=r.get('data') or r; m=r['flowNodeMap']; st=r.get('startEventId') or next(k for k,n in m.items() if n.get('typeId')==0)
    def walk(i):
        o=[]
        while i and i in m:
            n=m[i]; t=n.get('typeId'); tag={0:'S',1:'B',2:'P',6:'A',7:'G',8:'W',9:'F',12:'D',13:'M',14:'C',16:'SUB',27:'N'}.get(t,t)
            if t==1: o.append('{'+' | '.join(walk(k) for k in n.get('flowIds') or [])+'}')
            else: o.append(f"{(n.get('name') or '')[:26]}:{tag}:{i[-4:]}")
            i=n.get('nextId')
            if i=='99': break
        return ' > '.join(o)
    return walk(st),m
if __name__=='__main__':
    for w in ('6ad9e5b04c214f5981bdde03','6b2e29d6ffa867db91768ca8','6aed2d6aba9d708102891429','6b1fb7dfa7d279fdd1b116cd','6b2db3cbf628c04aa3a8aeb6','6b2b1b8bffa867db91d9c9dc'):
        t,m=tree(w); i=t.find('Make the'); 
        if w!='6ad9e5b04c214f5981bdde03': print('\n##',w,t[max(0,i-30):][:950])
        for k,n in m.items():
            if n.get('typeId')==16:
                d=_fn.get_node_detail(s,w,k,16); d=d.get('data',d); print('   SUB',n['name'][:36],{q:d.get(q) for q in('executeType','nextExecute','isExecuteAll') if d.get(q) is not None})

"""the steps of a workflow from the dump of 26 Dec 19:00 as a short tree:  python3 fixes/work/financer_tree.py <id or last 6> [depth]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from financer_gaps import *
def go(d,x,dep,mx,out,stop=None):
    N=d['nodes']
    while x and x in N and x!=stop:
        n=N[x]; t=n.get('typeId'); k={0:'START',1:'?',2:'',6:'WRITE '+str(n.get('actionId')),7:'get',13:'list',14:'code',16:'SUB',9:'calc',12:'WAIT',27:'tell',17:'push'}.get(t,str(t)); y=d['det'].get(x) or {}
        tgt=menu.get(y.get('appId'),'') if t in (6,13,7) else ''
        if t!=2: out.append('  '*dep+f"{k}: {n.get('name')}"+(f' [{tgt}]' if t==6 else ''))
        if t==1:
            for p in n.get('flowIds') or []:
                out.append('  '*dep+f"  /{N[p].get('name') or 'else'}"); 
                if dep<mx: go(d,N[p].get('nextId'),dep+2,mx,out)
        x=n.get('nextId')
if __name__=='__main__':
    for a in sys.argv[1].split(','):
        i=next(k for k in D if k.endswith(a)); d=D[i]; out=[]; go(d,d['nodes'][d['start']].get('nextId'),0,int(sys.argv[2]) if len(sys.argv)>2 else 2,out); print('==',W.get(i,{}).get('ws'),'›',d['name'],i); print('\n'.join(o[:110] for o in out[:int(sys.argv[3]) if len(sys.argv)>3 else 40]))

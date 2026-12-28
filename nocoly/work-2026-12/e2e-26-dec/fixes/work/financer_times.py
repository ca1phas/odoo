"""how long a run took and what it went through:  python3 fixes/work/financer_times.py <run id> …"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import instance as ins
def steps(run):
    d=ins.get_history_detail(s,run); out=[]
    def walk(x):
        if isinstance(x,dict):
            fn=x.get('flowNode') or {}
            if fn.get('name'): out.append((x.get('startDate') or '',x.get('endDate') or '',fn['name'],x.get('status')))
            for v in x.values(): walk(v)
        elif isinstance(x,list): [walk(v) for v in x]
    walk(d); return d,out
if __name__=='__main__':
    for r in sys.argv[1:]:
        d,o=steps(r); say(r,d.get('createDate'),'status',d.get('status'),'| steps',len(o),'| last step ended',max([x[1] for x in o] or [''])[11:],'|',' > '.join(f"{x[2]}[{x[0][17:]}]" for x in o)[:900])

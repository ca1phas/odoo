"""what the guard decided:  python3 fixes/work/runs_of.py "<since>" <workflow id> …   one line per run: time, record, went on | stopped as a second click"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import instance as ins, workflow as wf
import subprocess
since,ids=sys.argv[1],sys.argv[2:]
o=subprocess.run([sys.executable,'hist.py','--since',since,'--wf',','.join(ids),'--status','all'],capture_output=True,text=True).stdout
for l in o.split('\n'):
    m=re.search(r'run ([0-9a-f]{24})',l)
    if not m or not any(True for _ in [0]): continue
    d=ins.get_history_detail(s,m[1]); t=json.dumps(d,ensure_ascii=False)
    names=[]
    def walk(x):
        if isinstance(x,dict):
            fn=x.get('flowNode') or {}
            if fn.get('name'): names.append(fn['name'])
            for v in x.values(): walk(v)
        elif isinstance(x,list): [walk(v) for v in x]
    walk(d); names=list(dict.fromkeys(names)); g=names.index('Is it a second click?') if 'Is it a second click?' in names else -1; after=names[g+1:] if g>=0 else []
    real=[n for n in after if n not in ('Clicked twice?','No','Yes: the first one does it')]
    print(l[:19],'|',l.split('|')[2].strip()[:46],'|',l.split('|')[3].strip()[:28],'|',l.split('|')[1].strip(),'|','no guard step in the run' if g<0 else ('WENT ON: '+', '.join(real)[:90] if real else 'stopped as a second click'),'|',m[1])

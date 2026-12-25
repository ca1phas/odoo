import subprocess,sys,re,json
for i in sys.argv[1:]:
    t=subprocess.run(['./todo.py','finance',i],capture_output=True,text=True).stdout
    print('#####',i)
    for k in ('TITLE','HAPPENS','SHOULD','REPEAT'):
        m=re.search(rf'^{k}: (.*)$',t,re.M); print(k,(m.group(1) if m else '')[:900])
    last=None
    for l in open('fixes/finance.jsonl'):
        d=json.loads(l)
        if d['id']==i: last=d
    for k in ('what','objects','test','seen','left','records'): print('-',k,str(last.get(k))[:700])

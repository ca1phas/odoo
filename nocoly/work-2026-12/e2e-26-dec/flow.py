#!/usr/bin/env python3
"""One flow as a work list:  ./flow.py crm CRM-06 [from step]      ./flow.py crm  = the list of flows with what is done"""
import json,sys,signal
signal.signal(signal.SIGPIPE,signal.SIG_DFL)
k=sys.argv[1]; F=json.load(open(f'flows/{k}.json'))['flows']; done={}
for l in open(f'results/{k}.jsonl'):
    r=json.loads(l); done[(r['flow'],str(r['no']))]=r['result']
if len(sys.argv)<3:
    V={x['id']:x['verdict'] for x in json.load(open(f'verdicts/{k}.json'))['flows']}
    for f in F: n=sum((f['id'],str(s['no'])) in done for s in f['steps']); print(f"{f['id']} {f['name']} | {n}/{len(f['steps'])} logged | {V.get(f['id'],'-')}")
    sys.exit()
f=next((x for x in F if x['id']==sys.argv[2]),None)
if not f: sys.exit(sys.argv[2]+' is with another tester now. Leave it, and count it as not yours. Your list: '+', '.join(x['id'] for x in F))
f=f; lo=int(sys.argv[3]) if len(sys.argv)>3 else 1
print(f['id'],f['name'],'|',f['who'],'|',f['goal']); print('START:',' ; '.join(map(str,f.get('start') or [])))
for s in f['steps']:
    if int(s['no'])>=lo: print(f"{s['no']} [{s.get('type')}] {s['do']} | AT {s.get('where')} | EXPECT {s['expect']}")
print('BASIS:',str(f.get('basis'))[:900])

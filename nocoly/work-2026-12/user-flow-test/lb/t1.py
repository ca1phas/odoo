from lib import *
P='lb/turn.json'; F=json.load(open(P)) if os.path.exists(P) else {}
sv=lambda: json.dump(F,open(P,'w'),indent=1)
if 'trial' not in F:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','pbp','-n','TEST UAT WMS trial - one reservation of a transfer at a time','-d','A trial of 25 December 2026. It may be deleted.'],capture_output=True,text=True); print(r.stdout[-400:],r.stderr[-300:])
    d=json.loads(r.stdout); d=d.get('data',d); F['trial']=d.get('id') if isinstance(d,dict) else d; sv()
f=mk(F['trial']); f.show()
for i,r in f.nodes.items(): print(i,r['type'],json.dumps(f.det[i],ensure_ascii=False)[:900])

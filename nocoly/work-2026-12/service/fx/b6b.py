import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/../service/fx')
from b6r import *
n=sys.argv[1]; k=int(sys.argv[2]); ve,lu=P[n]
todo=[r for r in rows(n) if not r.get(lu)][:k]
data=[{'rowid':r['rowid'],ve:link(r[ve])} for r in todo]
c=['hap','--profile','nocoly','worksheet','record','batch-update',ws_id(n),'--ignore-rules','--no-defaults','--no-workflow','--rows',json.dumps(data)]
p=subprocess.run(c,capture_output=True,text=True); print((p.stdout+p.stderr)[-500:])
time.sleep(5); print([(r['rowid'][:8],r.get(lu)) for r in rows(n) if r['rowid'] in [t['rowid'] for t in todo]])

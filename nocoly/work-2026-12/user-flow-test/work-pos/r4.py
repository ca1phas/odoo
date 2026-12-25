import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS Configs','POS-B4','pos')
for r in w.rules(): print(r['ruleId'],r['type'],r.get('checkType'),r['disabled'],r['name'])
o=subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','list',w.id,'-a',APP,'--view-id',w.id,'--page-size','200'],capture_output=True,text=True); 
try: d=json.loads(o.stdout)
except Exception: print(o.stdout[:500],o.stderr[:300]); raise
d=d.get('data',d); rows=d.get('rows') or d.get('data') or d
N,D,A=[w.c(x)['controlId'] for x in ('Name','Default Pricelist','Available Pricelists')] if any(c['controlName']=='Name' for c in w.controls) else ('',w.c('Default Pricelist')['controlId'],w.c('Available Pricelists')['controlId'])
print(len(rows), w.controls[0]['controlName'])
for r in rows: print(str(r.get(N) or r.get(w.controls[0]['controlId']))[:40],'|',str(r.get(D))[:160],'|',str(r.get(A))[:300])

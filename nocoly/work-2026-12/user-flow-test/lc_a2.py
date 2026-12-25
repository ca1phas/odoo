# PRJ-B19 (a): write the marker, one test record first, then the rest; read every one back
from lc import *
from hap_cli.core import record as rec
OWN='6b2dfc484c38d63d3e83ccfe'; PR=ws_id('Projects'); ids=json.load(open('lc_a_ids.json'))
def put(i):
    r=row('Projects',i)
    if r.get(OWN): return i,'had '+r[OWN]
    for k in range(3):
        try: rec.update_record(s,PR,i,[{'controlId':OWN,'type':2,'value':i}],app_id=APP,check_rules=False,fill_defaults=False); break
        except Exception as e: err=e; time.sleep(1+k)
    else: return i,'FAILED '+repr(err)[:120]
    g=row('Projects',i); return i,('ok' if g.get(OWN)==i else 'NOT STORED '+str(g.get(OWN)))
which=sys.argv[1]; todo=['264ee248-0fc8-41bb-9ae4-357eb6089443'] if which=='one' else ids
print(stamp())
with cf.ThreadPoolExecutor(4) as ex: R=list(ex.map(put,todo))
from collections import Counter
print(Counter(x[1].split()[0] for x in R),[x for x in R if not x[1].startswith(('ok','had'))]); print(stamp())

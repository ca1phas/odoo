"""Does the worker of the printed tax lines see the note its caller wrote a moment before? Two changes of the same line of an own order with 12 lines, 18 seconds apart: the second one must reach the order."""
from chg import *; from taxes import get, PA, TAXF
o=find('S01877'); L=lines(o['rowid']); q=fid(LINES,'Quantity',6); t=lambda:(dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%H:%M:%S')
def show(w): x=get(ORDERS,o['rowid']); print(t(),w,'printed',x.get(PA),'order Tax',x.get(TAXF),flush=True); return abs(float(re.sub(r'[^\d.-]','',x.get(PA) or '0') or 0)-float(x.get(TAXF) or 0))<.005
show('before'); upd(L[4]['rowid'],[cell('Quantity',6,'60')]); time.sleep(18); a=show('18 s after the first change'); upd(L[4]['rowid'],[cell('Quantity',6,'75')]); time.sleep(18); b=show('18 s after the second change'); print('AGREE' if b else 'NOT RIGHT')
for ty in (1,2): pass

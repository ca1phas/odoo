import sys; sys.path.insert(0,'.')
from fixlib import *
F=open('purchase-work/b15.id').read().strip(); REC='6b1fa8ae6833155b66a62625'
w=Sheet('Purchase Orders','PURCHASE-B15','purchase')
def ch(c):
    s1=c['showControls']; assert F not in s1; s1.insert(s1.index(REC),F)
    a=c['advancedSetting']; print({k:str(v)[:120] for k,v in a.items()})
    l=json.loads(a['controlssorts']); l.insert(l.index(REC),F); a['controlssorts']=json.dumps(l)
    if a.get('widths'): print('WIDTHS',a['widths'][:300])
w.change({'Order Lines':ch},'the day of each line stands in the table')
c=Sheet('Purchase Orders').c('Order Lines'); print(F in c['showControls'], F in c['advancedSetting']['controlssorts'], len(c['showControls']))

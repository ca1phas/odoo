import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
w=Sheet('Invoice Lines','MASTER-B23','master'); d=w.c('Document Type')
names=[c['controlName'] for c in w.controls]
NAME="Document's salesperson (Service)"
if NAME not in names:
    f={k:copy.deepcopy(v) for k,v in d.items() if k not in('controlId','alias','attribute')}
    f.update(controlName=NAME,alias='',sourceControlId='6aa920d74a73a3142152e693',sourceControlType=26,strDefault='00',fieldPermission='011',row=21,col=0,size=6,desc='',hint='',options=[],sourceControl=None)
    print(w.add([f],'the salesperson of the document, for the list of own invoice lines'))
w.load(); c=w.c(NAME); print({k:c.get(k) for k in('controlId','type','dataSource','sourceControlId','sourceControlType','strDefault','fieldPermission','row','col')}, 'max row',max(x['row'] for x in w.controls if x['row']<9000), [ (x['controlName'],x['row']) for x in w.controls if x['row'] in(20,21,22)])

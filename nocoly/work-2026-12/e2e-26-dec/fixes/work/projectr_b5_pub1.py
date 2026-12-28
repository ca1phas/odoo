"""publish the one place that adds up; then the workflow of a project's order line calls it"""
from projectr_lib import *
import sys
SUBP='6b2b7e6cfde3866cd8093728'; SUBN='Project Sub - What a project has still to invoice'
if 'sub' in sys.argv:
    f=Flow.__new__(Flow); 
    # go on with the draft that is there: the backup of 23:22 is what it was before
    b=json.load(open(f'{FIX}/backup/{SUBP}.26232235.json')); f.wid,f.finding,f.lane,f.added,f.replaced=SUBP,'E2E-PRJ-B5','projectr',set(),set(); lock(SUBP,'E2E-PRJ-B5','projectr'); f.info=b['info']; f.backup=f'{FIX}/backup/{SUBP}.26232235.json'; f._read(); f.before=b['details']; f.order=list(b['details'])
    f.publish(['Its tasks that name an order line','Its orders','What its orders have still to invoice'],'adds up the lines of all orders of the project: those whose Project it is, the order it is linked to by its Sales Order Item, and those its tasks name; lines that made another project count there only')
if 'item' in sys.argv:
    W='6b2b3c36f628c04aa331301f'; f=Flow(W,'E2E-PRJ-B5',lane='projectr')
    st=next(i for i,n in f.nodes.items() if n['type']==START); x=f.d(st); say('start on',x.get('triggerId'),x.get('assignFieldIds'))
    n=f.add('Were they on another one before?',SUB,'What it has still to invoice',ws=ws_id('Projects'))
    f.set(n,{'appId':ws_id('Projects'),'appType':1,'selectNodeId':st,'executeType':3,'subProcessId':SUBP,'subProcessName':SUBN,'nextExecute':True,'fields':[],'executeAllCount':50000})
    f.set(st,lambda d: d.update(assignFieldIds=['6b2b296c60452c88e5560575','6b2b404e3c113f1770606fef']))
    f.show(); d=f.d(n); say({k:v for k,v in d.items() if k!='processList'}); say(f.check()[0]); say({k:v[:6] for k,v in f.diff(quiet=True).items()})

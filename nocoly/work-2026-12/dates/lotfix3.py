"""WMSD-B5 step 3: the other side of Stock Move Lines › Lot/Serial Number on the lot (hidden, reserved id), then the lot's On Hand Quantity adds up the change of its lines instead of its balances.
   python3 lotfix3.py link | total | back"""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _ws,_rel_ids,_sig,_keys
FWD,REV='6ac327555e337edf2bf1bfaa','6ac327555e337edf2bf1bfab'; OH='6b2d190e3c113f177063c2a2'; CH='6b2ea0273c113f1770646cb7'; step=sys.argv[1]
LT=Sheet('Lots & Serial Numbers','WMSD-B5','wms')
if step=='link':
    if any(c['controlId']==REV for c in LT.controls): print('is there already'); raise SystemExit
    lock(LT.id,'WMSD-B5','wms')
    try:
        LT.load(); b=LT._backup('fields',LT.controls); before={c['controlId']:_sig(c) for c in LT.controls}
        new={'controlId':REV,'controlName':'Stock Move Lines (Service)','type':29,'row':9999,'col':0,'size':12,'enumDefault':2,'dataSource':'6ac323960e590eb436fe2dd9','sourceControlId':FWD,'sourceControlType':6,'strDefault':'000','fieldPermission':'011','showControls':[],'alias':'x_move_line_ids','desc':'The stock movements of this lot or serial number, for its quantity on hand.','advancedSetting':{'allowlink':'1','searchrange':'1','scanlink':'1','scancontrol':'1','showtype':'2','sorttype':'zh','allowdelete':'0','allowexport':'1','allowedit':'0','showquick':'0'}}
        r=_ws.save_controls(s,LT.id,_rel_ids(LT.controls)+[new],version=LT.version); print({k:r.get(k) for k in('code','msg')} if isinstance(r,dict) else r)
        LT.load(); after={c['controlId']:_sig(c) for c in LT.controls}; diff={i for i in set(before)|set(after) if before.get(i)!=after.get(i)}; print('changed fields',[(after.get(i) or before.get(i))['controlName'] for i in diff]); print({k:v for k,v in after.get(REV,{}).items() if k not in('options',)})
        change_log(kind='new fields',id=LT.id,name=LT.name,finding='WMSD-B5',lane='wms',steps=['Stock Move Lines (Service)'],what='hidden other side of Stock Move Lines › Lot/Serial Number',backup=b)
    finally: unlock(LT.id)
if step in('total','back'):
    c=LT.c(OH); f=json.loads(c['advancedSetting'].get('filters') or '[]')
    if step=='total': LT.change({OH:lambda c:(c.update(dataSource=f'${REV}$',sourceControlId=CH),c['advancedSetting'].update(filters=''))},'the quantity of a lot adds up what its movements changed in the own stock, no longer its shelves: two shelves of one lot changed by one transfer got in each other\'s way, and one of them kept its old quantity')
    else:
        old=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lot_onhand_before.json')); LT.change({OH:lambda c:(c.update(dataSource=old['dataSource'],sourceControlId=old['sourceControlId']),c['advancedSetting'].update(filters=old['advancedSetting']['filters']))},'back to the sum of the shelves')
    c=LT.c(OH); print({k:c.get(k) for k in('controlName','type','dataSource','sourceControlId','enumDefault','dot')},c['advancedSetting'].get('filters'))

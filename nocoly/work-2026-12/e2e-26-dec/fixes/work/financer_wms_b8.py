"""E2E-WMS-B8: the list Allocation of a receipt (and of a batch) goes by the priority of the transfer.   python3 fixes/work/financer_wms_b8.py field | sort | back"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
NAME='Priority of its Transfer (Service)'; REL='6ac327555e337edf2bf1bf5c'; PRIO='6ac324270e590eb436fe2e78'; OLD='6ac322a60e590eb436fe2d99'; LISTS={'Transfers':'6b25390f3c113f17705cfaa2','Batch Transfers':'6b2c0901bb0a1fd6d9c5c8f7'}
M=Sheet('Stock Moves','E2E-WMS-B8','financer')
if 'field' in sys.argv:
    if any(c['controlName']==NAME for c in M.controls): raise SystemExit('it is there')
    m=M.c('Type of Operation'); say({k:v for k,v in m.items() if k in ('type','dataSource','sourceControlId','sourceControlType','strDefault','enumDefault','enumDefault2','fieldPermission','advancedSetting','size')})
    b={k:copy.deepcopy(m[k]) for k in ('type','strDefault','enumDefault','enumDefault2','fieldPermission','advancedSetting','size') if k in m}; b.update(controlName=NAME,alias='x_transfer_priority',dataSource=f'${REL}$',sourceControlId=PRIO,sourceControlType=11,row=9999,fieldPermission='011',hint='The priority of the transfer this operation belongs to, for the order of the list Allocation.')
    M.add([b],'the priority of the transfer, for sorting the list Allocation')
if 'sort' in sys.argv or 'back' in sys.argv:
    new=M.c(NAME)['controlId']; a,z=(OLD,new) if 'sort' in sys.argv else (new,OLD)
    for ws,cid in LISTS.items():
        w=Sheet(ws,'E2E-WMS-B8','financer'); so=json.loads(w.c(cid)['advancedSetting']['sorts']); say(ws,json.dumps(so)[:400]); assert any(x['controlId']==a for x in so)
        for x in so:
            if x['controlId']==a: x['controlId']=z; x.update({k:30 if z==new else 11 for k in ('dataType','datatype') if k in x and 'sort' not in k})
        w.change({cid:{'advancedSetting':{'sorts':json.dumps(so,separators=(',',':'))}}},'the list goes by the priority of the transfer')

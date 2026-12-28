"""E2E-WMS-B8: 1 for an operation of an urgent transfer, 0 for every other (many transfers made by workflows have no priority: they count as normal).   python3 fixes/work/financer_b8c.py field | look | old | sort"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from fixlib import *
M=Sheet('Stock Moves','E2E-WMS-B8','financer'); LK=M.c('Priority of its Transfer (Service)')['controlId']; NAME='Urgent First (Service)'; ST='6ac322a60e590eb436fe2d95'; REL='6ac327555e337edf2bf1bf5c'
if 'field' in sys.argv:
    m=M.c('Demand in Product Unit (Service)'); b={k:copy.deepcopy(m[k]) for k in ('type','enumDefault','enumDefault2','fieldPermission','advancedSetting','size','dot') if k in m}
    b.update(controlName=NAME,alias='x_urgent_first',dot=0,row=9999,fieldPermission='011',dataSource=json.dumps({'type':'mdfunction','expression':f'IF(${LK}$=="Urgent",1,0)','status':1}),hint='1 when the transfer is urgent. The list Allocation goes by it.'); b['advancedSetting']={k:v for k,v in (b.get('advancedSetting') or {}).items() if k in ('sorttype','defaultfunc')} or {'sorttype':'en'}
    M.add([b],'a number to sort the list Allocation by: urgent transfers first')
def val(i,*f): d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':M.id,'rowId':i,'getType':1,'appId':APP}); d=json.loads(d.get('data',d)['rowData']); return [d.get(x) for x in f]
def page(p,flt,size=200): return s.api_call('Worksheet','GetFilterRows',{'worksheetId':M.id,'viewId':M.id,'pageSize':size,'pageIndex':p,'status':1,'searchType':1,'getType':1,'filterControls':flt})
if 'look' in sys.argv or 'old' in sys.argv or 'sort' in sys.argv:
    F=M.c(NAME)['controlId']; o={x['value']:x['key'] for x in M.c(ST)['options']}; opn={'controlId':ST,'dataType':11,'spliceType':1,'filterType':51,'value':'','values':[v for k,v in o.items() if k not in ('Done','Cancelled')]}; urg={'controlId':LK,'dataType':30,'spliceType':1,'filterType':2,'value':'','values':['4de30017-2e86-4d52-bfc5-68f3a995c1b8']}
    emp={'controlId':F,'dataType':6,'spliceType':1,'filterType':7,'value':'','values':[]}
if 'look' in sys.argv:
    u=page(1,[urg],20); say('urgent ones',u.get('count'),[val(x['rowid'],LK,F) for x in u['data'][:3]]); say('open ones without the number',page(1,[opn,emp],1).get('count')); n=page(1,[opn],5)['data']; say([val(x['rowid'],LK,F) for x in n[:3]])
if 'old' in sys.argv:
    ids=[]; p=1
    while True:
        d=page(p,[opn])['data']; ids+=[x['rowid'] for x in d]
        if len(d)<200: break
        p+=1
    with cf.ThreadPoolExecutor(5) as ex: list(ex.map(lambda i:s.api_call('Worksheet','RefreshSummary',{'worksheetId':M.id,'rowId':i,'controlId':F}),ids))
    time.sleep(3); say(len(ids),'worked out; open ones without the number now',page(1,[opn,emp],1).get('count')); say([val(i,LK,F) for i in ids[:2]])
if 'sort' in sys.argv:
    for ws,cid in {'Transfers':'6b25390f3c113f17705cfaa2','Batch Transfers':'6b2c0901bb0a1fd6d9c5c8f7'}.items():
        w=Sheet(ws,'E2E-WMS-B8','financer'); so=json.loads(w.c(cid)['advancedSetting']['sorts']); assert any(x['controlId']==LK for x in so)
        for x in so:
            if x['controlId']==LK: x['controlId']=F
        w.change({cid:{'advancedSetting':{'sorts':json.dumps(so,separators=(',',':'))}}},'the list shows urgent transfers first, then goes by the date')

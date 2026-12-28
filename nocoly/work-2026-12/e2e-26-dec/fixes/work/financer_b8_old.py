"""the new look-up on operations that are still open:  python3 fixes/work/financer_b8_old.py [--one | --all]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
M=Sheet('Stock Moves'); F=M.c('Priority of its Transfer (Service)')['controlId']; ST='6ac322a60e590eb436fe2d95'; REL='6ac327555e337edf2bf1bf5c'; o={x['value']:x['key'] for x in M.c(ST)['options']}; say(o)
openv=[v for k,v in o.items() if k not in ('Done','Cancelled','Canceled')]
def page(p,size=200): return s.api_call('Worksheet','GetFilterRows',{'worksheetId':M.id,'viewId':M.id,'pageSize':size,'pageIndex':p,'status':1,'searchType':1,'getType':1,'filterControls':[{'controlId':ST,'dataType':11,'spliceType':1,'filterType':51,'value':'','values':openv},{'controlId':F,'dataType':30,'spliceType':1,'filterType':7,'value':'','values':[]}]})
r=page(1,1); say('open operations without it',r.get('count'))
def val(i): d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':M.id,'rowId':i,'getType':1,'appId':APP}); d=json.loads(d.get('data',d)['rowData']); return d.get(F),bool(json.loads(d.get(REL) or '[]'))
def ref(i): return s.api_call('Worksheet','RefreshSummary',{'worksheetId':M.id,'rowId':i,'controlId':F})
if '--one' in sys.argv:
    i=next(x['rowid'] for x in page(1)['data'] if x.get(REL) and x[REL]!='[]'); say(i,'before',val(i)); say(str(ref(i))[:160]); time.sleep(2); say('after',val(i))
if '--all' in sys.argv:
    ids=[]; p=1
    while True:
        d=page(p)['data']; ids+=[x['rowid'] for x in d if x.get(REL) and x[REL]!='[]']
        if len(d)<200: break
        p+=1
    t=time.time()
    with cf.ThreadPoolExecutor(5) as ex: list(ex.map(ref,ids))
    time.sleep(3); say(len(ids),'worked out in',round(time.time()-t),'s; still without it:',page(1,1).get('count'),'(those of no transfer among them)')

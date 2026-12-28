"""the marker "Its own record (Service)" for records made before it existed (no workflow is started):  python3 fixes/work/financer_fill.py <worksheet> <field id> <finding> [--write]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
WS,F,FIND=ws_id(sys.argv[1]),sys.argv[2],sys.argv[3]
def get(ft,size=200):
    flt=[{'controlId':F,'dataType':2,'spliceType':1,'filterType':ft,'value':'','values':[]}] if ft else []
    return s.api_call('Worksheet','GetFilterRows',{'worksheetId':WS,'viewId':WS,'pageSize':size,'pageIndex':1,'status':1,'filterControls':flt,'searchType':1,'getType':1})
say('records',get(0,1).get('count'),'| without the marker',get(7,1).get('count'))
if '--write' in sys.argv:
    done=0; bad=[]; names=0
    def one(i):
        for k in range(3):
            try: s.api_call('Worksheet','UpdateWorksheetRows',{'worksheetId':WS,'appId':APP,'rowIds':[i],'cells':dict(controlId=F,controlName='Its own record (Service)',type=2,value=i),'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','triggerWorkflow':False,'viewId':WS}); return None
            except Exception as e: err=e; time.sleep(1+k)
        return i,str(err)[:120]
    for _ in range(12):
        ids=[x['rowid'] for x in get(7).get('data') or []]
        if not ids: break
        with cf.ThreadPoolExecutor(6) as ex: b=[x for x in ex.map(one,ids) if x]
        done+=len(ids)-len(b); bad+=b
        if b: break
        time.sleep(2)
    say('written',done,'refused',bad[:3],'| now without',get(7,1).get('count')); change_log(kind='records',id=WS,name=sys.argv[1],finding=FIND,lane='financer',steps=['Its own record (Service)'],what=f'the hidden marker filled on {done} older records, no workflow started',backup='')

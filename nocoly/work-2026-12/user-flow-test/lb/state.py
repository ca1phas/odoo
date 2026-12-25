"""python3 lb/state.py   every receipt of the test and its next transfer: status, wanted, reserved, lines"""
import sys,json,concurrent.futures as cf
from lib import *
R=json.load(open("lb/recs.json")); _n=[int(x) for x in sys.argv[1:] if x.isdigit()] if sys.argv[0].endswith("state.py") else []; a=_n[0] if _n else 0; z=_n[1] if len(_n)>1 else 99
OPT={o['key']:o['value'] for c in Sheet('Transfer').controls+Sheet('Stock Moves').controls for o in c.get('options') or []}
def row(ws,i):
    for k in range(4):
        try: x=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'rowId':i,'getType':1,'appId':APP,'getTemplate':False}); d=x.get('data',x); return json.loads(d['rowData'])
        except Exception as e: err=e; time.sleep(.5)
    raise err
def rel(ws,i,c):
    x=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':ws,'rowId':i,'controlId':c,'pageIndex':1,'pageSize':50,'getWorksheet':False}); d=x if isinstance(x,list) else x.get('data',x); return d if isinstance(d,list) else d.get('data') or []
st=lambda v: OPT.get(json.loads(v or '[""]')[0],v)
def tr(i):
    t=row(TR,i); ops=rel(TR,i,'6ac327555e337edf2bf1bf5d'); lines=[row(SML,l['rowid']) for l in rel(TR,i,'6ac327555e337edf2bf1bfb5')]
    dem=sum(float(o.get('6ac322a60e590eb436fe2d92') or 0) for o in ops); q=sum(float(l.get('6ac3239c0e590eb436fe2de4') or 0) for l in lines); res=sum(float(l.get('6ac5a7fa91143e1169ecfa92') or 0) for l in lines)
    return dict(ref=t['6ac313b75e337edf2bf1ba04'],status=st(t[TSTATUS]),now=t.get(NOW_) or '',ops=[st(o.get('6ac322a60e590eb436fe2d95')) for o in ops],wanted=dem,quantity=q,reserved=res,lines=len(lines),next=[n['rowid'] for n in rel(TR,i,'6b250da0bb0a1fd6d9bf6f6e')])
def one(r):
    a=tr(r[1]); return r[0],a,[tr(n) for n in a['next']]
if __name__=='__main__':
    with cf.ThreadPoolExecutor(8) as ex: O=list(ex.map(one,R[a:z]))
    bad=0
    for lab,a_,n in O:
        ok=all((x['status']=='Ready' and x['reserved']==x['wanted'] and x['lines']>0 and set(x['ops'])=={'Ready'}) for x in n); bad+=not ok and bool(n)
        print(lab[-3:],a_['ref'],a_['status'],a_['now'],'|',' ; '.join(f"{x['ref']} {x['status']} wants {x['wanted']:g} reserved {x['reserved']:g} lines {x['lines']} {x['ops'] if len(set(x['ops']))>1 else ''}{x['now']}" for x in n) or '-','' if ok or not n else '   <<<<')
    print(len(O),'receipts,',sum(bool(n) for _,_,n in O),'with a next transfer,',bad,'not right')

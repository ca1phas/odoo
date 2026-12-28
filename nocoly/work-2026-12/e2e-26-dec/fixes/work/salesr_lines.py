"""read-only: python3 fixes/work/salesr_lines.py <order row id> [seconds]   the lines of an order as stored (price, tax, discount, notes), again whenever they change"""
import sys, time; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
W=ws_id('Order Lines'); O=ws_id('Orders'); F=dict(price='6ab0ca1be43d174ab3753657',disc='6ab0ca1be43d174ab3753658',comp='6abd25325e337edf2bf1596f',tok='6abd25325e337edf2bf15970',done='6abd25325e337edf2bf15971',list='6b308c03bb0a1fd6d9c7a415',rule='6abd25325e337edf2bf15972')
sh=Sheet('Order Lines'); TAX=sh.c('Taxes')['controlId'] if len([c for c in sh.controls if c['controlName']=='Taxes'])==1 else [c['controlId'] for c in sh.controls if c['controlName']=='Taxes' and c['type']==29][0]
SEQ=[c['controlId'] for c in sh.controls if c['controlName'] in('Sequence','No.')][:1]
def nm(v):
    try: return ','.join(str(x.get('name') or '')[:12] for x in json.loads(v)) if str(v).startswith('[') else str(v or '')
    except Exception: return str(v)[:20]
def look(oid):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'viewId':W,'appId':APP,'searchType':1,'status':1,'pageSize':50,'pageIndex':1,'keyWords':'','filterControls':[{'controlId':'6ab0c740e43d174ab37535b1','dataType':29,'spliceType':1,'filterType':24,'values':[oid]}],'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}]}); r=r.get('data',r); r=r if isinstance(r,list) else r.get('data') or []
    def full(x):
        d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':W,'rowId':x['rowid'],'getType':1,'appId':APP}); d=d.get('data',d); v=json.loads(d['rowData']) if isinstance(d.get('rowData'),str) else d; return {**x,**{k:v.get(k) for k in v}}
    r=[full(x) for x in r]
    return [ '/'.join([str(float(x.get(F['price']) or 0)),nm(x.get(TAX)),str(float(x.get(F['disc']) or 0)),'comp '+str(x.get(F['comp']) or '-'),'tok '+str(x.get(F['tok']) or '-')+'>'+str(x.get(F['done']) or '-'),'list '+str(x.get(F['list']) or '-')]) for x in r]
if __name__=='__main__':
    t0=time.time(); last=None; secs=float(sys.argv[2]) if len(sys.argv)>2 else 0
    while True:
        l=look(sys.argv[1])
        if l!=last: print(f'{time.time()-t0:.0f} s', *l, sep='\n   '); last=l
        if time.time()-t0>=secs: break
        time.sleep(3)

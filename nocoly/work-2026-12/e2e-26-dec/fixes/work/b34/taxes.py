"""Do the printed tax lines and the order's own figures agree with its lines?   taxes.py <order> [seconds to wait]"""
from log import *
SUBT=fid(LINES,'Subtotal'); TG=fid(LINES,'Tax groups',2); PL=fid(ORDERS,'Printed tax lines'); PA=fid(ORDERS,'Printed tax amounts'); TAXF=[k for k,c in F(ORDERS).items() if c['controlName']=='Tax'][0]; LT=[k for k,c in F(LINES).items() if c['controlName']=='Tax Amount']
def get(ws,rid):
    o=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'rowId':rid,'appId':APP,'getType':1}); o=o.get('data',o); rd=o.get('rowData') or o; return json.loads(rd) if isinstance(rd,str) else rd
if __name__=='__main__':
    o=find(sys.argv[1]); w=float(sys.argv[2]) if len(sys.argv)>2 else 0; t0=time.time(); last=None
    while True:
        x=get(ORDERS,o['rowid']); L=rows(LINES,[rel('6ab0c740e43d174ab37535b1',o['rowid'])],200); tax=sum(float(l.get(LT[0]) or 0) for l in L) if LT else None
        pr=[float(re.sub(r'[^\d.-]','',a) or 0) for a in str(x.get(PA) or '').split('\n') if a.strip()]; k=(x.get(PL),x.get(PA),x.get(TAXF),round(tax or 0,2))
        if k!=last: print((dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%H:%M:%S'),len(L),'lines | printed',repr(x.get(PL)),repr(x.get(PA)),'| order Tax',x.get(TAXF),'| lines Tax',round(tax or 0,2),'| groups empty on',sum(1 for l in L if not get_ok(l)),flush=True) if False else print((dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%H:%M:%S'),len(L),'lines | printed',repr(x.get(PL)),repr(x.get(PA)),'| order Tax',x.get(TAXF),'| lines Tax',round(tax or 0,2),flush=True); last=k
        if (pr and abs(sum(pr)-float(x.get(TAXF) or 0))<.005) or time.time()-t0>w: print('AGREE' if pr and abs(sum(pr)-float(x.get(TAXF) or 0))<.005 else 'NOT YET'); break
        time.sleep(4)

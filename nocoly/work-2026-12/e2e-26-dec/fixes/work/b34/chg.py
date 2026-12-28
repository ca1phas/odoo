"""Change fields of lines of an own test order over the API.  chg.py <order> <line no in order, 1-based>:<Quantity>[,…]    chg.py <order> add <n>    chg.py <order> product <line>:<a|b>"""
from mk import *
def lines(oid): L=rows(LINES,[rel('6ab0c740e43d174ab37535b1',oid)],200); L.sort(key=lambda x:(float(x.get(fid(LINES,'Sequence',6)) or 0),float(x.get(fid(LINES,'Line No.',33)) or 0))); return L
def upd(rid,cells): 
    r=s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':LINES,'rowId':rid,'newOldControl':cells,'appId':APP}); return r
def cell(name,t,v): return {'controlId':fid(LINES,name,t),'type':t,'value':v,'controlName':name}
if __name__=='__main__':
    o=find(sys.argv[1]); L=lines(o['rowid']); t=lambda:(dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%H:%M:%S')
    if sys.argv[2]=='product':
        for p in sys.argv[3].split(','): i,v=p.split(':'); r=upd(L[int(i)-1]['rowid'],[cell('Product',29,json.dumps([{'sid':D['aV' if v=='a' else 'bV']}]))]); print(t(),i,'product',v,str(r)[:60])
    elif sys.argv[2]=='del':
        ids_=[L[int(i)-1]['rowid'] for i in sys.argv[3].split(',')]; print(t(),str(s.api_call('Worksheet','DeleteWorksheetRows',{'worksheetId':LINES,'rowIds':ids_,'appId':APP,'viewId':LINES}))[:80])
    elif sys.argv[2]=='add':
        m=model(); n=int(sys.argv[3]); seq=sys.argv[4] if len(sys.argv)>4 else '10'
        for i in range(n):
            c=line(100+i,D['aV'],1,5,m,seq=seq)+[{'controlId':'6ab0c740e43d174ab37535b1','value':json.dumps([{'sid':o['rowid']}])}]
            r=R.create_record(s,LINES,c,app_id=APP,check_rules=False,fill_defaults=False); print(t(),'added',R._extract_new_row_id(r))
    else:
        for p in sys.argv[2].split(','): i,q=p.split(':'); r=upd(L[int(i)-1]['rowid'],[cell('Quantity',6,q)]); print(t(),i,'quantity',q,'was',L[int(i)-1].get(fid(LINES,'Quantity',6)),str(r)[:50])

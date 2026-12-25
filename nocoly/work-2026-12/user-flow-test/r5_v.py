from fixlib import *
w=Sheet('Leads'); 
def rows(ws):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'searchType':1,'status':1,'pageSize':200,'pageIndex':1,'keyWords':'','filterControls':[],'fastFilters':[],'sortControls':[],'isGetWorksheet':False}); d=r.get('data',r); d=d.get('data',d) if isinstance(d,dict) else d
    return [json.loads(x) if isinstance(x,str) else x for x in d]
def show(*names):
    ids=[w.c(n)['controlId'] for n in names]; R=rows(w.id); q=[[x['6aad111d7d58b0f449314221']]+[x.get(i) for i in ids] for x in R]; h=[z for z in q if any(z[1:])]; print(len(h),'of',len(R)); [print(z) for z in h[:24]]
if __name__=='__main__': show(*sys.argv[1:])

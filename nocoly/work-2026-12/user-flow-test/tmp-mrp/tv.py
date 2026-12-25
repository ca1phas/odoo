import sys,json; sys.path.insert(0,'.')
from fixlib import *
def rows(ws,fields):
    w=Sheet(ws); ids={f:w.c(f)['controlId'] for f in fields}; out={}; p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'pageSize':500,'pageIndex':p,'status':1,'searchType':1,'filterControls':[],'fastFilters':[],'sortControls':[],'notGetTotal':False})
        d=r.get('data',r); d=d.get('data',d) if isinstance(d,dict) else d
        if not d: break
        for x in d: out[x['rowid']]={f:x.get(i) for f,i in ids.items()}
        if len(d)<500: break
        p+=1
    return out
if __name__=='__main__':
    json.dump({'v':rows('Product Variants',['Display Name','On Hand','Cost','Total Value']),'s':rows('Stock',['On Hand','Value'])},open(sys.argv[1],'w'))
    d=json.load(open(sys.argv[1])); print(len(d['v']),len(d['s'])); print(list(d['v'].values())[:2])

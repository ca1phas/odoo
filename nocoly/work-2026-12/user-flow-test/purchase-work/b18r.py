from b18v import *
fid='6b2e1b83ee32e0febcf51535'; v=P.c('Vendor')['controlId']; st=P.c('Status')['controlId']; ref=P.c('Order Reference')['controlId']
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':P.id,'appId':APP,'viewId':'6b1fb87d6833155b66a62c06','pageSize':400,'pageIndex':1,'searchType':1,'filterControls':[],'fastFilters':[],'navGroupFilters':[],'sortControls':[],'notGetTotal':True}); d=r.get('data',r); d=d.get('data',d) if isinstance(d,dict) else d
req=[x for x in d if '0a9b5b45' not in str(x.get(st)) and 'c96f9a65' not in str(x.get(st))]
print(len(req),'requests',collections.Counter(str(x.get(fid)) for x in req))
for x in req[:4]: dd=det(P.id,x['rowid']); print(x[ref],json.loads(x[v])[0]['name'] if x.get(v) else '',repr(x.get(fid)),repr(dd.get(fid)))

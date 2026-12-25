from fixlib import *
i=ws_id('Storage Capacity Lines')
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':i,'viewId':i,'appId':APP,'pageSize':200,'pageIndex':1,'status':1,'searchType':1})
d=r.get('data',r); d=d.get('data',d) if isinstance(d,dict) else d
def nm(v):
    try: return ','.join(x['name'] for x in json.loads(v))
    except Exception: return v
print(len(d))
for x in d: print(x['rowid'][:8],x.get('6ac32487896787ba36304a47'),nm(x.get('6ac3276c5e337edf2bf1c00a')),'|',nm(x.get('6ac3276c5e337edf2bf1c006')),'|',nm(x.get('6ac3276c5e337edf2bf1c004')),'|',x.get('6ac32487896787ba36304a48'),'| KEY',repr(x.get('6b2df38fee32e0febcf4f5ae')))

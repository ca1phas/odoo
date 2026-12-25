import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); i={c['controlName']:c['controlId'] for c in sh.controls}; rid=json.load(open('../dates/row.json'))
def find(o,k):
    if isinstance(o,dict):
        if k in o: return o[k]
        for v in o.values():
            r=find(v,k)
            if r is not None: return r
    elif isinstance(o,list):
        for v in o:
            r=find(v,k)
            if r is not None: return r
    elif isinstance(o,str) and o[:1] in '{[' and k in o:
        try: return find(json.loads(o),k)
        except Exception: return None
g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':W,'rowId':rid,'getType':1,'appId':APP})
o=find(g,i['TEST out']) or ''; print(json.dumps(json.loads(o.split('code: ',1)[1].split('\ntext:')[0]),indent=1)) if 'code: ' in o else print('no result yet')
l=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'appId':APP,'viewId':W,'pageIndex':1,'pageSize':5,'searchType':1,'status':1,'sortControls':[],'filterControls':[],'keyWords':'TEST DATES'}); l=l.get('data',l); l=l.get('data',l) if isinstance(l,dict) else l
print('list:',[{n:x.get(i[n]) for n in ('TEST date old','TEST date new','TEST time old','TEST time new')} for x in l][:2])

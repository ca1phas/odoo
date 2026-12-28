"""own records by name: mrpr_find.py "<words>" "Field;Field" "<Worksheet>" …"""
import json,sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
def rows(ws,words,size=20):
    w=Sheet(ws); d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'pageIndex':1,'pageSize':size,'keyWords':words,'searchType':1,'filterControls':[],'fastFilters':[],'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'status':1}); d=d.get('data',d); return w,(d if isinstance(d,list) else d.get('data',[]))
def show(c,v):
    if c['type'] in(9,10,11): o={x['key']:x['value'] for x in c.get('options') or []}; return ','.join(o.get(k,k) for k in json.loads(v or '[]')) if str(v or '').startswith('[') else str(v)
    if c['type'] in(29,26) and str(v or '').startswith('['): return ','.join(str(x.get('name') or x.get('fullname') or x.get('sid')) for x in json.loads(v))
    return str(v)
if __name__=='__main__':
    for ws in sys.argv[3:]:
        w,l=rows(ws,sys.argv[1])
        for r in l:
            print(ws,'|',r['rowid'],r.get('ctime'),'|',' | '.join(f"{n}={show(c,r.get(c['controlId']))[:90]}" for n in sys.argv[2].split(';') for c in w.controls if c['controlName']==n and c['type']!=22))
        if not l: print(ws,'nothing')

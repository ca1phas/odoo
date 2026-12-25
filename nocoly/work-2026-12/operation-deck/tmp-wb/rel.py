#!/usr/local/bin/python3.13
# read-only: related rows of one record:  rel.py "Manufacturing Orders" WH/MO/00248 "Finished Products"
import json, sys
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/deck/tmp-wb')
import rows as R
from hap_cli.core.session import Session
ws,title,rel=sys.argv[1:4]; cs=R.meta(ws); t=next(c for c in cs if c.get('attribute')==1); c=next(c for c in cs if c['controlName']==rel and c['type'] in (29,34,51))
row=next(r for r in json.load(open(R.R+ws+'.json')) if r.get(t['controlId'])==title or r['rowid']==title)
s=Session.load('nocoly'); byid={v:k for k,v in R.menu.items()}
x=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':R.menu[ws],'rowId':row['rowid'],'controlId':c['controlId'],'pageIndex':1,'pageSize':100,'getWorksheet':False})
tw=byid[c['dataSource']]; tc=R.meta(tw); print(tw,len(x.get('data') or []),'rows; code',x.get('resultCode'))
for q in tc:
    if len(q['controlId'])!=24 or q['type'] in (22,52,10010): continue
    v=[R.val(q,r.get(q['controlId'])) for r in x.get('data') or []]
    if any(v): print('  ',q['controlName'],'|',' || '.join(str(a)[:50] for a in v))

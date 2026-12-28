import sys,json,collections; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
i=ws_id('Journal Items'); M,D,C='6b15fb0d6833155b66a41c9b','6b15fb0d6833155b66a41c9c','6b15fb0d6833155b66a41c9d'; now={}
for p in range(1,9):
    d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':i,'appId':APP,'viewId':i,'pageIndex':p,'pageSize':1000,'searchType':1,'status':1,'filterControls':[]}); d=d.get('data',d); r=d if isinstance(d,list) else d.get('data') or []; now.update({x['rowid']:(x.get(M) or '',float(x.get(D) or 0)+float(x.get(C) or 0)) for x in r})
    if len(r)<1000: break
json.dump(now,open(sys.argv[1],'w')); print(len(now),'items,',sum(bool(a) for a,_ in now.values()),'with a number, matched without one:',sum(b!=0 and not a for a,b in now.values()))
if len(sys.argv)>2:
    old=json.load(open(sys.argv[2])); print('changed:',[(x[:8],old[x][0] or '-',now[x][0] or '-') for x in old if x in now and old[x][0]!=now[x][0]][:12])

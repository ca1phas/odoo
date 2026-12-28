"""orders, lines, payments, lots and taxes as the till reads them, into one file outside the repository (only reads)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
t=open('/tmp/claude-0/s/540252497051/scratchpad/posx/till.new.jsx',encoding='utf-8').read(); W=dict(re.findall(r"(\w+): '([0-9a-f]{24})'",t[t.index('  const W = {'):t.index('  const F = {')])); out={}
for k in ('orders','lines','payments','packLots','taxes'):
    rows=[]; p=1
    while 1:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W[k],'pageSize':500,'pageIndex':p,'searchType':1,'status':1,'getType':7,'keyWords':'','filterControls':[],'sortControls':[]}); r=r if 'resultCode' in r else r['data']; rows+=r['data']; p+=1
        if len(r['data'])<500: break
    out[W[k]]=rows; say(k,len(rows))
json.dump(out,open('/tmp/claude-0/s/540252497051/scratchpad/posx/slips.json','w'))

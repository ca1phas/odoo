"""which sessions are open now, and when somebody sold in them last"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('Sessions'); f={c['controlName']:c for c in w.controls}; st=f['Status']; opt={o['key']:o['value'] for o in st['options']}
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'pageSize':300,'pageIndex':1,'searchType':1,'status':1,'getType':7,'keyWords':'','filterControls':[],'sortControls':[]}); r=r.get('data',r); r=r['data'] if isinstance(r,dict) else r
g=lambda x,n:x.get(f[n]['controlId'])
for x in r:
    k=opt.get((json.loads(g(x,'Status') or '[]') or [''])[0],'?')
    if 'Closed' not in k: say(g(x,'Session ID'),k,'| shop',(json.loads(g(x,'POS Configuration') or '[]') or [{}])[0].get('name'),'| made',x['ctime'],'changed',x['utime'],'orders',g(x,'Orders Count') if 'Orders Count' in f else '')
say(len(r),'sessions read; now',now().strftime('%m-%d %H:%M'))

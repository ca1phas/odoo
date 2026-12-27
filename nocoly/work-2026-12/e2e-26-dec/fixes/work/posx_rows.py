import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
js=open('/home/user/odoo/nocoly/screens/pos-terminals.terminal-cashier-screen.jsx',encoding='utf-8').read()
def ident(k):
    m=re.search(r'\b'+k+r":\s*'([0-9a-f]{24})'",js); return m.group(1) if m else None
F={k:ident(k) for k in 'tvSeq tvAttr tvName cbSeq cbName cbPrice prName prSeq prIdent prConfigs cStreet cStreet2 cName cParent cCity'.split()}
def ws(k):
    m=re.search(r"\bW\s*=\s*\{",js); seg=js[m.start():m.start()+6000]; r=re.search(r'\b'+k+r":\s*'([0-9a-f]{24})'",seg); return r and r.group(1)
W={k:ws(k) for k in 'values combos presets contacts variants attrValues'.split()}
say('ids',{k:v for k,v in F.items() if not v},{k:v for k,v in W.items()})
def rows(w,**k):
    r=s.api_call('Worksheet','GetFilterRows',dict({'worksheetId':w,'pageSize':500,'pageIndex':1,'searchType':1,'status':1,'getType':7,'keyWords':'','filterControls':[],'sortControls':[]},**k)); r=r.get('data',r); return r['data'] if isinstance(r,dict) else r
v=rows(W['values']); say('values',len(v),'keys',[k for k in v[0] if len(k)<24][:20])
for x in v[:9]: say(x.get('ctime'),x.get('autoid'),'seq',x.get(F['tvSeq']),str(x.get(F['tvName']) if F['tvName'] else '')[:40],'| attr',str(x.get(F['tvAttr']))[:0])
c=rows(W['combos']); say('combos',len(c))
for x in c[:6]: say(x.get('ctime'),x.get('autoid'),'seq',x.get(F['cbSeq']),x.get(F['cbName']))
p=rows(W['presets']); say('presets',len(p))
for x in p[:8]: say(x.get('ctime'),x.get('autoid'),x.get(F['prName']))

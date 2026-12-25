from fixlib import *
w=Sheet('Invoices','FIN-B7','finance')
OLD='6ad9e5518b55cec05722026c'
for fid,name in (('6b2e29854c38d63d3e83f346','Original Invoice Debited only on a debit note'),('6b2e29854c38d63d3e83f347','Debit Notes only when there are some')):
  r=json.loads(json.dumps(w.rule('6ad9e5a5021d1ae0606cdc15')).replace(OLD,fid)); r['ruleId']=''; r['name']=name
  w.save_rule(r,'shown only when filled')
j=Sheet('Journals','FIN-B7','finance')
for c in sorted(j.controls,key=lambda c:(c['row'],c['col'])):
  if c['row'] in(7,8,9,10): print(c['row'],c['col'],c['size'],c['controlName'],c['type'],c.get('sectionId'))
r=j.rule('6aa9dae67d58b0f44930e6d0'); print(json.dumps(r)[:1500])
src=j.c('6aa9dabcbd43f55762c6f431'); print(src['advancedSetting'])

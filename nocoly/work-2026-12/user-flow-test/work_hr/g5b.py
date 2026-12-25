import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import chart,page
P='6b2aa571880b6e1f7f905ed5'; C='6b2aa574edbe0c4353941bcf'
c=chart.get_chart(s,C,page_id=P); c=c.get('data',c)
print(json.dumps({k:v for k,v in c.items() if k not in('controls','data','map') and v not in (None,'',[],{})},ensure_ascii=False)[:3800])
p=page.get_page(s,P); p=p.get('data',p); print({k:(v if not isinstance(v,(list,dict)) else type(v).__name__) for k,v in p.items()})
for x in p['components']: print(json.dumps({k:v for k,v in x.items() if k not in('mobile',)},ensure_ascii=False)[:420])

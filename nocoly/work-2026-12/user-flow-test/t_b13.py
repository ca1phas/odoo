from fixlib import *
from fixlib import s
from hap_cli.core import page as P
p=P.get_page(s,'6aba250de320fa9d4cd87cbd'); json.dump(p,open('work_master/confdash.json','w'),ensure_ascii=False)
print({k:(v if not isinstance(v,(list,dict)) else len(v)) for k,v in p.items()})
for c in p.get('components',[]):
    d={k:v for k,v in c.items() if v not in ('',None,[],{},False)}
    print(json.dumps(d,ensure_ascii=False)[:700]);

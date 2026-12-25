import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Applicants','HR-B4','hr'); a=w.rule('A talent has pools, not a stage')
g=copy.deepcopy(a['filters'][0]); t=g['groupFilters'][0]
def k(cid,typ,ft): x=copy.deepcopy(t); x.update(controlId=cid,dataType=typ,filterType=ft); return x
i=lambda n:w.c(n)['controlId']
g['groupFilters']=[k('ctime',16,8),k(i('Application Status'),11,8),k(i('Stage'),29,7),k(i('Last Stage Update'),16,7),k(i('Talent Pools'),29,7)]
print(len(a['filters']))
a['filters'].append(g); w.save_rule(a,'also holds for a talent whose pools were emptied: the pools stay on the form')
item=copy.deepcopy(a['ruleItems'][0]); item.update(type=6,message='Talent must belong to at least one Talent Pool.'); item['controls']=[c for c in item['controls'] if c['controlId']==i('Talent Pools')]
print(w.save_rule({'name':'A talent has at least one pool','type':1,'checkType':0,'hintType':0,'filters':[copy.deepcopy(g)],'ruleItems':[item]},'a talent without a pool is refused'))
print(json.dumps(w.rule('A talent has at least one pool'),ensure_ascii=False)[:700])

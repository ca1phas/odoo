import sys
from fixlib import *
ids=sys.argv[2].split(',')
w=Sheet(sys.argv[1],'x','sales2')
n={c['controlId']:c['controlName'] for c in w.controls}
r=s.api_call('Worksheet','GetControlRules',{'worksheetId':w.id,'type':1}); r=r if isinstance(r,list) else r.get('data',r)
for x in r:
    if any(i in json.dumps(x) for i in ids):
        t=json.dumps({'f':x['filters'],'i':x['ruleItems']},ensure_ascii=False)
        for k,v in n.items(): t=t.replace(k,v)
        t=re.sub(r'"(controlId|dataType|spliceType|dynamicSource|filterType|isGroup|value|values|controls|groupFilters|type|message|isAll|childControlIds|permission|isDynamicsource|conditionId|minValue|maxValue|emptyRule|dateRange|dateRangeType)": ("",?|\[\],?|null,?|0,|false,)',"",t)
        print(x['ruleId'],x['type'],'OFF' if x['disabled'] else 'on',x['name'],'\n   ',t[:700])

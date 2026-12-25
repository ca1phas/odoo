from fixlib import *
f=Flow('6b201cdfa7d279fdd1be704f','PRJ-B17','service'); f.show()
st=[i for i,r in f.nodes.items() if r['type']==0][0]; d=f.d(st); print({k:d.get(k) for k in('triggerId','assignFieldIds')},json.dumps([[{k:c.get(k) for k in('filedValue','filedId','conditionId')} for c in g] for g in d['operateCondition']]))
C={c['controlName']:c for c in Sheet('Projects').controls}; T=C['Is Template']; print(T['controlId'],T['type'],[ (n,c['controlId']) for n,c in C.items() if c['type']==36])
if len(sys.argv)>1:
    try:
        def ch(d):
            for g in d['operateCondition']:
                if not any(c['filedId']==T['controlId'] for c in g):
                    g.append({'nodeId':st,'nodeName':d['name'],'nodeType':0,'appType':1,'actionId':'','filedId':T['controlId'],'filedValue':'Is Template','filedTypeId':36,'enumDefault':0,'conditionId':'30','conditionValues':[]})
            if d.get('assignFieldIds') and T['controlId'] not in d['assignFieldIds']: d['assignFieldIds'].append(T['controlId'])
        f.set(st,ch); f.publish([d['name']],'a template gets no analytic account; it gets one when it stops being a template')
    except BaseException: f.drop(); raise
else: unlock('6b201cdfa7d279fdd1be704f')

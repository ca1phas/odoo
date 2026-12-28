from projectr_b5_sub2 import *
W='6b2b3c36f628c04aa331301f'
f=Flow(W,'E2E-PRJ-B5',lane='projectr'); st=next(i for i,n in f.nodes.items() if n['type']==START); oc=f.d(st)['operateCondition']
say('start condition',' OR '.join('('+' & '.join(f"{c['filedValue']} {c['conditionId']}" for c in g)+')' for g in oc))
if not any(c['filedId']=='6b2b404e3c113f1770606fef' for g in oc for c in g):
    f.set(st,lambda d: d['operateCondition'].append([cond('Projects','6b2b404e3c113f1770606fef',31,node=f.nodes[st])])); f.publish(['A project gets another order line'],'it also starts for a project that is linked to an order by its Sales Order alone')
else: f.drop()
M=json.load(open('fixes/work/projectr_made.json')); test(M['only'])

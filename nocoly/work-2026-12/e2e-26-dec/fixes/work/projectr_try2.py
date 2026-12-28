from projectr_try import *
import sys
f=Flow(SUBP,'E2E-PRJ-B5',lane='projectr'); x=f.d('Its orders')['filters'][0]['conditions']
say([[ (c['filedValue'],c['conditionId'],c.get('sourceType'),c.get('enumDefault')) for c in g] for g in x])
keep={'P':[x[0]],'PS':[x[1]],'PPS':[x[0],x[1]],'T':[x[2]]}[sys.argv[1]] if len(x)==3 else None
if keep is None:
    b=json.load(open(f'{FIX}/backup/6b2b7e6cfde3866cd8093728.26233036.json'))['details']; x=next(d for d in b.values() if d.get('name')=='Its orders')['filters'][0]['conditions']; keep={'P':[x[0]],'PS':[x[1]],'PPS':[x[0],x[1]],'T':[x[2]]}[sys.argv[1]]
f.set('Its orders',dict(filters=groups(*keep))); f.publish(['Its orders'],'trying which orders are found'); go()

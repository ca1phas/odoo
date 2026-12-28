from projectr_lib import *
import collections
N1,N2='6b2fdfe43c113f177064c487','6b2fdfe7bb0a1fd6d9c77263'
def check(show=4):
    one=lambda v:(rel(v) or [(None,None)])[0][0]; num=lambda v: float(v) if v not in (None,'') else None
    O=rows('Orders'); L=rows('Order Lines'); free=collections.defaultdict(float)
    for l in L:
        if not one(l.get('6b2b40e03c113f177060736a')): free[one(l.get('6ab0c740e43d174ab37535b1'))]+=num(l.get('6b2ad206bb0a1fd6d9c22e72')) or 0
    c=collections.Counter()
    for o in O:
        a,b=num(o.get(N1)),num(o.get(N2)); x=round(free.get(o['rowid'],0),2); r=num(o.get('6b2ad6ad4c38d63d3e7f5550')) or 0; y=round(x*(r if r>0 else 1),2)
        k1='empty' if a is None else 'right' if abs(a-x)<0.011 else 'wrong'; k2='empty' if b is None else 'right' if abs(b-y)<0.02 else 'wrong'; c['total '+k1]+=1; c['ringgit '+k2]+=1
        if show and 'wrong' in (k1,k2): show-=1; say('   ',o['rowid'],a,x,b,y,r)
    say(dict(c)); return c
if __name__=='__main__':
    if 'save' in sys.argv:
        w=Sheet('Orders','E2E-PRJ-B5','projectr'); flt=w.c(N1)['advancedSetting']['filters']; assert '736a' in flt
        w.change({N1:{'advancedSetting':{'filters':'[]'}}},'the total once without its filter, so that it is worked out on the orders there are'); time.sleep(12)
        w.change({N1:{'advancedSetting':{'filters':flt}}},'the total with its filter again'); time.sleep(20)
        R,F='$6b2ad6ad4c38d63d3e7f5550$','$6b2fdfe43c113f177064c487$'
        w.change({N2:{'dataSource':f'{F}*({R}+1-cMIN(1,{R}*1000000))'}},'the same sum written the other way round, so that it is worked out on the orders there are'); time.sleep(20)
    check()

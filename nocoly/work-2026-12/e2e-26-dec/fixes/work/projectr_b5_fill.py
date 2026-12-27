from projectr_lib import *
F='6b2fdb4bee32e0febcf58e9e'
w=Sheet('Order Lines'); c=w.c(F); say(c['type'],c['fieldPermission'],c['dataSource'][:60],c.get('alias'),c['advancedSetting'])
L=rows('Order Lines'); n=e=b=0
num=lambda v: float(v) if v not in (None,'') else None
for l in L:
    v,a,r=num(l.get(F)),num(l.get('6b2ad206bb0a1fd6d9c22e72')),num(l.get('6b2ad6eaee32e0febcf0875e')) or 0
    if v is None: e+=1; continue
    x=round((a or 0)*(r if r>0 else 1),2)
    if abs(v-x)>0.011: b+=1; (b<4 and say('differs',l['rowid'],v,x,a,r))
    else: n+=1
say(len(L),'lines:',n,'right',e,'empty',b,'different')

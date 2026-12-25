from m2_b7w3 import *
TY=B['Quantity Produced']
f=Flow('6b2a01e4becccd95cf15e1dd',*L,quiet=0)
try:
    st=f.id('Trigger by worksheet')
    def bl(n,typ,act):
        o=lambda:cond(n,typ,MO,'Manufacturing Order',29,'33',[ref(st,0,'rowid','Record ID')],act,1)
        return [{'spliceType':1,'conditions':[[o(),cond(n,typ,TY,'Quantity Produced',6,'8',(),act)]]},{'spliceType':2,'conditions':[[o(),cond(n,typ,TY,'Quantity Produced',6,'12',[{'value':'0'}],act)]]}]
    for nm,ty,act in (('One of its by-products',SEARCH,'406'),("The bill's by-products",MANY,'400')):
        i=f.id(nm); f.set(nm,lambda d:d.update(filters=bl(i,ty,act)))
    f.remove('Whose by-products count?',replaced=True)
    f.publish(['One of its by-products',"The bill's by-products",'Whose by-products count?'],"by-products are taken from the order's own list; one set to 0 does not come out")
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
g=Flow('6b2b3e2cbecccd95cf0647df',*L,quiet=0)
try:
    k=g.id('Which bill it was made by'); y=g.id('The by-products of that bill')
    g.set(y,lambda d:d.update(filters=[{'spliceType':1,'conditions':[[cond(y,MANY,BILL,'Bill of Materials',29,'33',[ref(k,14,'bill','bill','102')],'400',1)]]}]))
    z=g.add(y,MANY,'The by-products listed on the order',action='400',ws=BP)
    g.set(z,{'appId':BP,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[[cond(z,MANY,MO,'Manufacturing Order',29,'33',[ref(k,14,'order','order','102')],'400',1)]]}]})
    def cq(d):
        d['inputDatas']=[i for i in d['inputDatas'] if i['name']!='btyped']+[{'name':n+'_2','value':v} for n,v in (('bids',f'${z}-rowid$'),('bproducts',f'${z}-6b2b3d6f3c113f1770605fb8$'),('bqtys',f'${z}-6b29ff16bb0a1fd6d9c15f23$'),('bshares',f'${z}-6b2b3d6dee32e0febcf13bc9$'),('btyped_2'[:-2],f'${z}-{TY}$'))]
    g.set('What it cost',cq); print([i for i in g.d('What it cost')['inputDatas'] if i['name'][0]=='b'])
    g.publish(['What it cost','The by-products listed on the order','The by-products of that bill'],"the cost is shared by the order's own list of by-products, for older orders by the ones of the bill")
except BaseException as e: print('ERR',repr(e)); g.drop(); raise

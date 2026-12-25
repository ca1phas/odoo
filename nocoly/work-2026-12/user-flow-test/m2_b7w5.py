from m2_b7w3 import *
from fixlib import _wf,_fn
TY=B['Quantity Produced']
def three(n,typ,act,code):
    bill=cond(n,typ,BILL,'Bill of Materials',29,'33',[ref(code,14,'bill','bill','102')],act,1); o=lambda:cond(n,typ,MO,'Manufacturing Order',29,'33',[ref(code,14,'order','order','102')],act,1)
    return [{'spliceType':1,'conditions':[[bill]]},{'spliceType':2,'conditions':[[o(),cond(n,typ,TY,'Quantity Produced',6,'8',(),act)]]},{'spliceType':2,'conditions':[[o(),cond(n,typ,TY,'Quantity Produced',6,'12',[{'value':'0'}],act)]]}]
f=Flow('6b2a01e4becccd95cf15e1dd',*L,quiet=0)
try:
    c=f.id('Whose by-products count?')
    for nm,ty,act in (('One of its by-products',SEARCH,'406'),("The bill's by-products",MANY,'400')):
        i=f.id(nm); f.set(nm,lambda d:d.update(filters=three(i,ty,act,c)))
    f.publish(['One of its by-products',"The bill's by-products"],'a by-product set to 0 does not come out: asked of the number itself')
except BaseException as e: print('ERR',repr(e)); f.drop(); raise

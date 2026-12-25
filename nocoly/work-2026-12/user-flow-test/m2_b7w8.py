from m2_b7w3 import *
TY=B['Quantity Produced']
f=Flow('6b2a01e4becccd95cf15e1dd',*L,quiet=0)
try:
    st=f.id('Trigger by worksheet')
    o=lambda n,typ,act:cond(n,typ,MO,'Manufacturing Order',29,'33',[ref(st,0,'rowid','Record ID')],act,1)
    i=f.id('One of its by-products'); j=f.id("The bill's by-products")
    f.set(i,lambda d:d.update(filters=[{'spliceType':2,'conditions':[[o(i,SEARCH,'406'),cond(i,SEARCH,TY,'Quantity Produced',6,'8',(),'406')]]},{'spliceType':2,'conditions':[[o(i,SEARCH,'406'),cond(i,SEARCH,TY,'Quantity Produced',6,'12',[{'value':'0'}],'406')]]}]))
    f.set(j,lambda d:d.update(filters=[{'spliceType':1,'conditions':[[o(j,MANY,'400')]]}]))
    f.publish(['One of its by-products',"The bill's by-products"],"by-products are taken from the order's own list; nothing is moved when all of them are 0")
except BaseException as e: print('ERR',repr(e)); f.drop(); raise

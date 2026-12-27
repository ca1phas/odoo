from projectr_try import *
f=Flow(SUBP,'E2E-PRJ-B5',lane='projectr')
for n in ('Its tasks that name an order line','Its orders'): f.set(n,dict(numberFieldValue=number(100)))
f.publish(['Its tasks that name an order line','Its orders'],'lists of a hundred at most')
go()

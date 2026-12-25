from fixlib import *
J=Sheet('Journals','POS-B2','pos')
f=lambda n:{'Active POS Methods (Service)':{'dot':n}}
J.change(f(1),'computes the count on existing journals'); J.change(f(0),'back'); time.sleep(8)

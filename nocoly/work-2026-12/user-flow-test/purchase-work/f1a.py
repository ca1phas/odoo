import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Purchase Orders','PURCHASE-B8','purchase')
print([k for k in vars(w)])

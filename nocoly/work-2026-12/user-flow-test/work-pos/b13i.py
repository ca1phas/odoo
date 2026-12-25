import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS Payments','POS-B13','pos'); v=w.view('Unpaid Orders')
v['filters'][0]['groupFilters'][0]['controlId']='6b2abf4a60452c88e555b42a'
w.save_view(v,['filters'],'filter on the stored Order State, the shown Order Status cannot be filtered')

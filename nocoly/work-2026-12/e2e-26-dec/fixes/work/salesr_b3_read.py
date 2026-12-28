import sys, re; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
for i in sys.argv[1:]: print(i, rec('Orders', i, ['Number', 'Customer', 'Delivery Address', 'Invoice Address', 'Delivery Address by Hand (Service)', 'Invoice Address by Hand (Service)']))

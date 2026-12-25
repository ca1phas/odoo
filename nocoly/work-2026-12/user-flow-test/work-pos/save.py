import sys; sys.path.insert(0,'.')
from fixlib import *
f,find,why=sys.argv[1:4]; new=open(f).read(); w=Sheet('POS System',find,'pos')
live=w.c('Terminal Cashier Screen')['advancedSetting']['custom_js']
if live!=open(sys.argv[4]).read(): raise SystemExit('the live till is not the one I started from: stop')
w.change({'Terminal Cashier Screen':{'advancedSetting':{'custom_js':new}}},why)
w.load(); print('read back same:',w.c('Terminal Cashier Screen')['advancedSetting']['custom_js']==new, 'version',w.version)

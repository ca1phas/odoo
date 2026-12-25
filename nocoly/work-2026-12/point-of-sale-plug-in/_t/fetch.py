# reads the live till script and the POS System field version; writes only into plugin_work/_t
import sys, os
sys.path.insert(0, '/tmp/claude-0/s/904649822862/scratchpad/uat'); os.chdir('/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
w=Sheet('POS System','POS-B2','pos')
c=w.c('Terminal Cashier Screen'); v=c['advancedSetting']['custom_js']
out='/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t/till_%s.js'%w.version
open(out,'w').write(v); print('version',w.version,len(v),out)

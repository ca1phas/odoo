from fixlib import *
f=Flow('6b2b35e7e4b29d3f7d1587d0','WMSB-B7','wms2')
try:
    n='Who can use the goods?'; c=f.code(n); assert c.count('setTimeout(r,4000)')==1
    c=c.replace('setTimeout(r,4000)','setTimeout(r,7000)').replace("a step that waits longer than about 5 seconds is cut off","a step is cut off after 10 seconds")
    open('/tmp/claude-0/s/904649822862/scratchpad/who.js','w').write(c)
    f.set(n,lambda d:d.__setitem__('code',c))
    f.publish([n],'the wait for the own reservation of a new transfer is 7 seconds and works at every second of a minute')
except BaseException as e: print('ERR',repr(e)[:700]); f.drop()

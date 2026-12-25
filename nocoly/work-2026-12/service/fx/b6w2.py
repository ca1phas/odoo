import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
for wid,step in (('6b2ab7a4becccd95cfa3d873','What it costs'),('6b2ab5c0becccd95cf9e874a','Does it end soon?')):
    f=Flow(wid,'SVC-B6','service')
    try:
        def ch(d):
            assert d['code'].count("text(input.inuse) === '0'")==1
            d['code']=d['code'].replace("text(input.inuse) === '0'","/^(0(\\.0+)?|false)$/i.test(text(input.inuse))")
        f.set(step,ch); f.publish([step],'a tick is read in every form it comes in')
    except BaseException as e: print('ERR',e); f.drop(); raise

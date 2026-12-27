"""E2E-POS-B8: a session is shown on every terminal of its shop, not on one only.  posx_b8.py [publish]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
import json, copy
W='6b282ac3fde3866cd8a4f5cf'; TERM='6ae057d18b55cec05722b722'; ONE='The terminal of its POS configuration'; ALL='All terminals of its POS configuration'
f=Flow(W,'E2E-POS-B8','posx')
try:
    one=f.id(ONE); n=f.add('It has one',MANY,ALL,action='400',ws=TERM)
    fl=json.loads(json.dumps(f.d(ONE)['filters']))
    for g in fl:
        for row in g['conditions']:
            for c in row: assert c['nodeId']==one; c.update(nodeId=n,nodeName=ALL,nodeType=13,actionId='400')
    f.set(n,{'appId':TERM,'appType':1,'actionId':'400','execute':True,'numberFieldValue':{'fieldValue':'100'},'filters':fl,'sorts':f.d(ONE)['sorts']})
    for x in ('Terminal Closed, no session','Terminal in Shift Reconciliation','Terminal Active / Open with this session'): f.set(x,{'selectNodeId':n})
    f.show()
    if sys.argv[1:]==['publish']: f.publish([ALL,'Terminal Closed, no session','Terminal in Shift Reconciliation','Terminal Active / Open with this session'],'A session that opens, is counted or is closed is shown on every terminal of its shop, not only on the one made first')
    else: say(f.check()); f.drop()
except BaseException: f.drop(); raise

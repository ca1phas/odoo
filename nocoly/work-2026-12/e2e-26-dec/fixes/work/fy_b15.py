"""E2E-WMS-B15: Inventory - Relocate one stock line: only goods at the old place count as staying.   fy_b15.py try|publish"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
from fy_lib import ctr
W='6b2bc182fde3866cd882992e'; STEP='6b2bc185fde3866cd882ad1e'; LOCF='6ac3276091143e1169ecc225'; LO=ws_id('Locations')
t=[c for c in ctr(LO) if c.get('attribute')==1][0]; say('title of Locations:',t['controlName'],t['type'])
f=Flow(W,'E2E-WMS-B15','financey',quiet=60)
try:
    st=f.rows[0]['id']; d=f.d(STEP); say('slots',[k for k in('conditions','filters') if d.get(k)],len(d['conditions'][0]),'conditions')
    def ch(x):
        g=x['conditions']; assert len(g)==1 and len(g[0])==4 and not any(c['filedId']==LOCF for c in g[0])
        like=[c for c in g[0] if c['filedId']=='rowid'][0]; c=copy.deepcopy(like); v=copy.deepcopy(like['conditionValues'][0]); v.update(controlId=LOCF,controlName='Location',sourceType=t['type'])
        c.update(filedId=LOCF,filedValue='Location',filedTypeId=29,enumDefault=1,sourceType=t['type'],conditionId='33',conditionValues=[v],ignoreEmpty=1); g[0].append(c)
    f.set(STEP,ch); got=f.d(STEP)['conditions'][0]
    for c in got: say('   ',c['filedValue'],c['conditionId'],[(v.get('nodeName'),v.get('controlName') or v.get('value')) for v in c['conditionValues']],'ignoreEmpty',c.get('ignoreEmpty'),'sourceType',c.get('sourceType'))
    say('differs:',sorted(f.diff(quiet=True))); ok,tx=f.check(); say('valid',ok,'' if ok else tx[:400])
    if ok and sys.argv[1]=='publish': f.publish(['Something of the package that stays here'],'Only goods at the place the line leaves count as staying behind; the line the same press has just made at the new place no longer does')
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as q: say('drop',repr(q)[:200])
    raise SystemExit(1)

"""E2E-FIN-B6 (Travis, 26 Dec 2026: "rate of the same day"): the exchange rate of the date itself, or the last one before it.   rate_day.py <workflow id> …"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
RATES=ws_id('Currency Rates')
def conds(o):
    if isinstance(o,dict):
        if o.get('filedId') and o.get('conditionId'): yield o
        for v in o.values(): yield from conds(v)
    elif isinstance(o,list):
        for v in o: yield from conds(v)
for w in sys.argv[1:]:
    try:
        f=Flow(w,'E2E-FIN-B6',lane='me'); done=[]
        for i,d in list(f.det.items()):
            if d.get('appId')!=RATES or not d.get('filters'): continue
            hit=[c for c in conds(d['filters']) if c.get('filedTypeId')==15 and c['conditionId']=='17']
            if not hit: continue
            def ch(x):
                for c in conds(x['filters']):
                    if c.get('filedTypeId')==15 and c['conditionId']=='17': c['conditionId']='42'
            f.set(i,ch); got=[c['conditionId'] for c in conds(f.det[i]['filters']) if c.get('filedTypeId')==15]; done.append(f.nodes[i]['name']); assert '17' not in got and '42' in got, got
        if done: f.publish(done,'The exchange rate of the date itself is taken, or the last one before it (Travis, 26 Dec 2026)')
        else: say('nothing to change'); f.drop()
    except BaseException as e:
        say('STOPPED',w,(str(e) or repr(e))[:400])
        try: f.drop()
        except Exception: pass

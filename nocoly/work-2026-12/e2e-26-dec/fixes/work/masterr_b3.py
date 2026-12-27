"""E2E-MASTER-B3: only options that belong to a combo choice count as 'part of a combo'"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
SLOT = {'appType': 1, 'filedId': '6adaf8aacf693fce891ad920', 'filedValue': 'Combo Choice Slot', 'sourceType': 53, 'filedTypeId': 29, 'enumDefault': 1, 'conditionId': '31', 'value': None, 'conditionValues': []}
TODO = [('6aa8eb452fe3e8d6b31a6da2', 'Combo choices that offer it'), ('6aa90fc08475f61d4ccd0f8b', 'Combo choices that offer it'), ('6b2a021ff628c04aa33bb84c', 'A combo that offers one of them')]
for wid, step in TODO:
    if sys.argv[1:] and wid not in sys.argv[1:]: continue
    f = Flow(wid, 'E2E-MASTER-B3', lane='masterr')
    d = f.d(step); g = d['filters']; assert len(g) == 1 and len(g[0]['conditions']) == 1, json.dumps(g)[:300]
    if any(c['filedId'] == SLOT['filedId'] for c in g[0]['conditions'][0]): say('done before'); f.drop(); continue
    base = g[0]['conditions'][0][0]
    def ch(x):
        x['filters'][0]['conditions'][0].append({**{k: base[k] for k in ('nodeId', 'nodeName', 'nodeType', 'actionId')}, **SLOT})
    f.set(step, ch)
    got = f.d(step)['filters'][0]['conditions'][0]
    say('  stored:', [(c['filedValue'], c['conditionId'], [v.get('controlName') for v in c['conditionValues']]) for c in got])
    if len(got) != 2 or got[1]['conditionId'] != '31': f.drop(); raise SystemExit('not stored')
    f.publish([step], 'A combo option left over from a combo choice that was never saved no longer counts: the product can be archived')

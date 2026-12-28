"""E2E-SVC-B6: the two charts by vehicle on Fleet Costs show the 14 highest, so that each bar has its name (their boxes hold 14)"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *; from hap_cli.core import chart
T = {'6b2ab9851e8c1bff625acd3d': 'What each vehicle has cost over the last twelve months. With more than 14 vehicles: the 14 that cost the most.',
     '6b2ab9881e8c1bff625acd40': 'How far each vehicle went over the last twelve months, in km. With more than 14 vehicles: the 14 that went the farthest.'}
def get(i): r = chart.get_chart(s, i); return r.get('data', r)
def cut(d): return {k: v for k, v in d.items() if k not in ('controls', 'account', 'updateDate', 'lastModified')}
for i, text in T.items():
    old = get(i)
    if '--go' in sys.argv:
        chart.update_chart(s, report_id=i, app_id=old['appId'], worksheet_id=old['appId'], owner_app_id=APP, name=old['name'], report_type=old['reportType'], extra={'displaySetup': {**old['displaySetup'], 'showXAxisCount': 14}, 'desc': text})
    new = get(i); a, b = cut(old), cut(new)
    def keys(x, y, p=''):
        if isinstance(x, dict) and isinstance(y, dict): return [z for k in sorted(set(x) | set(y)) for z in keys(x.get(k), y.get(k), p + '.' + k)]
        return [] if x == y else [f'{p}: {str(x)[:70]} -> {str(y)[:70]}']
    print(new['name'], keys(a, b) or 'no difference')
    if '--go' in sys.argv: change_log(kind='chart', id=i, name='Fleet Costs > ' + new['name'], finding='E2E-SVC-B6', lane='masterr', what='shows the 14 highest', backup=f'chart.{i}.json')

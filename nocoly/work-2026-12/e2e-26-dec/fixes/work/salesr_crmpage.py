"""E2E-CRM-B2, B3, B4: the page CRM Pipeline: a filter Sales Team for tiles and board, Customers opens the customers, tiles wide enough for their titles.   python3 fixes/work/salesr_crmpage.py [--go]"""
import sys; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *; from hap_cli.core import page as pg
P = '6ab3ab4e2606f8c886a7e811'; SEC, TAB = '3b1f2f4c-6a77-4e35-a833-7bf792b00c00', '3b1f2f4c-6a77-4e35-a833-7bf792b00c01'; LEADS, TEAM, CUST = '6aad111de43d174ab374fb5f', '6aad117cbd43f55762c75870', '6b2e176cee32e0febcf5106b'
p = load(P); new = copy.deepcopy(p['components']); by = {c.get('name') or (c.get('web') or {}).get('title') or c['id']: c for c in new}
def put(c, x, y, w, h): c['web']['layout'].update(x=x, y=y, w=w, h=h)
box = [c for c in new if c.get('tabId') == TAB]; tiles = [c for c in box if c['type'] == 1]; board = next(c for c in box if c['type'] == 5); quick = next(c for c in box if c['type'] == 4 and c.get('title') == 'Quick Actions'); add = next(c for c in box if c['type'] == 4 and c is not quick)
assert not [c for c in box if c['type'] == 6], 'there is a filter already'; assert [c['name'] for c in tiles] and all((c.get('valueExtend') or c['value']) for c in tiles)
put(add, 38, 0, 10, 3); put(quick, 0, 3, 11, 8); put(board, 0, 11, 48, board['web']['layout']['h'])
for n, x, w in (('Open Opportunities', 11, 8), ('New', 19, 7), ('New Opportunities', 26, 8), ('Proposition', 34, 7), ('Won', 41, 7)): put(next(c for c in tiles if c['name'] == n), x, 3, w, 8)
card = next(c for c in new if c['type'] == 9); card['web']['layout']['h'] += 3
b = next(b for b in quick['button']['buttonList'] if b['name'] == 'Customers'); say('Customers opened', b['viewId'], '-> now', CUST); b['viewId'] = CUST
objs = [{'objectId': c['config']['objectId'], 'type': c['type'], 'worksheetId': LEADS, 'controlId': TEAM} for c in tiles + [board]]
f = {'type': 6, 'value': '', 'sectionId': SEC, 'tabId': TAB, 'name': '', 'title': '', 'titleVisible': False, 'web': {'titleVisible': False, 'title': '', 'visible': True, 'layout': {'x': 0, 'y': 0, 'w': 38, 'h': 3, 'minW': 2, 'minH': 3}}, 'mobile': {'titleVisible': False, 'title': '', 'visible': True, 'layout': None},
     'filtersGroup': {'filtersGroupId': '', 'name': '', 'enableBtn': False, 'filters': [{'filterId': '', 'name': 'Sales Team', 'global': True, 'dataType': 29, 'filterType': 24, 'dateRange': 0, 'dateRangeType': 0, 'objectControls': objs, 'advancedSetting': {'allowitem': '2', 'direction': '2'}}]}}
new.insert(1, f); say('filter over', [c.get('name') or 'board' for c in tiles + [board]])
if '--go' in sys.argv:
    json.dump(p, open(f'{FIX}/backup/page.{P}.{now():%d%H%M%S}.json', 'w'), ensure_ascii=False); rp = {}
    r = pg.save_page(s, P, version=int(p['version']), components=new, adjust_screen=bool(p.get('adjustScreen')), url_params=p.get('urlParams') or [], config=p.get('config'), owner_app_id=APP, report=rp); say('saved', str(r)[:120], rp.get('filters_groups'), 'removed', rp.get('removed_filters_groups'))
    q = load(P); say('version', p['version'], '->', q['version']); [say('  ', c['type'], c.get('name') or (c.get('web') or {}).get('title') or '', {k: c['web']['layout'][k] for k in 'xywh'}) for c in q['components'] if c.get('tabId') == TAB or c['type'] == 9]
    change_log(kind='page', id=P, name='CRM Pipeline', finding='E2E-CRM-B2, B3, B4', lane='salesr', what='a filter Sales Team for the tiles and the board; Customers opens the view Customers; wider tiles', steps=[p['version'], q['version']])

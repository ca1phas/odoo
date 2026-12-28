"""read-only: the parts of a page in short.   python3 fixes/work/salesr_page.py <page id>"""
import sys, json; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
from hap_cli.core import page as pg, chart as ch
def load(pid): r = pg.get_page(s, pid) if hasattr(pg, 'get_page') else s.api_call('Custom', 'GetPage', {'appId': pid}); return r.get('data', r) if isinstance(r, dict) else r
if __name__ == '__main__':
    p = load(sys.argv[1]); print({k: str(v)[:160] for k, v in p.items() if k != 'components'}); KIND = {1: 'chart', 2: 'text', 3: 'embed', 4: 'button', 5: 'view', 6: 'filter', 7: 'carousel', 8: 'tabs', 9: 'card'}
    for c in p.get('components') or []:
        l = (c.get('web') or {}).get('layout') or {}; print(c.get('id'), KIND.get(c.get('type'), c.get('type')), c.get('name') or (c.get('web') or {}).get('title') or '', '|', str(c.get('value'))[:60], '|', {k: l.get(k) for k in 'xywh'}, 'in', c.get('sectionId') or c.get('tabId') or '')

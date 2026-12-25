import json, sys, time, copy
sys.path.insert(0, '.'); from nav import *; from settings_new import *
from hap_cli.core import page as P
PG = '6aba250de320fa9d4cd87cbd'; now = P.get_page(s, PG); now = now if 'components' in now else now['data']; raw = json.load(open(D + 'settings_raw.json'))['data']
assert now['version'] == raw['version'], f"the page was changed meanwhile: version {now['version']}"
json.dump(now, open(f"{D}settings_backup_v{now['version']}.json", 'w'), ensure_ascii=False)
items = {n: (v[0][2]['workSheetId'], v[0][2]['icon'], v[0][2]['type']) for n, v in where(live()).items()}
comps = build(copy.deepcopy(raw), items, style=1)
P.save_page(s, PG, version=now['version'], components=comps, adjust_screen=now.get('adjustScreen', False), url_params=now.get('urlParams') or [], config=now['config'], owner_app_id=A)
got = P.get_page(s, PG); got = got if 'components' in got else got['data']; print('version', now['version'], '->', got['version'], '| cards', len(got['components']), '| kinds', {c['type'] for c in got['components']})
ids = {v[0]: n for n, v in items.items()}; B = [(c['button']['title'], b['name'], b['value'], b.get('action')) for c in got['components'] for b in c['button']['buttonList']]
print(len(B), 'buttons | names that do not fit their list:', [(n, ids.get(v)) for _, n, v, _ in B if LABEL.get(ids.get(v), ids.get(v)) != n], '| actions', {a for *_, a in B})
want = [(t, LABEL.get(n, n)) for col in COLS for t, _, l in col for n in l]; print('as planned:', sorted((t, n) for t, n, *_ in B) == sorted(want)); print('config the same:', got['config'] == now['config'], {k: (now['config'].get(k), got['config'].get(k)) for k in set(now['config']) | set(got['config']) if now['config'].get(k) != got['config'].get(k)})

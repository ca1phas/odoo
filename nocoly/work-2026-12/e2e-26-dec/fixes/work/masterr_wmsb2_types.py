"""E2E-WMS-B2: Kuala Lumpur, Kuching and Kuantan get their own operation type Repairs, with the values of the step 'Its Repairs operation type' (nothing else of them is touched)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from masterr_rows import *; import subprocess
from fixlib import _fn
OT = '6ac3228791143e1169ecc0aa'; KIND = 'c32d7a20-5157-5df4-b69f-b1434eb8f4ee'; WREL = '6ac327605e337edf2bf1bff2'; CO = '727f632f-ad89-4ea5-b666-13726536d6df'
W = [('27594627-43f1-4709-86df-bfa90fecb497', 'Kuala Lumpur Warehouse', 'KLU'), ('0282cf09-7a12-4ac0-a6b7-4f3cdff4df8f', 'Kuching Warehouse', 'KCH'), ('14240789-a0ca-4266-a3c8-ab2decbbc48f', 'Kuantan Warehouse', 'KUA')]
ot = Sheet('Operation Types'); byid = {c['controlId']: c for c in ot.controls}; lc = {c['controlName']: c['controlId'] for c in Sheet('Locations').controls}
loc = rows('6ac322810e590eb436fe2d65'); have = rows(OT)
d = _fn.get_node_detail(s, '6b2b5df4ffa867db9106b50d', '6b2fb77bffa867db91b4be4e', 7); d = d.get('data', d)
for wid, name, code in W:
    if any(KIND in str(x.get('6ac322a55e337edf2bf1bdec')) and rel(x.get(WREL)) and rel(x[WREL])[0][0] == wid for x in have): print(name, 'has one already'); continue
    st = [x['rowid'] for x in loc if x.get(lc['Full Location Path']) == code + '/Stock' and x.get(lc['Active']) == '1']; assert len(st) == 1, (name, st)
    f = {}
    for x in d['fields']:
        if x['fieldId'] not in byid: continue
        v = x.get('fieldValue') or ''; src = (x.get('nodeName') or '', x.get('fieldValueName') or '')
        if v: v = v.replace('$6b2b5df5ffa867db9106b51d-6ac322a5896787ba36304902$', name).replace('$6b2b5df5ffa867db9106b51d-6ac322a5896787ba36304903$', code)
        elif src[0] == 'Its stock location': v = st[0]
        elif src == ('Manufacture to Resupply changes', 'Record ID'): v = wid
        elif src == ('Manufacture to Resupply changes', 'Company'): v = CO
        if v in ('', '[]'): continue
        assert '$' not in v, (x['fieldId'], v); t = byid[x['fieldId']]['type']
        f[x['fieldId']] = [v] if t in (29, 9, 10, 11) else v
    print(name, st[0][:8], len(f), 'values:', {byid[k]['controlName'][:22]: str(v)[:40] for k, v in f.items() if byid[k]['type'] in (2, 29)})
    if '--go' in sys.argv:
        r = subprocess.run(['hap', '--profile', 'nocoly', 'worksheet', 'record', 'create', OT, '-a', APP, '--ignore-rules', '--no-defaults', '--json', '--fields-json', json.dumps([{'id': k, 'value': v} for k, v in f.items()])], capture_output=True, text=True); print('  ', (r.stdout + r.stderr).strip().replace('\n', ' ')[:300]); time.sleep(3)

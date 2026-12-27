"""+ New in the views of Invoices starts as what the view shows: a list of the types stands at the left, the first one is chosen, and a new document takes the chosen type.   python3 fixes/work/salesr_new.py ['View' …] [--go]"""
import sys; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
w = Sheet('Invoices', '+ New in Invoices', 'salesr'); t = next(c for c in w.controls if c['controlName'] == 'Type' and c['type'] == 11); K = {o['value']: o['key'] for o in t['options']}
V = {'Purchase Receipts': ['Purchase Receipt'], 'Journal Entries': ['Journal Entry'], 'Credit Notes': ['Customer Credit Note', 'Vendor Credit Note'], 'Bills': ['Vendor Bill', 'Vendor Credit Note', 'Purchase Receipt']}
for n in [a for a in sys.argv[1:] if not a.startswith('--')] or V:
    v = w.view(n); a = v.get('advancedSetting') or {}; say(n, '| list now:', json.dumps(v.get('navGroup'))[:200], {k: a.get(k) for k in ('navshow', 'navfilters', 'usenav', 'showallitem', 'navwidth', 'shownullitem')})
    if '--go' in sys.argv:
        s_ = {'navempty': '1', 'navshow': '2', 'navfilters': json.dumps([K[x] for x in V[n]]), 'shownullitem': '0', 'usenav': '1', 'showallitem': '1', 'navwidth': '160', 'navsorts': '', 'customnavs': '', 'navlayer': '', 'navsearchtype': '0', 'appnavtype': '2'}
        v2 = {**v, 'navGroup': [{'controlId': t['controlId'], 'isAsc': True, 'viewId': '', 'filterType': 0}], 'advancedSetting': {**a, **s_}, 'editAdKeys': list(s_)}
        w.save_view(v2, ['navGroup', 'advancedSetting'], 'a list of the types at the left; + New takes the chosen one')

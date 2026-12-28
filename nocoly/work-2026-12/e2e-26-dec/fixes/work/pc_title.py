"""the cards of Time Off > By Status are headed by the employee, not by the description, which is mostly empty.   python3 fixes/work/pc_title.py [Employee | Request | Description]"""
import sys; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work'); from pc_write import *
w = Sheet('Time Off'); v = next(x for x in w.views() if x['name'] == 'By Status'); f = w.c(sys.argv[1] if sys.argv[1:] else 'Employee')
lock(w.id, 'E2E-NEW-B31', LANE)
try:
    old = get(w.id, v['viewId']); p = f"{FIX}/backup/{w.id}.view.{v['viewId'][-6:]}.{now():%d%H%M%S}.json"; json.dump(old, open(p, 'w'), ensure_ascii=False)
    send(w.id, old, None, {'viewtitle': f"${f['controlId']}$"}); d = differs(old, get(w.id, v['viewId'])); say(d, os.path.basename(p))
    change_log(kind='view', id=w.id, name='Time Off', finding='E2E-NEW-B31', lane=LANE, steps=['By Status'], what=f"the cards are headed by {f['controlName']}", backup=os.path.basename(p))
    if set(d) - {'adv.viewtitle'}: send(w.id, old, None, {'viewtitle': old['advancedSetting']['viewtitle']}); raise Stop('undone: something else moved')
finally: unlock(w.id)

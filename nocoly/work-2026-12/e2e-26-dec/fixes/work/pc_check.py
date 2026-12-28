"""reads every changed view again and compares it with the copy made before the change; then counts what is left.   python3 fixes/work/pc_check.py"""
import sys; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work'); from pc_write import *
D = [json.loads(l) for l in open(DONE)]; plan = {r['viewId']: r for r in json.load(open(f'{FIX}/work/pc_plan.json'))}
def one_(r):
    old = json.load(open(f"{FIX}/backup/{r['backup']}")); new = get(r['wsid'], r['viewId']); d = differs(old, new); other = {k: (str(a)[:60], str(b)[:60]) for k, (a, b) in d.items() if k not in ('displayControls', 'adv.appshowtype')}
    ok = (new.get('advancedSetting') or {}).get('appshowtype') == '2' and new.get('displayControls') == plan[r['viewId']]['ids']; return r, ok, other
bad = []; n = Counter(); w = Counter()
with cf.ThreadPoolExecutor(6) as ex:
    for r, ok, other in ex.map(one_, D):
        n[(r['s'], r['mode'])] += 1; w[r['s']] += 1
        if not ok or other: bad.append((r['ws'], r['view'], ok, other))
say('views read again', len(D), 'different from what was meant or in another setting', len(bad), bad[:6])
say('per module (new card fields / only the style):', ', '.join(f"{s_} {n[(s_, 'new')]}/{n[(s_, 'keep')]}" for s_ in w)); say('of the kept ones a field was added on', [(r['ws'], r['view'], r['added']) for r in D if r['added']])

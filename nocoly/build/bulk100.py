"""Which buttons do nothing above 100 ticked rows? (Inventory, 30 Dec 2026; INVENTORY-2026-12-16.md, "What another builder needs to know", point 27)

    python3 nocoly/build/bulk100.py            every button above ticked rows that has ONE run for all of them, and its steps that read the ticked rows themselves
    python3 nocoly/build/bulk100.py "Orders"   one worksheet

HAP lets no step read more than 100 ticked records: a code step, a condition on their ids, Get Single Data and Update Record stop the run, and only the
history says so. The step "Record count" and a sub-process for each ticked row take any number. A flow that counts first and has a gateway at 100 is
marked "counts first": look at it by hand, the steps named may stand in the path for at most 100. Only reads, about a minute. Needs hap-cli and the
profile `nocoly`."""
import concurrent.futures as cf, json, sys, time
from hap_cli.core.session import Session

APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
s = Session.load('nocoly')


def again(f):
    for i in range(4):
        try: r = f(); return r.get('data', r) if isinstance(r, dict) else r
        except Exception as e: err = e; time.sleep(.6 * (i + 1))
    raise err


def flow(path, **p): return again(lambda: s.workflow_call(path, p, method='GET'))


def menu():
    out = {}
    def walk(l):
        for x in l or []:
            for w in x.get('workSheetInfo') or []:
                if w.get('type') == 0: out[w['workSheetName']] = w['workSheetId']
            walk(x.get('childSections'))
    walk(again(lambda: s.api_call('HomeApp', 'GetApp', {'appId': APP, 'getSection': True}))['sections']); return out


def steps(sheet, button):
    """the steps of the button's workflow that read the ticked rows themselves"""
    r = flow('process/getProcessByTriggerId', appId=sheet, triggerId=button)
    if not r: return None, '', []
    p = r[0]['id']; q = flow('flowNode/get', processId=p, count=1000); st, M, bad = q['startEventId'], q['flowNodeMap'], []
    for i, x in M.items():
        t = x['typeId']
        if t == 6 and x.get('selectNodeId') == st: bad.append('Update Record: ' + x['name'])
        if t in (7, 9, 13, 14):
            n = flow('flowNode/getNodeDetail', processId=p, nodeId=i, flowNodeType=t); seen = json.dumps([n.get(k) for k in (('inputDatas',) if t == 14 else ('filters', 'conditions'))])
            if st in seen: bad.append(('code: ' if t == 14 else 'condition: ') + x['name'])
            if t == 7 and str(n.get('actionId')) == '407' and n.get('selectNodeId') == st: bad.append('Get Single Data: ' + x['name'])
    return p, 'counts first' if any(x['typeId'] == 9 and x.get('selectNodeId') == st for x in M.values()) else '', bad


if __name__ == '__main__':
    M = menu(); W = {k: v for k, v in M.items() if len(sys.argv) < 2 or k in sys.argv[1].split('|')}
    if not W: sys.exit('No such worksheet')
    with cf.ThreadPoolExecutor(8) as ex:
        B = [(w, b) for w, l in zip(W, ex.map(lambda w: again(lambda: s.api_call('Worksheet', 'GetWorksheetBtns', {'worksheetId': W[w], 'appId': APP})) or [], W)) for b in l if b.get('isBatch') and not b['name'].startswith('ZZ obsolete')]
        for (w, b), (p, c, bad) in zip(B, ex.map(lambda y: steps(W[y[0]], y[1]['btnId']), B)):
            if bad: print(f"{w} > {b['name']}" + (f' ({c})' if c else '') + ': ' + '; '.join(bad))
    print(len(W), 'worksheets,', len(B), 'buttons above ticked rows')

"""plan of the card fields of every list view (reads only).   python3 fixes/work/pc_plan.py [print <section>...]"""
import sys, json, re, os; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _menu
OUT = f'{FIX}/work/pc_plan.json'
BAD = {14, 41, 34, 49, 22, 52, 42, 43, 45, 47, 51, 54, 10010, 50}
SYS_BAD = {'rowid', 'ownerid', 'caid', 'uaid', 'utime', 'wfname', 'wfcuaids', 'wfcaid', 'wfctime', 'wfrtime', 'wfcotime', 'wfdtime', 'wfftime', 'wfstatus', 'rowindex'}
SKIP = {'POS Terminals', 'POS Configs', 'Operation Deck'}      # the tills and their settings, and the dashboards stay as they are
def base(c):
    t = c['type']
    if t == 30: return (c.get('sourceControl') or {}).get('type') or c.get('sourceControlType') or 0
    if t == 53: return c.get('enumDefault2') or 2
    if t == 38: return 6 if c.get('enumDefault') in (1, 3) else 16
    return t
MONEYTEXT = {'Total Due', 'Overdue'}      # amounts that are kept as a text
def longtext(c):
    s = c.get('sourceControl') or {}
    if c['controlName'] in MONEYTEXT: return False
    return base(c) == 41 or (c['type'] == 2 and c.get('enumDefault') == 1) or (c['type'] == 30 and s.get('type') == 2 and s.get('enumDefault') == 1)
def table(c): return base(c) == 34 or (c['type'] == 29 and c.get('enumDefault') == 2 and str((c.get('advancedSetting') or {}).get('showtype')) in ('2', '5', '6'))
def shown(c): return (c.get('fieldPermission') or '111')[0] != '0'
def usable(c): return shown(c) and '(Service)' not in c['controlName'] and not c['controlName'].startswith('ZZ') and c['type'] not in BAD and base(c) not in BAD and not longtext(c) and not table(c) and c['controlId'] not in SYS_BAD
PERSON = re.compile(r'customer|vendor|partner|contact|employee|salesperson|responsible|assign|user|manager|driver|technician|approver|recruiter|interviewer|cashier|buyer|applicant|candidate|person|supplier|account holder', re.I)
def is_status(c): return bool(re.search(r'\bstatus\b|\bstate\b|\bstage\b', c['controlName'], re.I)) and c.get('dataSource') != STATES and base(c) in (2, 9, 10, 11, 29, 28)
def is_person(c): return (base(c) == 26 or (PERSON.search(c['controlName']) and base(c) in (2, 29, 26))) and not is_status(c)
def is_date(c): return base(c) in (15, 16, 17, 18, 46) and 'Birth' not in c['controlName']
NOAMOUNT = re.compile(r'sequence|colou?r|^#|\bcount\b|priority|days? (to|before|after)|year|month|\brate\b|discount|lead time|rounding|factor|precision|places|level|percent|%|per unit|unit per|width|height|size|interval|repeat|capacity|weight|volume|latitude|longitude|progress|probability|rating|age\b|number of (?!days|hours)|flag|^is |timeout|\(hour\)|carry-over|^work (from|to)$|efficiency|target|oee|performance|hourly cost', re.I)
STATES = _menu['States']['id']
def is_amount(c): return c['controlName'] in MONEYTEXT or (base(c) in (6, 8, 31, 37) and not NOAMOUNT.search(c['controlName']))
def main_amount(l):
    for rx in (r'^total\b', r'^amount$|^total|^balance$|^number of days$|^duration|^quantity|^hours recorded$|^cost$', r'subtotal|^amount\b|balance', r'.'):
        for c in l:
            if re.search(rx, c['controlName'], re.I): return c
def plan(cols, title):
    l = [c for c in cols if c['controlId'] != title and usable(c)]
    st, pe, da, am = [c for c in l if is_status(c)], [c for c in l if is_person(c)], [c for c in l if is_date(c)], [c for c in l if is_amount(c)]
    main = next((c for c in st if c['controlName'] in ('Status', 'Stage', 'State')), st[0] if st else None); ma = main_amount(am)
    head = []
    for c in (main, pe[0] if pe else None, da[0] if da else None, ma):
        if c and c not in head: head.append(c)
    # amounts and statuses go before the rest when there is not room for all; before tax comes last
    rest = [c for c in l if c not in head]; weak = lambda c: bool(re.search(r'untaxed|^tax(es)?$|tax amount', c['controlName'], re.I))
    must = [c for c in rest if (c in st or c in am) and not weak(c)]; other = [c for c in rest if c not in must]
    last = [c for c in other if re.fullmatch(r'Sequence|Active|Color( Index)?|Description|Notes?|Comments?|Message', c['controlName'])]; other = [c for c in other if c not in last] + last
    room = 6 - len(head); keep1 = 1 if other and other[0] not in last and len(must) >= room and len([c for c in l if c in am]) >= 4 else 0
    pick = must[:room - keep1]; pick += other[:max(0, room - len(pick))]
    return head + [c for c in rest if c in pick], main, ma
def one(name):
    w = Sheet(name); i = w.info(); d = i.get('data', i); by = {c['controlId']: c for c in w.controls}; title0 = next((c['controlId'] for c in w.controls if c.get('attribute') == 1), '')
    out = []
    for v in d.get('views') or []:
        adv = v.get('advancedSetting') or {}
        if v.get('viewType') != 0 or 'hide' in (adv.get('showhide') or '') or 'spc&hh' in (adv.get('showhide') or ''): continue
        title = adv.get('viewtitle') if adv.get('viewtitle') in by else title0
        sc = [x for x in v.get('showControls') or []]; hid = set(v.get('controls') or [])
        cols = [by[x] for x in sc if x in by] if sc else [c for c in sorted(w.controls, key=lambda c: (c.get('row', 0), c.get('col', 0))) if c['controlId'] not in hid and shown(c)]
        have = [x for x in v.get('displayControls') or [] if x in by and x != title and shown(by[x])]
        if name == 'Employees' and not sc: cols = [c for c in cols if not re.search(r'marital|dependent|private|birth|gender|emergency|passport|visa|permit|cars|departure|hourly|spouse|identification|SSN|home', c['controlName'], re.I)]      # nothing private on the card of an employee
        new, main, ma = plan(cols, title); mode = 'keep' if have else 'new'
        if have:
            raw = list(v['displayControls']); add = [c['controlId'] for c in cols if c['controlName'] in ('Total', 'Status') and usable(c) and c['controlId'] not in raw and c['controlId'] != title]; ids = raw + add
        else: ids = [c['controlId'] for c in new]
        out.append(dict(ws=name, wsid=w.id, view=v['name'], viewId=v['viewId'], mode=mode, title=by[title]['controlName'] if title in by else '?', cols=[c['controlName'] for c in cols], own=bool(sc), old=v.get('displayControls') or [], style=adv.get('appshowtype'), cd=v.get('customDisplay'), names=v.get('showControlName'), ids=ids, to=[by[x]['controlName'] for x in ids if x in by], more=[by[x]['controlName'] for x in ids[len(v.get('displayControls') or []):]] if have else [], longs=[c['controlName'] for c in cols if longtext(c)], bad=[c['controlName'] + ':' + str(c['type']) for c in cols if not usable(c) and not longtext(c)]))
    return out
if __name__ == '__main__':
    scan = json.load(open(f'{UAT}/tmp/extrap/scan.json')); todo = [(x['s'], x['w']) for x in scan if x['s'] not in ('Inventory', 'Dashboards') and x['w'] not in SKIP]
    if 'print' not in sys.argv:
        res = []; err = []
        with cf.ThreadPoolExecutor(6) as ex:
            for (sec, n), f in [((sec, n), ex.submit(one, n)) for sec, n in todo]:
                try: res += [{**r, 's': sec} for r in f.result()]
                except Exception as e: err.append((n, str(e)[:160]))
        json.dump(res, open(OUT, 'w'), ensure_ascii=False); from collections import Counter
        say('worksheets', len(todo), 'views', len(res), Counter(r['mode'] for r in res), 'errors', err)
        say('customDisplay', Counter(str(r['cd']) + '/' + r['mode'] for r in res), 'names', Counter(str(r['names']) + '/' + r['mode'] for r in res), 'style', Counter(str(r['style']) for r in res), 'own columns', Counter(r['own'] for r in res))
        say('nothing to show', [(r['ws'], r['view'], r['cols'][:5]) for r in res if not r['ids']])
        say('long texts left out:', dict(Counter(x for r in res for x in r['longs'])))
        say('others left out:', dict(Counter(x for r in res for x in r['bad'])))
    else:
        res = json.load(open(OUT)); want = sys.argv[sys.argv.index('print') + 1:]; g = {}
        for r in res:
            if r['s'] in want or r['ws'] in want: g.setdefault((r['ws'], r['mode'], r['title'], ' | '.join(r['to']), ' + '.join(r['more'])), []).append(r)
        for (ws, mode, t, to, more), l in g.items(): say(f"{ws} [{len(l)}: {', '.join(x['view'] for x in l)[:90]}] «{t}» {'KEEP ' if mode == 'keep' else ''}{to}{' (added: ' + more + ')' if more else ''} -- of {', '.join(x for x in l[0]['cols'] if x not in l[0]['to'])[:150]}")

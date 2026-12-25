"""Every date in EMS as DD/MM/YYYY, every time as hh:mm:ss AM/PM, in English (Travis, 25 Dec 2026; DATE-FORMATS-2026-12.md).

    python3 nocoly/build/date_formats.py check                 what is not in this form: fields and the date axis of charts
    python3 nocoly/build/date_formats.py fields "Tasks|Leads"  put the date fields of these worksheets right
    python3 nocoly/build/date_formats.py charts                put the date axis of all charts right

Changes only how a date is shown, never a stored value. One save per worksheet, pinned to the version that was read; a backup of what
was there goes to nocoly/build/backups/ (not committed). A second run saves nothing. Needs hap-cli and the profile `nocoly`."""
import concurrent.futures as cf, copy, datetime, json, os, sys, time
from hap_cli.core import chart, page, worksheet
from hap_cli.core.session import Session

APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
FORM = 'DD/MM/YYYY#EN#'                       # #EN# keeps AM and PM in English when somebody uses HAP in Chinese
BACKUPS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backups')
s = Session.load('nocoly')


def ask(f, *a, **k):
    for i in range(4):
        try: return f(*a, **k)
        except Exception as e: err = e; time.sleep(.6 * (i + 1))
    raise err


def data(r): return r.get('data', r) if isinstance(r, dict) else r


def menu():
    out = {0: {}, 1: {}}                      # 0 worksheets, 1 pages
    def walk(sections):
        for x in sections or []:
            for w in x.get('workSheetInfo') or []: out.setdefault(w.get('type'), {})[w['workSheetId']] = w['workSheetName']
            walk(x.get('childSections'))
    walk(data(ask(s.api_call, 'HomeApp', 'GetApp', {'appId': APP, 'getSection': True}))['sections'])
    return out[0], out[1]


def kind(c):                                  # 15 a date, 16 with a time; a roll-up (37) that gives a date counts too, a look-up follows its source
    return c['type'] if c['type'] in (15, 16) else c.get('enumDefault2') if c['type'] == 37 and c.get('enumDefault2') in (15, 16) else 0


def want(c):
    if kind(c) == 16: return {'showformat': FORM, 'showtype': '6', 'hour12': '1'}
    return {} if str((c.get('advancedSetting') or {}).get('showtype') or '') in ('4', '5') else {'showformat': FORM, 'showtype': '3'}      # a month or a year alone stays


def off(c): return bool(kind(c)) and any(str((c.get('advancedSetting') or {}).get(k) or '') != v for k, v in want(c).items())


def controls(ws):
    d = data(ask(s.api_call, 'Worksheet', 'GetWorksheetControls', {'worksheetId': ws, 'getRelationSearch': True, 'resultType': 3}))
    return d['controls'], d['version']


def keep(name, what):
    os.makedirs(BACKUPS, exist_ok=True)
    json.dump(what, open(os.path.join(BACKUPS, f'{name}.{datetime.datetime.now():%Y%m%d-%H%M%S}.json'), 'w', encoding='utf-8'), ensure_ascii=False)


def plain_defaults(cs):                       # a fixed default of a relation comes back as the whole record and must go back as its id, or it is emptied
    for c in cs:
        a = c.get('advancedSetting') or {}
        if c['type'] != 29 or '{' not in str(a.get('defsource')): continue
        es = json.loads(a['defsource'])
        for e in es:
            if str(e.get('staticValue')).startswith('['):
                l = [json.loads(x) if isinstance(x, str) and x.startswith('{') else x for x in json.loads(e['staticValue'])]
                e['staticValue'] = json.dumps([x.get('rowid', x) if isinstance(x, dict) else x for x in l])
        a['defsource'] = json.dumps(es, ensure_ascii=False)
    return cs


def fields(names):
    for ws, name in menu()[0].items():
        if name not in names: continue
        cs, version = controls(ws); ids = [c['controlId'] for c in cs if off(c)]
        if not ids: print(f'{name}: right already'); continue
        keep(f'dates-{ws}', cs); new = copy.deepcopy(cs)
        for c in new:
            if c['controlId'] in ids: c['advancedSetting'] = {**(c.get('advancedSetting') or {}), **want(c)}
        worksheet.save_controls(s, ws, plain_defaults(new), version=version)
        after, _ = controls(ws); left = [c['controlName'] for c in after if off(c)]
        if left or len(after) != len(cs): sys.exit(f'{name}: look at it. Not in the new form: {left}; fields {len(cs)} -> {len(after)}')
        print(f'{name}: {len(ids)} fields')


def chart_ids():
    sheets, pages = menu(); ids = {}
    def of_page(p): return pages[p], [c['value'] for c in data(ask(page.get_page, s, p)).get('components') or [] if c.get('type') == 1 and c.get('value')]
    def of_sheet(w):
        r = data(ask(chart.list_charts, s, w)); r = (r.get('reports') or r.get('list') or []) if isinstance(r, dict) else r or []
        return sheets[w], [c.get('id') or c.get('reportId') for c in r]
    with cf.ThreadPoolExecutor(8) as ex:
        for where, l in [*ex.map(of_page, pages), *ex.map(of_sheet, sheets)]:
            for i in l: ids.setdefault(i, where)
    return ids


def chart_off(c): x = c.get('xaxes') or {}; return x.get('controlType') in (15, 16) and str(x.get('showFormat')) != '3'       # 3 = 25/12/2026, a month 12/2026


def charts(change):
    ids = chart_ids()
    with cf.ThreadPoolExecutor(8) as ex: got = dict(zip(ids, ex.map(lambda i: data(ask(chart.get_chart, s, i)), ids)))
    todo = [i for i, c in got.items() if chart_off(c)]; print(f'charts {len(ids)}, date axis not in this form {len(todo)}')
    for i in todo:
        c = got[i]; print(' ', ids[i], '›', c.get('name'))
        if not change: continue
        keep(f'chart-{i}', c); chart.update_chart(s, report_id=i, app_id=c['appId'], worksheet_id=c['appId'], owner_app_id=APP, name=c.get('name'), extra={'xaxes': {**c['xaxes'], 'showFormat': '3'}})
        if chart_off(data(ask(chart.get_chart, s, i))): sys.exit(f'not stored: {i}')


if __name__ == '__main__':
    a = sys.argv[1:] or ['']
    if a[0] == 'check':
        sheets = menu()[0]
        with cf.ThreadPoolExecutor(8) as ex: got = list(zip(sheets.values(), ex.map(lambda w: [c for c in controls(w)[0] if kind(c)], sheets)))
        print('date fields', sum(len(l) for _, l in got), 'on', sum(bool(l) for _, l in got), 'worksheets')
        for n, l in got:
            if any(map(off, l)): print('  not in this form:', n, '›', ', '.join(c['controlName'] for c in l if off(c)))
        charts(False)
    elif a[0] == 'fields' and len(a) == 2: fields(a[1].split('|'))
    elif a[0] == 'charts': charts(True)
    else: sys.exit(__doc__)

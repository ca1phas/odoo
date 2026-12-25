#!/usr/bin/env python3
"""./nav.py check | show | do <group…> | order | undo <saved file> [group…]      the sidebar of EMS, from plan.py; every step reads the live state first and is read back"""
import sys, json, time, os, collections
from hap_cli.core.session import Session
from hap_cli.core import app as AP
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); from plan import PLAN
s = Session.load('nocoly'); A = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
def live(save=False):
    d = s.api_call('HomeApp', 'GetApp', {'appId': A, 'getSection': True}); d = d.get('data', d)
    if save: json.dump(d, open(f'{H}/live-{time.strftime("%m%d-%H%M%S")}.json', 'w'), ensure_ascii=False)
    return d['sections']
def where(S):
    """entry -> (group, category, item, id of the section it stands in)"""
    W = {}
    for g in S:
        for w in g.get('workSheetInfo') or []:
            if w['type'] != 2: W.setdefault(w['workSheetName'], []).append((g['name'], '', w, g['appSectionId']))
        for c in g.get('childSections') or []:
            for w in c.get('workSheetInfo') or []: W.setdefault(w['workSheetName'], []).append((g['name'], c['name'], w, c['appSectionId']))
    return W
def check(S, loud=True):
    W = where(S); P = [(g, c, e) for g, cs in PLAN for c, es in cs for e in es]; names = [e for *_, e in P]; bad = []
    bad += [f'twice in the plan: {n}' for n, k in collections.Counter(names).items() if k > 1]
    bad += [f'in the plan, not in the app: {n}' for n in names if n not in W]; bad += [f'in the app, not in the plan: {n} ({v[0][0]} › {v[0][1]})' for n, v in W.items() if n not in names]
    bad += [f'twice in the app: {n}' for n, v in W.items() if len(v) > 1]; bad += [f'group missing: {g}' for g, _ in PLAN if g not in [x['name'] for x in S]]; bad += [f'group not in the plan: {x["name"]}' for x in S if x['name'] not in [g for g, _ in PLAN]]
    vis = [f'visible in System Tables: {e}' for g, c, e in P if c.endswith('System Tables') and e in W and W[e][0][2]['status'] == 1] + [f'hidden outside System Tables: {e} ({g} › {c})' for g, c, e in P if not c.endswith('System Tables') and e in W and W[e][0][2]['status'] != 1]
    if loud: print(len(names), 'entries in the plan,', sum(len(v) for v in W.values()), 'in the app;', len(bad), 'to settle'); [print('  ', b) for b in bad + vis]
    return bad
def show(S, only=None):
    for g in S:
        if only and g['name'] not in only: continue
        print('##', g['name'], '|', ' · '.join(w['workSheetName'] + ('' if w['status'] == 1 else '(h)') for w in g['workSheetInfo'] or [] if w['type'] != 2))
        for c in sorted(g.get('childSections') or [], key=lambda c: [w['workSheetId'] for w in g['workSheetInfo']].index(c['appSectionId'])): print('    >', c['name'], '|', ' · '.join(w['workSheetName'] + ('' if w['status'] == 1 else '(h)') for w in c['workSheetInfo'] or []))
ICON = {}
def icons(S):
    for g in S:
        for c in g.get('childSections') or []: ICON.setdefault(c['name'].replace('POS ', ''), c.get('icon'))
def do(g, cats):
    S = live(); icons(S)
    if g == 'Dashboards':      # the folder of a module takes the icon of its first page
        W0 = where(S)
        for c, es in cats:
            if c: ICON[c] = W0[es[0]][0][2].get('icon')
    G = next(x for x in S if x['name'] == g); have = {c['name']: c['appSectionId'] for c in G.get('childSections') or []}; moved = []
    for c, _ in cats:
        if c and c not in have:
            have[c] = AP.add_section(s, A, c, ICON.get(c.replace('POS ', '')) or {'Operations': 'sys_1_9_flow_chart', 'Reporting': 'sys_dashboard_symbol', 'Catalog': 'sys_1_4_box', 'Directory': 'sys_6_1_user_group', 'Bank': 'sys_1_3_us_dollar', 'Accounting': 'sys_1_9_flow_chart'}.get(c, ''), G['appSectionId'])
    W = where(S)
    for c, es in cats:
        to = have[c] if c else G['appSectionId']
        for e in es:
            _, _, w, frm = W[e][0]
            if frm == to: continue
            r = s.api_call('AppManagement', 'RemoveWorkSheetAscription', {'sourceAppId': A, 'resultAppId': A, 'sourceAppSectionId': frm, 'ResultAppSectionId': to, 'workSheetsInfo': [{k: w.get(k) for k in ('workSheetId', 'type', 'icon', 'iconColor', 'iconUrl', 'workSheetName', 'createType')}]})
            if not (r is True or (isinstance(r, dict) and r.get('data', r))): sys.exit(f'{e}: not moved, {r}')
            moved.append(e)
    S = live(); W = where(S); G = next(x for x in S if x['name'] == g)
    for c, es in cats:
        if c: AP.sort_section_worksheets(s, A, have[c], [W[e][0][2]['workSheetId'] for e in es])
    left = [w['workSheetId'] for w in G['workSheetInfo'] if w['type'] != 2]; want = [W[e][0][2]['workSheetId'] for c, es in cats if not c for e in es]
    AP.sort_section_worksheets(s, A, G['appSectionId'], want + [x for x in left if x not in want] + [have[c] for c, _ in cats if c] + [i for n, i in have.items() if n not in [c for c, _ in cats]])
    S = live(); W = where(S); wrong = [(e, W.get(e, [('?', '?')])[0][:2]) for c, es in cats for e in es if W.get(e, [('?', '?')])[0][:2] != (g, c)]
    print(g, '| moved', len(moved), '| wrong', wrong); return wrong
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'check': check(live())
    if a == 'show': show(live(), sys.argv[2:])
    if a == 'do':
        live(True); b = check(live(), False)
        if b: sys.exit('settle first: ' + '; '.join(b[:6]))
        for g in sys.argv[2:]: do(g, dict(PLAN)[g])
        show(live(), sys.argv[2:])
    if a == 'order':
        S = live(True); AP.sort_sections(s, A, [next(x['appSectionId'] for x in S if x['name'] == g) for g, _ in PLAN]); print([x['name'] for x in live()])
    if a == 'empty':      # folders made today (not in the first saved state) that hold nothing any more
        import glob
        first = json.load(open(sorted(glob.glob(f'{H}/live-[0-9][0-9][0-9][0-9][0-9][0-9].json'))[0]))['sections']; old = {c['appSectionId'] for g in first for c in g.get('childSections') or []}
        E = [(g['name'], c['name'], c['appSectionId'], g['appSectionId']) for g in live() for c in g.get('childSections') or [] if not c.get('workSheetInfo') and c['appSectionId'] not in old]
        print(len(E), 'empty folders of today:', [(g, c) for g, c, *_ in E])
        if 'delete' in sys.argv:
            for g, c, i, p in E:
                now = next(x for y in live() for x in y.get('childSections') or [] if x['appSectionId'] == i)
                if now.get('workSheetInfo'): print('not empty any more:', g, c); continue
                r = AP.delete_section(s, A, i); print('removed', g, c, str(r)[:40])
    if a == 'undo':
        D = json.load(open(sys.argv[2]))['sections']; T = where(D); W = where(live())
        for n, v in T.items():
            if sys.argv[3:] and v[0][0] not in sys.argv[3:]: continue
            if n in W and W[n][0][3] != v[0][3]: w = W[n][0][2]; s.api_call('AppManagement', 'RemoveWorkSheetAscription', {'sourceAppId': A, 'resultAppId': A, 'sourceAppSectionId': W[n][0][3], 'ResultAppSectionId': v[0][3], 'workSheetsInfo': [{k: w.get(k) for k in ('workSheetId', 'type', 'icon', 'iconColor', 'iconUrl', 'workSheetName', 'createType')}]}); print('back:', n)

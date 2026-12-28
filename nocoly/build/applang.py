"""EMS Simplified Chinese language pack (zh_hans): export, plan, write, check.

The pack lives in the app (App settings > Multilingual). One item per object:
(type, correlationId, parentId) -> data {key: translation}. The item types and
the keys each editor saves were read from the HAP web app's own multilingual
editor (22 Dec 2026); see nocoly/worksheets/43-language-pack.md.

Steps (run with ~/.hap-venv/bin/python):
  export        read every translatable text live (English source) and the pack
  merge <dir>   build the dictionary from translated chunks (idmap.json + out_*.json)
  lint          check the dictionary: placeholders, HTML, Traditional characters, leftovers
  plan          show what `write` would change (nothing is saved); run `export` first
  write         save the changed items, one EditAppLang call each, then read back
  check         export again and prove `plan` finds nothing left to change

The dictionary is applang_zh_hans.json next to this file:
  {"strings": {english: chinese}, "overrides": {"type|correlationId|key": chinese}}
Re-running `write` after a clean run saves nothing.
"""
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from hap_cli.core.session import Session

APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
ORG = 'f887b7cc-6832-416c-8e7e-c730aec70a21'
LANG_CODE = 'zh_hans'
HERE = Path(__file__).resolve().parent
DICT = HERE / 'applang_zh_hans.json'
BACKUPS = HERE / 'backups'
WORK = BACKUPS / 'applang'   # sources, pack copies and plans; not committed

# Item types, as the web app's editor names them.
T_APP, T_SECTION, T_SHEET, T_PAGE, T_VIEW, T_FIELD, T_BUTTON, T_OPTIONSET = 0, 1, 2, 3, 4, 5, 6, 7
T_SHEET_CHART, T_PAGE_CONTENT, T_PAGE_FILTER, T_PAGE_BUTTON, T_PAGE_CHART = 8, 9, 10, 11, 12
T_RULE, T_FLOW, T_NODE, T_ROLE, T_PAGE_TABS, T_PAGE_CARD = 13, 14, 15, 16, 17, 18

HEX24 = re.compile(r'^[0-9a-f]{24}$')
CHART_ERRORS = []


def session():
    return Session.load('nocoly')


def lang_id(s):
    langs = s.api_call('AppManagement', 'GetAppLangs', {'projectId': ORG, 'appId': APP})
    ids = [l['id'] for l in langs if l.get('langCode') == LANG_CODE]
    if len(ids) != 1:
        sys.exit(f'expected one {LANG_CODE} pack, found {len(ids)}')
    return ids[0]


def read_pack(s, lid):
    r = s.api_call('AppManagement', 'GetAppLangDetail', {'projectId': ORG, 'appId': APP, 'appLangId': lid})
    return r['items']


def strip_html(v):
    return re.sub(r'<[^>]*>', '', v or '').replace('&nbsp;', ' ').strip()


class Slots:
    """Collects (type, correlationId, parentId, key, english, context)."""

    def __init__(self):
        self.rows = []

    def add(self, t, c, p, k, en, ctx):
        if en is None:
            return
        en = str(en)
        if not en.strip():
            return
        self.rows.append({'t': t, 'c': c, 'p': p, 'k': k, 'en': en, 'ctx': ctx})


def hidden_controls(ctrls):
    """Ids of the controls no form shows: hidden themselves, or on a hidden tab."""
    off = {c['controlId'] for c in ctrls if (c.get('fieldPermission') or '111')[0] == '0'}
    return off | {c['controlId'] for c in ctrls if c.get('sectionId') in off}


def control_slots(sl, ws_id, ws_name, ctrl, collections, sub=False, hidden=False):
    cid = ctrl.get('controlId', '')
    if not HEX24.match(cid):
        return  # system controls are translated by the platform
    first = len(sl.rows)
    typ = ctrl.get('type')
    adv = ctrl.get('advancedSetting') or {}
    name = ctrl.get('controlName', '')
    ctx = f'{ws_name} › field "{name}" (type {typ})'
    sl.add(T_FIELD, cid, ws_id, 'name', name, ctx)
    sl.add(T_FIELD, cid, ws_id, 'hintText', ctrl.get('hint'), ctx + ' hint')
    if not sub:
        sl.add(T_FIELD, cid, ws_id, 'description', ctrl.get('desc'), ctx + ' description')
    if typ in (6, 8, 31):
        sl.add(T_FIELD, cid, ws_id, 'suffix', adv.get('suffix') or adv.get('prefix'), ctx + ' unit')
    if typ in (9, 10, 11):
        ds = ctrl.get('dataSource') or ''
        if not (ds and ds in collections):  # an option set is translated once, as type 7
            for o in ctrl.get('options') or []:
                if o.get('isDeleted') or o.get('key') == 'other':
                    continue
                sl.add(T_FIELD, cid, ws_id, o['key'], o.get('value'), ctx + ' option')
        sl.add(T_FIELD, cid, ws_id, 'otherhint', adv.get('otherhint'), ctx + ' other-option hint')
    if typ == 36 and adv.get('showtype') in ('1', '2'):
        try:
            names = json.loads(adv.get('itemnames') or '[]')
        except ValueError:
            names = []
        for it in names:
            if it.get('key') in ('0', '1'):
                sl.add(T_FIELD, cid, ws_id, it['key'], it.get('value'), ctx + ' switch label')
    if typ == 10010:
        sl.add(T_FIELD, cid, ws_id, 'remark', ctrl.get('dataSource'), ctx + ' remark text (rich text)')
    if hidden:
        for r in sl.rows[first:]:
            r['hidden'] = True


def chart_label_slots(sl, t, rid, parent, info, ctx):
    """Axis, total and other labels of a chart, as the editor's chart panel (`it`) lists them."""
    if not info:
        return
    rt = info.get('reportType')
    BAR, LINE, FUNNEL, DUAL, PIVOT, BIDIR, SCATTER, GAUGE, PROGRESS = 1, 2, 6, 7, 8, 11, 12, 14, 15
    summary = info.get('summary') or {}
    config = info.get('config') or {}
    style = info.get('style') or {}
    if rt not in (GAUGE, PROGRESS):
        if rt == PIVOT:
            ls, cs = config.get('lineSummary') or {}, config.get('columnSummary') or {}
            lc = [c for c in ls.get('controlList') or [] if c.get('name')]
            cc = [c for c in cs.get('controlList') or [] if c.get('name')]
            # The editor lists these only when both totals have names; the pivot shows them anyway.
            sl.add(t, rid, parent, 'lineSummaryName', ls.get('rename'), ctx + ' row total')
            for c in lc:
                sl.add(t, rid, parent, f"lineSummaryControl-{c['controlId']}-name", c['name'], ctx + ' row total')
            sl.add(t, rid, parent, 'columnSummaryName', cs.get('rename'), ctx + ' column total')
            for c in cc:
                sl.add(t, rid, parent, f"columnSummaryControl-{c['controlId']}-name", c['name'],
                       ctx + ' column total')
            lines = [c for c in config.get('lines') or [] if c.get('rename')]
            cols = [c for c in config.get('columns') or [] if c.get('rename')]
            if lines and cols:
                for c in lines:
                    sl.add(t, rid, parent, f"line-{c['controlId']}-name", c['rename'], ctx + ' row dimension')
                for c in cols:
                    sl.add(t, rid, parent, f"column-{c['controlId']}-name", c['rename'], ctx + ' column dimension')
        else:
            sl.add(t, rid, parent, 'summaryName', summary.get('name'), ctx + ' total')
            if rt not in (SCATTER, FUNNEL):
                for c in summary.get('controlList') or []:
                    sl.add(t, rid, parent, f"summaryControl-{c['controlId']}-name", c.get('name'), ctx + ' total')
                if rt in (DUAL, BIDIR):
                    rs = config.get('summary') or {}
                    sl.add(t, rid, parent, 'rightYSummaryName', rs.get('name'), ctx + ' right total')
                    for c in rs.get('controlList') or []:
                        sl.add(t, rid, parent, f"rightYSummaryControl-{c['controlId']}-name", c.get('name'),
                               ctx + ' right total')
            xa = info.get('xaxes') or {}
            if xa.get('rename'):
                sl.add(t, rid, parent, f"xaxes-{xa.get('controlId')}-name", xa['rename'], ctx + ' dimension')
    for y in info.get('yaxisList') or []:
        if y.get('rename'):
            sl.add(t, rid, parent, f"yaxis-{y.get('controlId')}-name", y['rename'], ctx + ' value')
    if rt == DUAL:
        for y in config.get('yaxisList') or []:
            if y.get('rename'):
                sl.add(t, rid, parent, f"rightYaxis-{y.get('controlId')}-name", y['rename'], ctx + ' right value')
        rdisp = ((config.get('display') or {}).get('ydisplay') or {})
        sl.add(t, rid, parent, 'rightYdisplayTitle', rdisp.get('title'), ctx + ' right Y-axis title')
    if rt == SCATTER:
        q = style.get('quadrant') or {}
        for src, key in (('topRightText', 'quadrantTopRightText'), ('topLeftText', 'quadrantTopLeftText'),
                         ('bottomLeftText', 'quadrantBottomLeftText'), ('bottomRightText', 'quadrantBottomRightText')):
            sl.add(t, rid, parent, key, q.get(src), ctx + ' quadrant label')
    if rt == FUNNEL:
        sl.add(t, rid, parent, 'funnelConversionText', style.get('funnelConversionText'), ctx + ' conversion label')
    if rt == PROGRESS:
        sl.add(t, rid, parent, 'currentValueName', style.get('currentValueName'), ctx + ' current value label')
        sl.add(t, rid, parent, 'targetValueName', style.get('targetValueName'), ctx + ' target value label')
    if rt in (BAR, LINE, DUAL, SCATTER):
        yd = ((info.get('displaySetup') or {}).get('ydisplay') or {})
        sl.add(t, rid, parent, 'ydisplayTitle', yd.get('title'), ctx + ' Y-axis title')


def page_slots(s, sl, pg_id, pg_name, pg):
    """Components of a custom page, per the editor's page panels."""
    comps = pg.get('components') or []
    charts = [c for c in comps if c.get('type') == 1 and c.get('value')]
    infos = s.report_call('report/getReports', {'reportIds': [c['value'] for c in charts]}) if charts else []
    info_by = {i.get('id'): i for i in infos or [] if isinstance(i, dict)}
    fgroups = [c for c in comps if c.get('type') == 6 and c.get('value')]
    groups = s.api_call('Worksheet', 'GetFiltersGroupByIds',
                        {'appId': APP, 'filtersGroupIds': [c['value'] for c in fgroups]}) if fgroups else []
    group_by = {g.get('filtersGroupId'): g for g in groups or [] if isinstance(g, dict)}
    pctx = f'custom page "{pg_name}"'
    for c in comps:
        ct, cid = c.get('type'), c.get('id')
        mtitle = (c.get('mobile') or {}).get('title')
        if ct == 1:
            rid = c['value']
            rctx = f'{pctx} › chart "{c.get("name")}"'
            sl.add(T_PAGE_CHART, rid, pg_id, 'name', c.get('name'), rctx)
            sl.add(T_PAGE_CHART, rid, pg_id, 'description', c.get('reportDesc'), rctx + ' description')
            chart_label_slots(sl, T_PAGE_CHART, rid, pg_id, info_by.get(rid), rctx)
            sl.add(T_PAGE_CHART, rid, pg_id, 'title', c.get('title'), rctx + ' title row')
            sl.add(T_PAGE_CHART, rid, pg_id, 'mobileTitle', mtitle, rctx + ' mobile title row')
        elif ct == 2:
            cctx = f'{pctx} › rich text'
            sl.add(T_PAGE_CONTENT, cid, pg_id, 'description', c.get('value') if strip_html(c.get('value')) else None,
                   cctx + ' (rich text)')
            sl.add(T_PAGE_CONTENT, cid, pg_id, 'title', c.get('title'), cctx + ' title row')
            sl.add(T_PAGE_CONTENT, cid, pg_id, 'mobileTitle', mtitle, cctx + ' mobile title row')
        elif ct == 4:
            b = c.get('button') or {}
            bctx = f'{pctx} › button group "{b.get("title") or c.get("title")}"'
            sl.add(T_PAGE_BUTTON, cid, pg_id, 'description', b.get('explain'), bctx + ' description')
            sl.add(T_PAGE_BUTTON, cid, pg_id, 'title', b.get('title'), bctx + ' title row')
            sl.add(T_PAGE_BUTTON, cid, pg_id, 'mobileTitle', mtitle, bctx + ' mobile title row')
            for bt in b.get('buttonList') or []:
                sl.add(T_PAGE_BUTTON, cid, pg_id, bt['id'], bt.get('name'), bctx + ' button')
        elif ct == 5:
            vctx = f'{pctx} › embedded view'
            sl.add(T_PAGE_CONTENT, cid, pg_id, 'name', (c.get('config') or {}).get('name'), vctx + ' name')
            sl.add(T_PAGE_CONTENT, cid, pg_id, 'title', c.get('title'), vctx + ' title row')
            sl.add(T_PAGE_CONTENT, cid, pg_id, 'mobileTitle', mtitle, vctx + ' mobile title row')
        elif ct == 6:
            fctx = f'{pctx} › filter group'
            sl.add(T_PAGE_FILTER, cid, pg_id, 'title', c.get('title'), fctx + ' title row')
            sl.add(T_PAGE_FILTER, cid, pg_id, 'mobileTitle', mtitle, fctx + ' mobile title row')
            for f in (group_by.get(c['value']) or {}).get('filters') or []:
                sl.add(T_PAGE_FILTER, cid, pg_id, f.get('filterId') or '', f.get('name'), fctx + ' filter name')
        elif ct == 9:
            cfg = c.get('componentConfig') or {}
            tctx = f'{pctx} › tabs'
            sl.add(T_PAGE_TABS, cid, pg_id, 'name', cfg.get('name'), tctx + ' component name')
            for tb in cfg.get('tabs') or []:
                sl.add(T_PAGE_TABS, cid, pg_id, tb['id'], tb.get('name'), tctx + ' tab')


def export():
    s = session()
    lid = lang_id(s)
    sl = Slots()
    app = s.api_call('HomeApp', 'GetApp', {'appId': APP, 'getSection': True})
    sl.add(T_APP, APP, '', 'name', app.get('name'), 'app name')
    sl.add(T_APP, APP, '', 'description', app.get('description') if strip_html(app.get('description')) else None,
           'app description (rich text)')

    if (app.get('portalConfig') or {}).get('isEnable'):
        portal = (s.api_call('ExternalPortal', 'GetPortalSet', {'appId': APP}) or {}).get('portalSetModel') or {}
        sl.add(T_APP, APP, '', 'portalName', portal.get('customizeName'), 'external portal name')
        sl.add(T_APP, APP, '', 'portalTitle', portal.get('pageTitle'), 'external portal login page title')

    sheets, pages = [], []

    def walk(sections):
        for sec in sections or []:
            sid = sec['appSectionId']
            sl.add(T_SECTION, sid, APP, 'name', sec.get('name'), 'menu section')
            for it in sec.get('workSheetInfo') or []:
                if it.get('type') == 0:
                    sheets.append((it['workSheetId'], it.get('workSheetName'), sid))
                elif it.get('type') == 1:
                    pages.append((it['workSheetId'], it.get('workSheetName'), sid))
                # type 2 is a child section; `walk` reaches it through childSections
            walk(sec.get('childSections'))

    walk(app.get('sections'))

    colls = s.api_call('Worksheet', 'GetCollectionsByAppId', {'appId': APP, 'status': 1}) or {}
    colls = colls.get('data', colls) if isinstance(colls, dict) else colls
    coll_ids = set()
    for c in colls or []:
        coll_ids.add(c['collectionId'])
        sl.add(T_OPTIONSET, c['collectionId'], APP, 'name', c.get('name'), 'option set')
        for o in c.get('options') or []:
            if o.get('isDeleted') or o.get('key') == 'other':
                continue
            sl.add(T_OPTIONSET, c['collectionId'], APP, o['key'], o.get('value'),
                   f'option of option set "{c.get("name")}"')

    def sheet_info(ws_id):
        return s.api_call('Worksheet', 'GetWorksheetInfo',
                          {'worksheetId': ws_id, 'getTemplate': True, 'getViews': True})

    def sheet_extra(ws_id):
        btns = s.api_call('Worksheet', 'GetWorksheetBtns', {'appId': APP, 'worksheetId': ws_id}) or []
        rules = s.api_call('Worksheet', 'GetControlRules', {'worksheetId': ws_id, 'type': 1}) or []
        try:
            charts = s.report_call('report/list', {'appId': ws_id, 'isOwner': 'false', 'pageIndex': -1},
                                   method='GET') or {}
        except Exception as e:  # noqa: BLE001 - reported below, not hidden
            CHART_ERRORS.append((ws_id, str(e)))
            charts = {}
        reports = (charts.get('reports') if isinstance(charts, dict) else charts) or []
        infos = s.report_call('report/getReports', {'reportIds': [r['id'] for r in reports]}) if reports else []
        return btns, rules, reports, infos or []

    ids = [w[0] for w in sheets]
    with ThreadPoolExecutor(8) as ex:
        infos = dict(zip(ids, ex.map(sheet_info, ids)))
        extras = dict(zip(ids, ex.map(sheet_extra, ids)))

    sub_sheets = {}
    for ws_id, ws_name, sid in sheets:
        info = infos[ws_id]
        adv = info.get('advancedSetting') or {}
        ws_name = info.get('name') or ws_name
        ctx = f'worksheet "{ws_name}"'
        sl.add(T_SHEET, ws_id, sid, 'name', ws_name, ctx + ' name')
        sl.add(T_SHEET, ws_id, sid, 'description', info.get('desc') if strip_html(info.get('desc')) else None,
               ctx + ' description (rich text)')
        sl.add(T_SHEET, ws_id, sid, 'formTitle', adv.get('title'), ctx + ' submit form title')
        sl.add(T_SHEET, ws_id, sid, 'formSub', adv.get('sub'), ctx + ' submit button')
        sl.add(T_SHEET, ws_id, sid, 'formContinue', adv.get('continue'), ctx + ' submit-and-continue button')
        try:
            dc = json.loads(adv.get('doubleconfirm') or '{}')
        except ValueError:
            dc = {}
        sl.add(T_SHEET, ws_id, sid, 'confirmMsg', dc.get('confirmMsg'), ctx + ' confirm title')
        sl.add(T_SHEET, ws_id, sid, 'confirmContent', dc.get('confirmContent'), ctx + ' confirm text')
        sl.add(T_SHEET, ws_id, sid, 'sureName', dc.get('sureName'), ctx + ' confirm OK button')
        sl.add(T_SHEET, ws_id, sid, 'cancelName', dc.get('cancelName'), ctx + ' confirm cancel button')
        sl.add(T_SHEET, ws_id, sid, 'recordName', info.get('entityName'), ctx + ' record name (one record)')
        sl.add(T_SHEET, ws_id, sid, 'createBtnName', adv.get('btnname'), ctx + ' create button')
        sl.add(T_SHEET, ws_id, sid, 'defaultTabName', adv.get('deftabname'), ctx + ' default tab name')
        ctrls = (info.get('template') or {}).get('controls') or []
        off = hidden_controls(ctrls)
        for ctrl in ctrls:
            control_slots(sl, ws_id, ws_name, ctrl, coll_ids, hidden=ctrl['controlId'] in off)
            if ctrl.get('type') == 34 and ctrl.get('dataSource'):
                sub_sheets[ctrl['dataSource']] = f'{ws_name} › subtable "{ctrl.get("controlName")}"'
        for v in info.get('views') or []:
            vctx = f'{ws_name} › view "{v.get("name")}" (viewType {v.get("viewType")})'
            sl.add(T_VIEW, v['viewId'], ws_id, 'name', v.get('name'), vctx)
            vadv = v.get('advancedSetting') or {}
            for key in ('detailgroup',) + (('listgroup',) if v.get('viewType') == 0 else ()):
                try:
                    groups = json.loads(vadv.get(key) or '[]')
                except ValueError:
                    groups = []
                for g in groups if isinstance(groups, list) else []:
                    if g.get('name') and g.get('id'):
                        sl.add(T_VIEW, v['viewId'], ws_id, g['id'], g['name'], vctx + ' button group')
        btns, rules, reports, rinfos = extras[ws_id]
        for b in btns:
            badv = b.get('advancedSetting') or {}
            bctx = f'{ws_name} › button "{b.get("name")}"'
            sl.add(T_BUTTON, b['btnId'], ws_id, 'name', b.get('name'), bctx)
            sl.add(T_BUTTON, b['btnId'], ws_id, 'description', b.get('desc'), bctx + ' description')
            sl.add(T_BUTTON, b['btnId'], ws_id, 'completeText', badv.get('tiptext'), bctx + ' message when done')
            sl.add(T_BUTTON, b['btnId'], ws_id, 'confirmMsg', b.get('confirmMsg'), bctx + ' confirm title')
            sl.add(T_BUTTON, b['btnId'], ws_id, 'confirmContent', badv.get('confirmcontent'), bctx + ' confirm text')
            sl.add(T_BUTTON, b['btnId'], ws_id, 'sureName', b.get('sureName'), bctx + ' confirm OK button')
            sl.add(T_BUTTON, b['btnId'], ws_id, 'cancelName', b.get('cancelName'), bctx + ' confirm cancel button')
            sl.add(T_BUTTON, b['btnId'], ws_id, 'remark', badv.get('remarkname'), bctx + ' remark name')
            sl.add(T_BUTTON, b['btnId'], ws_id, 'hintText', badv.get('remarkhint'), bctx + ' remark hint')
            try:
                tpl = (json.loads(badv.get('remarkoptions') or '{}') or {}).get('template') or []
            except ValueError:
                tpl = []
            for i, tp in enumerate(tpl):
                sl.add(T_BUTTON, b['btnId'], ws_id, f'templateName_{i}', tp.get('value') or tp.get('name'),
                       bctx + ' remark template')
        for r in rules:
            if r.get('type') != 1:
                continue
            items = r.get('ruleItems') or []
            sl.add(T_RULE, r['ruleId'], ws_id, 'message', items[0].get('message') if items else None,
                   f'{ws_name} › validation rule "{r.get("name")}" error message')
        rinfo_by = {ri.get('id'): ri for ri in rinfos if isinstance(ri, dict)}
        for rep in reports:
            rctx = f'{ws_name} › chart "{rep.get("name")}"'
            sl.add(T_SHEET_CHART, rep['id'], ws_id, 'name', rep.get('name'), rctx)
            sl.add(T_SHEET_CHART, rep['id'], ws_id, 'description', rep.get('desc'), rctx + ' description')
            chart_label_slots(sl, T_SHEET_CHART, rep['id'], ws_id, rinfo_by.get(rep['id']), rctx)

    # Subtables whose rows live in their own sub-worksheet (worksheet type 2)
    for sub_id, sctx in sub_sheets.items():
        if sub_id in infos:
            continue
        info = sheet_info(sub_id)
        if info.get('type') != 2:
            continue
        ctrls = (info.get('template') or {}).get('controls') or []
        off = hidden_controls(ctrls)
        for ctrl in ctrls:
            control_slots(sl, sub_id, sctx, ctrl, coll_ids, sub=True, hidden=ctrl['controlId'] in off)

    # Custom pages: name and description here; components are saved for `page_slots`
    page_data = {}
    for pg_id, pg_name, sid in pages:
        sl.add(T_PAGE, pg_id, sid, 'name', pg_name, f'custom page "{pg_name}"')
        page_data[pg_id] = s.report_call('/custom/getPage', {'appId': pg_id}, method='GET')
        pg = page_data[pg_id] or {}
        sl.add(T_PAGE, pg_id, sid, 'description', pg.get('desc') if strip_html(pg.get('desc')) else None,
               f'custom page "{pg_name}" description')
        page_slots(s, sl, pg_id, pg_name, pg)

    roles = s.api_call('AppManagement', 'GetRolesWithUsers', {'appId': APP}) or {}
    role_list = roles.get('roles', roles) if isinstance(roles, dict) else roles
    for r in role_list or []:
        sl.add(T_ROLE, r['roleId'], APP, 'name', r.get('name'), 'app role')
        sl.add(T_ROLE, r['roleId'], APP, 'description', r.get('description'), f'role "{r.get("name")}" description')

    flows = s.workflow_call('translator/getProcessTranslatorList', {'apkId': APP, 'all': False}, method='GET') or []

    def flow_nodes(pid):
        return s.workflow_call('translator/getProcessTranslator', {'processId': pid}, method='GET') or {}

    with ThreadPoolExecutor(8) as ex:
        details = list(ex.map(flow_nodes, [f['processId'] for f in flows]))
    for f, d in zip(flows, details):
        pid = f['processId']
        sl.add(T_FLOW, pid, APP, 'name', f.get('name'), 'workflow name')
        for n in d.get('nodes') or []:
            nid, nt = n['nodeId'], n.get('type')
            nctx = f'workflow "{f.get("name")}" › node type {nt}'
            sl.add(T_NODE, nid, pid, 'nodename', n.get('nodeName'), nctx + ' name')
            if nt == 4:
                for k in ('4', '5', '17'):
                    sl.add(T_NODE, nid, pid, f'btnmap_{k}', (n.get('btnMap') or {}).get(k), nctx + ' approval button')
                    sl.add(T_NODE, nid, pid, f'btndescmap_{k}', (n.get('btnDescMap') or {}).get(k),
                           nctx + ' approval button note')
            if nt == 3:
                sl.add(T_NODE, nid, pid, 'btnmap_9', (n.get('btnMap') or {}).get('9'), nctx + ' submit button')
            if nt in (3, 4):
                sl.add(T_NODE, nid, pid, 'explain', n.get('explain'), nctx + ' instructions')
            if nt == 17:
                sl.add(T_NODE, nid, pid, 'title', n.get('title'), nctx + ' card title')
                for b in n.get('buttons') or []:
                    sl.add(T_NODE, nid, pid, f'buttons_{b.get("id")}', b.get('message'), nctx + ' card button')
            if nt in (5, 17, 27):
                sl.add(T_NODE, nid, pid, 'sendmessage', n.get('sendMessage'), nctx + ' message')

    pack = read_pack(s, lid)
    WORK.mkdir(parents=True, exist_ok=True)
    (WORK / 'pages').mkdir(exist_ok=True)
    for pg_id, pg in page_data.items():
        json.dump(pg, open(WORK / 'pages' / f'{pg_id}.json', 'w'), ensure_ascii=False)
    json.dump({'slots': sl.rows, 'flows': details}, open(WORK / 'sources.json', 'w'), ensure_ascii=False)
    json.dump(pack, open(WORK / 'pack_live.json', 'w'), ensure_ascii=False)
    from collections import Counter
    print('slots by type', dict(sorted(Counter(r['t'] for r in sl.rows).items())))
    objs = {(r['t'], r['c'], r['p']) for r in sl.rows}
    print('objects by type', dict(sorted(Counter(o[0] for o in objs).items())))
    print('unique English strings', len({r['en'] for r in sl.rows}))
    print('pack items', len(pack), dict(sorted(Counter(x['type'] for x in pack).items())))
    names = {w[0]: w[1] for w in sheets}
    for ws_id, err in CHART_ERRORS:
        print('CHART LIST FAILED', ws_id, names.get(ws_id), err)


PLACEHOLDER = re.compile(r'\$[^$\s]+\$|\{\{[^}]*\}\}|\{[a-z_]+\}|%\([a-z_]+\)s|%s')
TAG = re.compile(r'<[^>]+>')
ALLOWED_LATIN = {
    'MyInvois', 'LHDN', 'TIN', 'BRN', 'SST', 'MSIC', 'UBL', 'API', 'ID', 'POS', 'FIFO', 'AVCO', 'QR', 'PDF',
    'CSV', 'EAN', 'GS1', 'SKU', 'CRM', 'KPI', 'MYR', 'IBAN', 'SWIFT', 'HAP', 'Odoo', 'TEST', 'QA', 'e', 'x',
}


def load_dict():
    if not DICT.exists():
        return {'strings': {}, 'overrides': {}}
    return json.load(open(DICT, encoding='utf-8'))


def save_dict(d):
    d = {'strings': dict(sorted(d['strings'].items(), key=lambda kv: kv[0].lower())),
         'overrides': dict(sorted(d.get('overrides', {}).items()))}
    text = json.dumps(d, ensure_ascii=False, indent=1) + '\n'
    DICT.write_text(text, encoding='utf-8')


def merge(folder):
    folder = Path(folder)
    idmap = json.load(open(folder / 'idmap.json', encoding='utf-8'))
    got = {}
    for f in sorted(folder.glob('out_*.json')):
        part = json.load(open(f, encoding='utf-8'))
        dup = set(part) & set(got)
        if dup:
            sys.exit(f'{f.name}: ids given twice: {sorted(dup)[:10]}')
        got.update(part)
    missing = sorted(set(idmap) - set(got), key=int)
    extra = sorted(set(got) - set(idmap), key=int)
    if extra:
        sys.exit(f'translations for unknown ids: {extra[:20]}')
    d = load_dict()
    for i, en in idmap.items():
        if i in got:
            zh = got[i].strip()
            if not zh:
                sys.exit(f'id {i} is empty')
            d['strings'][en] = zh
    for en, zh in HAND.items():
        d['strings'][en] = zh
    save_dict(d)
    print(f'{len(got)} translated, {len(missing)} missing, {len(HAND)} by hand, '
          f'{len(d["strings"])} strings in the dictionary')
    if missing:
        print('MISSING ids:', missing[:40])


# Texts with no Latin letters: kept, or converted from Traditional (HAP's default role names
# were stored in Traditional Chinese because the account's language is Traditional).
HAND = {
    '%': '%', '+60 12-345 6789': '+60 12-345 6789', '=': '=', '<=': '<=', '<': '<', '>=': '>=', '>': '>',
    '202201234565': '202201234565', '123-4567-89012345': '123-4567-89012345', '1-30': '1-30', '31-60': '31-60',
    '61-90': '61-90', '91-120': '91-120', '0.00': '0.00', '全部': '全部', '请填写数值': '请填写数值',
    '管理者': '管理员', '營運者': '运营者', '開發者': '开发者', '工作表事件触发': '工作表事件触发',
    '发起节点': '发起节点', '按鈕觸發': '按钮触发', '子流程': '子流程',
}


def traditional_chars(text):
    try:
        from opencc import OpenCC
    except ImportError:
        return None
    simp = OpenCC('t2s').convert(text)
    return sorted({a for a, b in zip(text, simp) if a != b})


def lint():
    d = load_dict()
    problems = []
    for en, zh in d['strings'].items():
        why = []
        if sorted(PLACEHOLDER.findall(en)) != sorted(PLACEHOLDER.findall(zh)):
            why.append('placeholders differ')
        if [t for t in TAG.findall(en)] != [t for t in TAG.findall(zh)]:
            why.append('HTML tags differ')
        trad = traditional_chars(zh)
        if trad:
            why.append('Traditional: ' + ''.join(trad))
        bare = PLACEHOLDER.sub('', TAG.sub('', zh))
        latin = {w for w in re.findall(r'[A-Za-z][A-Za-z0-9]*', bare)}
        leftover = {w for w in latin if w not in ALLOWED_LATIN and w not in en}
        if leftover:
            why.append('Latin words not in the source: ' + ' '.join(sorted(leftover)))
        if re.search(r'[A-Za-z]{3,}', en) and not re.search(r'[\u4e00-\u9fff]', zh) and en == zh \
                and not re.fullmatch(r'[A-Z0-9 /&().+-]+', en):
            why.append('left in English')
        if why:
            problems.append((en, zh, why))
    for en, zh, why in problems:
        print(f'{"; ".join(why)}\n  EN {en[:160]!r}\n  ZH {zh[:160]!r}')
    print(len(problems), 'problems in', len(d['strings']), 'strings')
    return problems


UNSEEN_NAME = re.compile(r'\(Service\)|^ZZ |ZZ obsolete|^TEST\b|^test\b')


def never_seen(r):
    """Texts no user meets: names of workflows and of their steps, hidden fields, service, "ZZ" and TEST objects,
    and texts that are only a placeholder, a figure or a sign. They may stay without a Chinese text."""
    return bool(r['t'] == T_FLOW or (r['t'] == T_NODE and r['k'] == 'nodename') or r.get('hidden')
                or UNSEEN_NAME.search(r['en']) or UNSEEN_NAME.search(r['ctx'])
                or not re.search(r'[A-Za-z\u4e00-\u9fff]', PLACEHOLDER.sub('', TAG.sub('', r['en']))))


def desired_items():
    src = json.load(open(WORK / 'sources.json', encoding='utf-8'))['slots']
    d = load_dict()
    want, missing, unseen = {}, [], []
    first_parent = {}  # an item is found by its id alone, except those in BY_PARENT (id + parent)
    for r in src:
        p = r['p'] if r['t'] in BY_PARENT else first_parent.setdefault((r['t'], r['c']), r['p'])
        key = (r['t'], r['c'], p)
        zh = d['overrides'].get(f"{r['t']}|{r['c']}|{r['k']}") or d['strings'].get(r['en'])
        if zh is None:
            (unseen if never_seen(r) else missing).append(r)
            continue
        want.setdefault(key, {})[r['k']] = zh
    return want, missing, unseen


# Found by id + parent: a field (its worksheet or sub-worksheet), a workflow node (copied workflows share node
# ids, and the app reads a node by its workflow) and a page chart (one chart can sit on two pages).
BY_PARENT = (T_FIELD, T_NODE, T_PAGE_CHART)


def find_item(pack_index, t, c, p):
    if t in BY_PARENT:
        return pack_index.get((t, c, p)) or None
    return pack_index.get((t, c))


def index_pack(pack):
    idx = {}
    for x in pack:
        t, c = x['type'], x['correlationId']
        if t in BY_PARENT:
            idx.setdefault((t, c, x.get('parentId') or ''), x)
        else:
            idx.setdefault((t, c), x)
    return idx


def plan(quiet=False):
    pack = json.load(open(WORK / 'pack_live.json', encoding='utf-8'))
    idx = index_pack(pack)
    want, missing, unseen = desired_items()
    todo = []
    for (t, c, p), data in want.items():
        cur = find_item(idx, t, c, p)
        old = (cur or {}).get('data') or {}
        new = dict(old)
        new.update(data)
        # A worksheet or page that moved to another menu section keeps its old parentId in the pack: EditAppLang
        # does not change it, and the app finds these items by their id alone (seen 27 Dec 2026).
        if new != old:
            todo.append({'id': (cur or {}).get('id'), 'type': t, 'correlationId': c, 'parentId': p,
                         'data': new, 'changed': sorted(k for k in data if old.get(k) != data[k])})
    json.dump(todo, open(WORK / 'plan.json', 'w', encoding='utf-8'), ensure_ascii=False)
    if not quiet:
        from collections import Counter
        print('items to save', len(todo), dict(sorted(Counter(x['type'] for x in todo).items())))
        print('of them new', sum(1 for x in todo if not x['id']))
        print('texts changed', sum(len(x['changed']) for x in todo))
        print('texts with no translation', len(missing), '(left out, users never see them:', len(unseen), ')')
        for r in missing[:30]:
            print('  NO TRANSLATION', r['t'], repr(r['en'][:80]), r['ctx'][:60])
    return todo, missing


def write():
    todo, missing = plan()
    if missing:
        sys.exit('stop: some texts have no translation (see above)')
    if not todo:
        print('nothing to save')
        return
    s = session()
    lid = lang_id(s)
    BACKUPS.mkdir(exist_ok=True)
    stamp = __import__('time').strftime('%Y%m%d-%H%M%S')
    json.dump(read_pack(s, lid), open(BACKUPS / f'applang_zh_hans_{stamp}.json', 'w', encoding='utf-8'),
              ensure_ascii=False)
    errors = []

    def save(it):
        body = {'projectId': ORG, 'appId': APP, 'langId': lid, 'parentId': it['parentId'],
                'correlationId': it['correlationId'], 'type': it['type'], 'data': it['data']}
        if it['id']:
            body['id'] = it['id']
        for attempt in range(3):
            try:
                s.api_call('AppManagement', 'EditAppLang', body, timeout=90)
                return
            except Exception as e:  # noqa: BLE001 - retried, then reported
                last = e
                __import__('time').sleep(2 * (attempt + 1))
        errors.append((it['type'], it['correlationId'], str(last)))

    done = 0
    with ThreadPoolExecutor(3) as ex:
        for _ in ex.map(save, todo):
            done += 1
            if done % 250 == 0:
                print(done, 'saved', flush=True)
    print(done, 'sent;', len(errors), 'failed')
    for e in errors[:20]:
        print('  FAILED', e)
    # Read back: every planned text must be stored.
    pack = read_pack(s, lid)
    json.dump(pack, open(WORK / 'pack_live.json', 'w', encoding='utf-8'), ensure_ascii=False)
    idx = index_pack(pack)
    bad = []
    for it in todo:
        cur = find_item(idx, it['type'], it['correlationId'], it['parentId'])
        got = (cur or {}).get('data') or {}
        diff = [k for k, v in it['data'].items() if got.get(k) != v]
        if diff:
            bad.append((it['type'], it['correlationId'], diff[:5]))
    print('read back:', len(todo) - len(bad), 'items as sent,', len(bad), 'differ')
    for b in bad[:20]:
        print('  DIFFERS', b)
    if bad or errors:
        sys.exit(1)


def check():
    export()
    todo, missing = plan()
    if todo or missing:
        sys.exit(f'not clean: {len(todo)} items would change, {len(missing)} texts untranslated')
    print('clean: every translatable text holds the dictionary translation')


if __name__ == '__main__':
    step = sys.argv[1] if len(sys.argv) > 1 else ''
    steps = {'export': export, 'lint': lint, 'plan': plan, 'write': write, 'check': check}
    if step == 'merge' and len(sys.argv) > 2:
        merge(sys.argv[2])
    elif step in steps:
        steps[step]()
    else:
        sys.exit(__doc__)

"""lane salesr: small helpers for building steps, and a read-only record reader"""
import sys, json, copy; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn, _wf
SYS = '5d39140d381d42d20db0c4da'; PUSH = 17
TR = '6ac303825e337edf2bf1b7b4'; T_STATUS, T_REF, T_SRC, T_POSTED, T_MSG, T_V = '6ac313b75e337edf2bf1ba0a', '6ac313b75e337edf2bf1ba04', '6ac313b75e337edf2bf1ba09', '6ac324270e590eb436fe2e80', '6ac5a7e30e590eb436fe6264', '6b2c837e60452c88e5597933'
T_DONE, T_CANCELLED = {'key': '6b909437-554e-4490-8b79-f6f936c9ce72', 'value': 'Done'}, {'key': 'fce4e631-ad56-4c51-9382-5c75a550a303', 'value': 'Cancelled'}
def ref(n, name, nt, act, cid, label, at=1): return {'nodeId': n, 'nodeName': name, 'nodeType': nt, 'appType': at, 'actionId': act, 'controlId': cid, 'controlName': label, 'sourceType': 0}
def cond(n, name, nt, act, fid, label, ft, cid, vals=(), en=0, at=1): return {'nodeId': n, 'nodeName': name, 'nodeType': nt, 'appType': at, 'actionId': act, 'filedId': fid, 'filedValue': label, 'sourceType': 0, 'filedTypeId': ft, 'enumDefault': en, 'conditionId': cid, 'conditionValues': list(vals)}
def new_sub(wid, finding, lane='salesr'):
    f = Flow.__new__(Flow); f.wid, f.finding, f.lane, f.added, f.replaced = wid, finding, lane, set(), set(); f.info = dict(name=''); f._read(); f.before = {}; return f
def code(f, after, name, inputs, src, test, retries=1):
    n = f.add(after, CODE, name, action='102'); f.set(n, dict(actionId='102', code=src, inputDatas=[dict(name=k, value=v, type=None, nodeId='') for k, v in inputs.items()], maxRetries=retries)); f.results(n, test); f._read(); return n
def branch(f, after, name, paths, move=False):
    """paths: [(name, conditions or None), …]; move: the steps that follow go into the first path"""
    had = set(f.nodes); f.add(after, BRANCH, name, None, extra={'gatewayType': 2, **({'moveType': 1} if move else {})}); p = [r['id'] for r in f.rows if r['id'] not in had and r['type'] == PATH]; g = [r['id'] for r in f.rows if r['id'] not in had and r['type'] == BRANCH][0]
    mp = f.raw['data']['flowNodeMap'] if 'data' in f.raw else f.raw['flowNodeMap']; p = [i for i in mp[g]['flowIds'] if i in p] or p
    for q, (n, c) in zip(p, paths): f.set(q, dict(name=n, conditions=c) if c else dict(name=n))
    f._read(); return g, p
def secs(n=None, fixed='0', key='secs'):
    z = dict(fieldValue='0', fieldNodeId='', fieldNodeType=None, fieldNodeName='', fieldAppType=None, fieldActionId=None, fieldControlId='', fieldControlName='', fieldControlType=None, sourceType=None); x = dict(z, fieldValue=fixed)
    if n: x = dict(fieldValue='', fieldNodeId=n[0], fieldNodeType=14, fieldNodeName=n[1], fieldAppType=12, fieldActionId='102', fieldControlId=key, fieldControlName=key, fieldControlType=6, sourceType=6)
    return dict(actionId='301', numberFieldValue=z, hourFieldValue=z, minuteFieldValue=z, secondFieldValue=x)
def one(f, after, name, ws, conds, typ=SEARCH, cont=True):
    """get a single record: conds(n, name) gives the list of conditions"""
    n = f.add(after, typ, name, action='406', ws=ws); f.set(n, {'appId': ws, 'appType': 1, 'actionId': '406', **({'executeType': 2} if cont else {}), 'sorts': [{'controlId': 'ctime', 'controlType': 16, 'isAsc': True}], 'filters': [{'spliceType': 1, 'conditions': [conds(n, name)]}]}); return n
INITIATOR = {'type': 6, 'entityId': SYS, 'entityName': 'System', 'roleId': 'triggeraid', 'roleTypeId': 0, 'roleName': 'Initiator', 'avatar': '', 'count': 0, 'controlType': 26, 'flowNodeType': 100, 'appType': 100}
def tell(f, after, title, text, who=None):
    a = f.add(after, CC, title); f.set(a, {'appType': 1, 'sendContent': text, 'accounts': who or [INITIATOR], 'showTitle': True})
    b = f.add(a, PUSH, title + ': on the screen'); f.set(b, {'pushType': 7, 'content': text, 'promptType': 3, 'title': title, 'duration': 12, 'accounts': who or [INITIATOR]}); return a, b
# ---- records, read only ----
_M = {}
def meta(ws):
    if ws not in _M: _M[ws] = Sheet(ws).controls
    return _M[ws]
def nice(c, v):
    if v in (None, ''): return ''
    if c['type'] in (9, 10, 11) or c['type'] == 30 and c.get('options'):
        try: return ', '.join({o['key']: o['value'] for o in c.get('options') or []}.get(k, k) for k in json.loads(v))
        except Exception: return v
    if c['type'] in (29, 34, 26, 27, 48) or str(v).startswith('[{'):
        try: return ' ; '.join(str(x.get('name') or x.get('fullname') or x.get('sid') or '') for x in json.loads(v)) if str(v).startswith('[') else v
        except Exception: return v
    return v
def rec(ws, rid, fields=None):
    r = s.api_call('Worksheet', 'GetRowDetail', {'worksheetId': ws_id(ws), 'rowId': rid, 'getType': 1, 'appId': APP, 'getTemplate': False}); r = r.get('data', r); row = json.loads(r.get('rowData') or '{}'); out = {}
    for c in meta(ws):
        if (fields is None and row.get(c['controlId']) not in (None, '')) or (fields and (c['controlName'] in fields or c['controlId'] in fields)): out[c['controlName']] = nice(c, row.get(c['controlId']))
    return out
def rel(ws, rid, field, show):
    """records of a relation: [(rowid, {field: value})]"""
    c = next(c for c in meta(ws) if c['controlName'] == field and c['type'] in (29, 34)); t = c['dataSource']; r = s.api_call('Worksheet', 'GetRowRelationRows', {'worksheetId': ws_id(ws), 'rowId': rid, 'controlId': c['controlId'], 'pageIndex': 1, 'pageSize': 100, 'getWorksheet': False}); r = r.get('data', r); r = r.get('data', r) if isinstance(r, dict) else r
    return [(x['rowid'], {k['controlName']: nice(k, x.get(k['controlId'])) for k in meta(t) if k['controlName'] in show}) for x in r]
def find(ws, word, show, n=20):
    r = s.api_call('Worksheet', 'GetFilterRows', {'worksheetId': ws_id(ws), 'viewId': ws_id(ws), 'appId': APP, 'keyWords': word, 'pageIndex': 1, 'pageSize': n, 'status': 1, 'searchType': 1, 'filterControls': [], 'sortControls': []}); r = r.get('data', r); r = r.get('data', r) if isinstance(r, dict) else r
    return [(x['rowid'], {k['controlName']: nice(k, x.get(k['controlId'])) for k in meta(ws) if k['controlName'] in show}) for x in r]

"""read-only: all records of a worksheet by the worksheet's own id as view (never short).  rows(ws_id, filters=None) -> list of dicts {control id: value}"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *; from fixlib import _ws, _menu
def rows(ws, filters=None, size=200, limit=20000):
    out = []; page = 1
    while True:
        r = s.api_call('Worksheet', 'GetFilterRows', {'worksheetId': ws, 'viewId': ws, 'appId': APP, 'pageSize': size, 'pageIndex': page, 'filterControls': filters or [], 'sortControls': [], 'searchType': 1, 'status': 1, 'getType': 1})
        d = r.get('data', r); l = d.get('data') if isinstance(d, dict) else d; l = l or []; out += l
        if len(l) < size or len(out) >= limit: return out
        page += 1
def rel(v):
    """a relation value -> [(record id, name)]"""
    try: l = json.loads(v) if isinstance(v, str) else v
    except ValueError: return []
    return [(x.get('sid') or x.get('rowid'), x.get('name')) for x in l or [] if isinstance(x, dict)]

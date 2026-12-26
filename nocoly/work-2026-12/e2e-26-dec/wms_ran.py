#!/usr/bin/env python3
"""READ ONLY. Which steps of a workflow ran for one record:  ./wms_ran.py <workflow id> "<since YYYY-MM-DD HH:MM[:SS]>" "<title of the record>"
Prints one JSON line: {"runs": n, "status": …, "steps": [names of the steps of the newest run]}. A message pushed to the screen cannot be seen in the test browser; here it stands as a step that ran."""
import json, sys
from hap_cli.core.session import Session
from hap_cli.core.instance import _history_moment as moment
wf, since, title = sys.argv[1:4]
s = Session.load('nocoly')
r = s.workflow_call('instance/getHistoryList', {'pageIndex': 1, 'pageSize': 50, 'processId': wf, 'startDate': moment(since)}, method='GET')
r = r if isinstance(r, list) else (r.get('data') or r.get('list') or [])
r = [x for x in r if title in (x.get('title') or x.get('entityName') or '')]
out = {'runs': len(r)}
if r:
    d = s.workflow_call('instance/getHistoryDetail', {'instanceId': r[0]['id']}, method='GET'); d = d.get('data', d) if isinstance(d, dict) else d
    w = d.get('works') or []
    out.update(id=r[0]['id'], status={1: 'running', 2: 'done', 3: 'stopped', 4: 'failed', 5: 'waiting'}.get(r[0].get('status'), r[0].get('status')), steps=[(x.get('flowNode') or {}).get('name') or '' for x in w])
print(json.dumps(out, ensure_ascii=False))

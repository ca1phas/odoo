"""the figures of a page and what they count (read-only): ./wmsk_page.py <page id>"""
import json,sys
from hap_cli.core.session import Session
from hap_cli.core import chart as C
s=Session.load('nocoly'); p=sys.argv[1]; APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
L=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/snap/menu.json')); NM={x['id']:x['name'] for x in L if x.get('id')}
d=s.report_call('custom/getPage',{'appId':p},method='GET'); d=d.get('data',d)
tab={x.get('id'):x.get('name') for x in d['components'] if x.get('name')}
for x in d['components']:
    i=x.get('value') or ''; w=x.get('web') or {}; t=x.get('type')
    row=[t,(x.get('name') or w.get('title') or '')[:40],'section',str(x.get('sectionId') or '')[:12],'tab',str(x.get('tabId') or '')[-6:]]
    if t in(1,'analysis') and i:
        try:
            q=C.get_chart(s,i,page_id=p); q=q.get('data',q); f=q.get('filter') or {}
            row+=[q.get('name'),'type',q.get('reportType'),'ws',NM.get(q.get('appId') or q.get('worksheetId'),q.get('appId')),'view',(f.get('viewId') or q.get('viewId') or '')[-6:],'filters',json.dumps([[ (c.get('controlName') or c.get('controlId') or '')[-8:],c.get('filterType'),c.get('values')] for c in f.get('filterControls') or []],ensure_ascii=False)[:260]]
        except Exception as e: row+=[repr(e)[:120]]
    print(' | '.join(str(y) for y in row)[:420])

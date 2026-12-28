#!/usr/bin/env python3
"""./wmsk_find.py <<'JSON' {"id": flow, "why_more": "...", "findings": [ … ]}   adds findings to a flow of wms through ./vd, the earlier ones of the flow are kept"""
import json,subprocess,sys
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; D=json.load(open(f'{R}/verdicts/wms.json')); n=json.load(sys.stdin); f=next(x for x in D['flows'] if x['id']==n['id']); old=[x for x in D['findings'] if x['flow']==n['id']]
have={x['title'] for x in old}; new=[x for x in n['findings'] if x['title'] not in have]
v=dict(id=n['id'],verdict=n.get('verdict') or ('bug' if any(x['kind']=='bug' for x in old+new) else 'partly'),why=f['why']+(' '+n['why_more'] if n.get('why_more') and n['why_more'] not in f['why'] else ''),records=f['records'],not_tested=f['not_tested'],findings=old+new)
r=subprocess.run([f'{R}/vd','wms'],input=json.dumps(v,ensure_ascii=False),capture_output=True,text=True); print((r.stdout+r.stderr)[:900])

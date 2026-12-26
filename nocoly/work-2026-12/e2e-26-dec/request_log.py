#!/usr/bin/env python3
"""The owner's requests of this run: requests.json → nocoly/REQUESTS-2026-12-26.md (GitHub); page/report.py puts the same list on the result page."""
import json,os
R=os.path.dirname(os.path.abspath(__file__)); G='/home/user/odoo/nocoly'; S={'done':'Done','running':'Running','open':'Open'}
d=json.load(open(f'{R}/requests.json',encoding='utf-8')); o=['# What Travis asked for on 26 December 2026, and what came of it','','The same list stands on the private result page. Folders are inside `nocoly/`; the work of the run is in `work-2026-12/e2e-26-dec/`, its state in `RUNLOG.md` there.','','| No. | When | Request | State |','|---|---|---|---|']
o+=[f"| {x['no']} | {x['at']} | {x['title']} | {S[x['state']]} |" for x in d]
for x in d:
    o+=['',f"## {x['no']}. {x['title']}",'',f"*Asked {x['at']}:* \"{x['asked']}\"",'',f"**{S[x['state']]}.** {x['result']}",'','- Where: '+'; '.join(x['where'])]+([f"- Left: {x['left']}"] if x['left'] else [])+([f"\n![{x['caption']}](artifacts/ems-e2e-test/{x['picture']})"] if x.get('picture') else [])
open(f'{G}/REQUESTS-2026-12-26.md','w',encoding='utf-8').write('\n'.join(o)+'\n'); print(len(d),'requests written')

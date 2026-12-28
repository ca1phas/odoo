#!/usr/bin/env python3
"""./wmsk_txt.py <FLOW> <no> <<'JSON' {"do": "...", "expect": "..."} JSON   put the text of a step right in flows/wms.json (own module only)"""
import json,sys,os,tempfile
R=os.path.dirname(os.path.abspath(__file__)); p=f'{R}/flows/wms.json'; raw=open(p,encoding='utf-8').read(); d=json.loads(raw)
same=[k for k in (dict(indent=1,ensure_ascii=False),dict(indent=1,ensure_ascii=False,separators=(',',': '))) if json.dumps(d,**k).strip()==raw.strip()]
if not same: sys.exit('the format of the file is another one')
f=next(x for x in d['flows'] if x['id']==sys.argv[1]); s=next(x for x in f['steps'] if x['no']==int(sys.argv[2])); n=json.load(sys.stdin)
for k,v in n.items():
    if k not in ('do','where','expect'): sys.exit('only do, where, expect')
    s[k]=v
open(p,'w',encoding='utf-8').write(json.dumps(d,**same[0])+('\n' if raw.endswith('\n') else '')); print(sys.argv[1],sys.argv[2],'texts set:',', '.join(n))

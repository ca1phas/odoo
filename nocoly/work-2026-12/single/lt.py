#!/usr/bin/env python3
"""lt.py <Worksheet> <rowid> [regex of field names]  compact change log of one record"""
import sys,json,re,subprocess
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
ws,row=sys.argv[1:3]; rx=re.compile(sys.argv[3] if len(sys.argv)>3 else '.')
r=subprocess.run(['hap','--profile','nocoly','worksheet','record','logs',ws_id(ws),row,'-a',APP,'-n','60','--json'],capture_output=True,text=True)
def sh(v):
    if not v: return '""'
    try:
        o=json.loads(v)
        if isinstance(o,dict) and 'rows' in o: return '+'.join(x.get('name','') for x in json.loads(o['rows'])) or '""'
    except Exception: pass
    return str(v)[:70]
def walk(o):
    if isinstance(o,dict):
        if isinstance(o.get('content'),dict) and 'logData' in o['content']: yield o
        for v in o.values(): yield from walk(v)
    elif isinstance(o,list):
        for v in o: yield from walk(v)
seen={}; w0={}
for x in walk(json.loads(r.stdout)):
    c=x['content']; w0[c.get('uniqueId')]=(x.get('operator') or {}).get('fullname',''); seen[c.get('uniqueId')]=(c.get('_createdAt',''),re.sub('<[^>]*>','',(x.get('operator') or {}).get('fullname','')),c)
for t,w,c in sorted(seen.values(),key=lambda z:z[0]):
    f=[f"{d['name']}: {sh(d.get('oldValue'))} -> {sh(d.get('newValue'))}" for d in c.get('logData') or [] if rx.search(d['name'])]
    wf=re.search(r'workflowedit/(\w+)',w0.get(c.get('uniqueId'),'')); 
    if f: print(t,w,'wf '+wf[1] if wf else '','|','; '.join(f))

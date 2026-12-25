#!/usr/bin/env python3
"""pull.py "<Worksheet>" ... : save every record of the worksheets (read-only) as labelled JSON in fin/data/<name>.json"""
import json,os,sys,concurrent.futures as cf
from hap_cli.core.session import Session
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/ws/'; OUT='/tmp/claude-0/s/904649822862/scratchpad/fin/data/'; os.makedirs(OUT,exist_ok=True)
WS={}
for f in os.listdir(R):
    d=json.load(open(R+f)); WS[d['info']['name']]=(f[:-5],d['info']['template']['controls'])
def nice(c,v):
    if v in (None,''): return ''
    t=c['type']
    try:
        if t in (9,10,11): 
            a=json.loads(v); return ', '.join(next((o['value'] for o in c.get('options') or [] if o['key']==k),k) for k in a)
        if t in (29,34): 
            a=json.loads(v); return [{'id':x.get('sid'),'name':x.get('name')} for x in a] if isinstance(a,list) else v
        if t in (26,27,48): return ', '.join(x.get('fullname','') for x in json.loads(v))
        if t==30:
            if v.startswith('['):
                a=json.loads(v)
                opts={o['key']:o['value'] for o in c.get('options') or []}
                return ', '.join(str(opts.get(x,x) if not isinstance(x,dict) else x.get('name') or x.get('fullname') or x.get('sourcevalue','')) for x in a)
        if t==36: return v=='1'
    except Exception: pass
    return v
def pull(name):
    ws,cs=WS[name]; s=Session.load('nocoly'); out=[];page=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'pageSize':200,'pageIndex':page,'status':1,'filterControls':[],'searchType':1,'getType':1})
        rows=r.get('data') or []
        for x in rows:
            o={'_id':x['rowid'],'_ctime':x.get('ctime')}
            for c in cs:
                k=c['controlName']
                if k in o: k=k+'#'+c['controlId'][-4:]
                o[k]=nice(c,x.get(c['controlId']))
            out.append(o)
        if len(rows)<200: break
        page+=1
    json.dump(out,open(OUT+name.replace('/','_')+'.json','w'),ensure_ascii=False); return name,len(out)
with cf.ThreadPoolExecutor(5) as ex:
    for r in ex.map(pull,sys.argv[1:]): print(r)

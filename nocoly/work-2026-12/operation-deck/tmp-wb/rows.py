#!/usr/local/bin/python3.13
# read-only: all records of worksheets into rows/<name>.json, and which fields are filled:  rows.py [--show] "Work Orders" ...
import json, sys, collections, concurrent.futures as cf
S='/tmp/claude-0/s/904649822862/scratchpad/'; R=S+'deck/tmp-wb/rows/'
menu={m['name']:m['id'] for m in json.load(open(S+'uat/snap/menu.json')) if m['type']==0}
def meta(n): return json.load(open(S+'uat/snap/ws/'+menu[n]+'.json'))['info']['template']['controls']
def fetch(n):
    from hap_cli.core.session import Session
    s=Session.load('nocoly'); out=[]; p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':menu[n],'viewId':menu[n],'pageSize':200,'pageIndex':p,'status':1,'filterControls':[],'searchType':1,'getType':1})
        d=r.get('data') or []; out+=d
        if len(d)<200: break
        p+=1
    json.dump(out,open(R+n.replace('/','_')+'.json','w'),ensure_ascii=False); return n,len(out)
def val(c,v):
    if v in (None,'','[]','{}'): return ''
    t=c['type'] if c['type']!=30 else c.get('sourceControlType')
    try: a=json.loads(v) if isinstance(v,str) and v[:1] in '[{' else v
    except Exception: a=v
    if t in (9,10,11):
        o={x['key']:x['value'] for x in (c.get('options') or (c.get('sourceControl') or {}).get('options') or [])}; return ', '.join(o.get(k,str(k)) for k in (a if isinstance(a,list) else [a]))
    if t in (29,34) or c['type'] in (29,34): return ', '.join(str(x.get('name')) for x in a if isinstance(x,dict)) if isinstance(a,list) else str(a)
    if t in (26,27): return ', '.join(str(x.get('fullname') or x.get('departmentName')) for x in a) if isinstance(a,list) else str(a)
    if t==14: return f'{len(a)} file' if isinstance(a,list) else 'file'
    return str(v).replace('\n',' ')
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if not a.startswith('--')]
    if '--show' not in sys.argv:
        with cf.ThreadPoolExecutor(4) as ex:
            for n,k in ex.map(fetch,names): print(n,k)
    else:
        for n in names:
            rows=json.load(open(R+n.replace('/','_')+'.json')); print('=====',n,len(rows))
            for c in meta(n):
                i=c['controlId']
                if len(i)!=24 or c['type'] in (22,52,10010) or c['controlName'].startswith('ZZ'): continue
                vs=[val(c,r.get(i)) for r in rows]; f=[v for v in vs if v]
                if not f: print(f"  {c['controlName']}: -"); continue
                top=collections.Counter(x[:34] for x in f).most_common(4); print(f"  {c['controlName']}: {len(f)}  "+' | '.join(f'{a} ×{b}' if b>1 else a for a,b in top))

#!/usr/bin/env python3
"""Read records without a browser (read-only).
  ./wmsk_r.py find <Worksheet> <word> [--cols A,B] [--where F=v] [-n 30] [--exact Product]
  ./wmsk_r.py rel <Worksheet> <row> <Table> [--cols A,B]
  ./wmsk_r.py get <Worksheet> <row> [--cols A,B]
  ./wmsk_r.py log <Worksheet> <row> [-n 12]"""
import json, sys, os, re
from hap_cli.core.session import Session
R=os.path.dirname(os.path.abspath(__file__)); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; s=Session.load('nocoly'); M={x.get('name'):x for x in json.load(open(f'{R}/snap/menu.json'))}
a=sys.argv[1:]
def opt(n,d=''):
    if n in a: i=a.index(n); v=a[i+1]; del a[i:i+2]; return v
    return d
cols=[x for x in opt('--cols').split(',') if x]; where=opt('--where'); n=int(opt('-n','40')); exact=opt('--exact')
def wid(x): return M[x]['id'] if x in M else x
_c={}
def ctr(w):
    if w not in _c: _c[w]=json.load(open(f'{R}/snap/ws/{w}.json'))['info']['template']['controls']
    return _c[w]
def fld(w,name):
    m=re.match(r'(.*)#(\d+)$',name); k=int(m[2]) if m else 1; nm=m[1] if m else name
    l=[c for c in ctr(w) if (c['controlName']==nm or c['controlId']==nm) and c['type'] not in (22,52,10010)]
    if not l: sys.exit(f'no field {name}: '+', '.join(sorted(c["controlName"] for c in ctr(w)))[:1500])
    return l[k-1]
def nice(c,v):
    if v in (None,''): return ''
    try: j=json.loads(v) if isinstance(v,str) else v
    except Exception: j=None
    if c['type'] in (9,10,11) or (c['type']==30 and str(v).startswith('["') and c.get('options')): return ', '.join(next((o['value'] for o in c.get('options') or [] if o['key']==k),str(k)) for k in (j or []))
    if c['type'] in (29,34,30) and isinstance(j,list): return ' ; '.join(str(x.get('name') or x.get('fullname') or '?') if isinstance(x,dict) else str(x) for x in j)
    if c['type'] in (26,27,48) and isinstance(j,list): return ', '.join(str(x.get('fullname')) for x in j)
    if c['type']==36: return 'on' if str(v)=='1' else 'off'
    return str(v)
def out(w,r,cs): return ' | '.join([str(r.get('rowid',''))[:36],str(r.get('ctime',''))[5:19]]+[f'{c}={nice(fld(w,c),r.get(fld(w,c)["controlId"]))[:90]}' for c in cs])
def call(act,d): r=s.api_call('Worksheet',act,d); return r
def main():
    cmd=a[0]; w=wid(a[1])
    if cmd=='find':
        fc=[]
        if where:
            f,v=where.split('=',1); c=fld(w,f); o=next((x['key'] for x in c.get('options') or [] if x['value']==v),v); fc=[dict(controlId=c['controlId'],dataType=c['type'],spliceType=1,filterType=24 if c['type']==29 else 2,values=[o],value=o)]
        d=call('GetFilterRows',{'worksheetId':w,'viewId':w,'appId':APP,'searchType':1,'status':1,'pageSize':n,'pageIndex':1,'keyWords':a[2] if len(a)>2 else '','filterControls':fc,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'isGetWorksheet':False}); rows=d.get('data') or []; rows=rows.get('data') if isinstance(rows,dict) else rows
        cs=cols or [next(c['controlName'] for c in ctr(w) if c.get('attribute')==1)]
        if exact: rows=[r for r in rows if nice(fld(w,exact),r.get(fld(w,exact)['controlId']))==a[2]]
        for r in rows: print(out(w,r,cs))
        print(len(rows),'rows')
    if cmd=='rel':
        c=fld(w,a[3]); d=call('GetRowRelationRows',{'worksheetId':w,'appId':APP,'rowId':a[2],'controlId':c['controlId'],'pageIndex':1,'pageSize':200,'getWorksheet':False}); d=d.get('data',d); rows=d.get('data',d) if isinstance(d,dict) else d; t=c['dataSource']
        for r in rows or []: print(out(t,r,cols or [next(x['controlName'] for x in ctr(t) if x.get('attribute')==1)]))
        print(len(rows or []),'rows')
    if cmd=='get':
        d=call('GetRowDetail',{'worksheetId':w,'appId':APP,'rowId':a[2],'getType':1}); d=d.get('data') or d; x=json.loads(d['rowData']); cs=cols or [c['controlName'] for c in ctr(w) if x.get(c['controlId']) not in (None,'','[]')]
        print('\n'.join(f'{c}: {nice(fld(w,c),x.get(fld(w,c)["controlId"]))[:300]}' for c in cs))
    if cmd=='log':
        d=call('GetWorksheetOperationLogs',{'worksheetId':w,'rowId':a[2],'pageIndex':1,'pageSize':n,'objectType':2}); d=d.get('data',d); names={c['controlId']:c['controlName'] for c in ctr(w)}
        for l in d.get('logs') or []:
            for e in (l.get('child') or [l]):
                o=e.get('operatContent') or {}; t=o.get('createTime') or l.get('createTime') or ''; who=(l.get('accountName') or (o.get('createAccountInfo') or {}).get('fullname') or '')
                ch='; '.join(f"{x.get('name') or names.get(x.get('id'),'?')}: {str(x.get('oldText') if x.get('oldText') is not None else x.get('oldValue'))[:60]} → {str(x.get('newText') if x.get('newText') is not None else x.get('newValue'))[:90]}" for x in (o.get('logData') or [])[:12])
                print(t[5:19],who,'|',ch[:600])
main()

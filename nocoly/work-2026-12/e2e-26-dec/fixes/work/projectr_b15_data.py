"""approved requests for time off without a line on the timesheet"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
F=lambda fid,dt,ft,vals=():{'controlId':fid,'dataType':dt,'spliceType':1,'filterType':ft,'values':list(vals),'value':'','dateRange':0,'dateRangeType':0,'isDynamicsource':False,'dynamicSource':[]}
def rows(w,fl):
    o=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'pageSize':500,'pageIndex':p,'status':1,'appId':APP,'filterControls':fl}); d=r.get('data',r); l=d if isinstance(d,list) else d['data']; o+=l
        if len(l)<500: return o
        p+=1
T=Sheet('Time Off'); L=Sheet('6b20095c6833155b66a63998'); st=T.c('Status'); ap=[o['key'] for o in st['options'] if o['value']=='Approved'][0]
hol=[c for c in L.controls if c.get('alias')=='holiday_id'][0]; say('lines on',L.name,'field',hol['controlName'])
A=rows(T,[F(st['controlId'],st['type'],2,[ap])]); X=rows(L,[F(hol['controlId'],29,8)]); n={}
for x in X:
    for e in json.loads(x.get(hol['controlId']) or '[]'): n[e['sid']]=n.get(e['sid'],0)+1
ty,emp,mul=T.c('Time Off Type')['controlId'],T.c('Employee')['controlId'],[c for c in T.controls if c['controlName']=='Multiple Request'][0]['controlId']; nm=lambda v:(json.loads(v or '[]') or [{}])[0].get('name','')
import collections; C=collections.Counter()
for a in A:
    k=(bool(a.get(mul) not in(None,'','[]')),n.get(a['rowid'],0)>0); C[k]+=1
say('approved',len(A),'| (of a multiple request, has lines):',dict(C)); P=T.c('Rest to ask for (Service)')['controlId']
for a in sorted(A,key=lambda a:a['ctime'],reverse=True):
    if not n.get(a['rowid']): say('  ',a['ctime'],'|',nm(a.get(emp))[:34],'|',nm(a.get(ty))[:30],'|',a.get(T.c('Request Start Date')['controlId']),a.get(T.c('Request End Date')['controlId']),'| multiple' if a.get(mul) not in(None,'','[]') else '','|',a['rowid'][:8])

"""einv.py <invoice number> [key=value ...] : read-only. Runs the live code of Send To MyInvois outside the app on the live values of one invoice. Overrides: line codes l_product_class=..., t_reason..."""
import json,sys,subprocess
A=sys.argv[1:]; sys.argv=[sys.argv[0]]; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/fin')
import pull as P
from hap_cli.core.session import Session
s=Session.load('nocoly'); M=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/finb/lock/einv_map.json'))
def rows(name):
    ws,cs=P.WS[name]; out=[];pg=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'pageSize':200,'pageIndex':pg,'status':1,'filterControls':[],'searchType':1,'getType':1}).get('data') or []
        out+=r
        if len(r)<200: return out,{c['controlId']:c for c in cs}
        pg+=1
def val(row,C,cid):
    if cid=='rowid': return row['rowid']
    c=C.get(cid); v=row.get(cid) or ''
    if not c: return v
    if c['type'] in(29,34):
        a=json.loads(v) if v.startswith('[') else []; return a
    v=P.nice(c,v); return '1' if v is True else '0' if v is False else str(v)
I,IC=rows('Invoices'); K,KC=rows('Contacts'); LN,LC=rows('Invoice Lines'); T,TC=rows('Taxes'); CO,CC=rows('Companies')
num=next(m[2] for m in M if m[0]=='number'); inv=next(x for x in I if x.get(num)==A[0])
nmc=lambda C,n:next(k for k,c in C.items() if c['controlName']==n)
kid=lambda row,C,n:(json.loads(row.get(nmc(C,n)) or '[]') or [{}])[0].get('sid')
cust=next((x for x in K if x['rowid']==kid(inv,IC,'Customer / Vendor')),{'rowid':''}); 
co=CO[0]; ck=next((n for n in ('Contact','Company Contact','Partner') if n in [c['controlName'] for c in CC.values()]),None); comp=next(x for x in K if x['rowid']==kid(co,CC,ck))
tin=next(m[2] for m in M if m[0]=='g_tin'); gp=next((x for x in K if x.get(tin)=='EI00000000010'),{'rowid':''})
lk=[k for k,c in LC.items() if c['type']==29 and c['dataSource']==P.WS['Invoices'][0]]
ls=[x for x in LN if any(any(y.get('sid')==inv['rowid'] for y in (json.loads(x.get(k) or '[]') if str(x.get(k) or '').startswith('[') else [])) for k in lk)]
seq=nmc(LC,'Sequence') if 'Sequence' in [c['controlName'] for c in LC.values()] else 'ctime'; ls.sort(key=lambda x:float(x.get(seq) or 0) if seq!='ctime' else x['ctime'])
def full(row,name):
    if not row.get('rowid'): return row
    r=s.api_call('Worksheet','GetRowDetail',{'worksheetId':P.WS[name][0],'rowId':row['rowid'],'getType':1,'appId':'6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9','getTemplate':False}); r=r.get('data') or r
    d=json.loads(r['rowData']); return {**row,**{k:v for k,v in d.items() if v not in (None,'')}}
inv=full(inv,'Invoices'); cust=full(cust,'Contacts'); comp=full(comp,'Contacts'); gp=full(gp,'Contacts'); ls=[full(x,'Invoice Lines') for x in ls]
one={'Get the invoice as it now stands':(inv,IC),"Get the company's contact":(comp,KC),'Get the customer':(cust,KC),'Get the General Public':(gp,KC)}
txt=lambda v:', '.join(x['name'] for x in v) if isinstance(v,list) else v
inp={'mode':''}
for k,n,c in M:
    if n in one: inp[k]=txt(val(*one[n],c))
    elif n in('Its lines','Its lines, from the end'):
        r=ls if n=='Its lines' else ls[::-1]
        if 'tax_ids' in k: inp[k]=json.dumps([v if isinstance(v,str) else json.dumps([y.get('sid') for y in v]) for v in (val(x,LC,c) for x in r)])
        else: inp[k]=json.dumps([txt(val(x,LC,c)) for x in r])
    elif n=='Every tax': inp[k]=json.dumps([txt(val(x,TC,c)) for x in T])
    elif n=='How many lines it has': inp[k]=str(len(ls))
    elif n: inp[k]=''
    else: inp[k]=c
for o in A[1:]:
    k,v=o.split('=',1); inp[k]=v
json.dump(inp,open('lock/in.json','w'),ensure_ascii=False,indent=0)
js="const r=require('./lock/einv_code.js')(require('./lock/in.json'));let d={};try{d=JSON.parse(r.document);}catch(e){}const s=JSON.stringify(d);console.log(JSON.stringify({ok:r.ok,errors:r.errors,type:r.type_code,no:r.code_number,name:r.type_name,payable:(s.match(/\"PayableAmount\":\\[\\{\"_\":([\\d.]+)/)||[])[1],lines:r.lines},null,1).replace(/\\\\n/g,'\\n'))"
print('lines',inp['l_label'],'| classes',inp['l_class'],inp['l_product_class'],'| buyer',inp['b_name'],inp['b_tin'],inp['b_id_number'],inp['b_state'],inp['b_country'],'| totals',inp['untaxed'],inp['tax'],inp['total'],'| public',inp['g_name'])
print(subprocess.run(['node','-e',js],capture_output=True,text=True).stdout[:2500])

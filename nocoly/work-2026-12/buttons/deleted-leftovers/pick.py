import sys,json,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
nm=lambda v:', '.join(x.get('name','') for x in json.loads(v)) if v and str(v).startswith('[{') else v
def rows(n,kw,k=60):
    S_=Sheet(n,'LOOK','dates'); r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':S_.id,'appId':APP,'viewId':S_.id,'pageIndex':1,'pageSize':k,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'filterControls':[],'keyWords':kw}); d=r.get('data',r); d=(d.get('data') if isinstance(d,dict) else d) or []; op={o['key']:o['value'] for c in S_.controls for o in c.get('options') or []}
    N={c['controlId']:c['controlName'] for c in S_.controls if c['type'] not in(22,52)}
    return [{'_id':x['rowid'],**{N[a]:(nm(b) if str(b).startswith('[{') else '/'.join(op.get(q,q) for q in json.loads(b)) if str(b).startswith('["') else b) for a,b in x.items() if a in N and b not in(None,'','[]')}} for x in d]
def show(t,l,ks): print('##',t); [print('  ',r['_id'],{k:str(r.get(k))[:40] for k in ks if r.get(k) not in(None,'')}) for r in l]
jobs={'po':lambda:rows('Purchase Orders','TEST UAT',150),'reo':lambda:rows('Reordering Rules','TEST UAT',150),'bank':lambda:rows('Bank Transactions','',150),'veh':lambda:rows('Vehicles','TEST',40)}
with cf.ThreadPoolExecutor(4) as ex: R={k:f.result() for k,f in {k:ex.submit(v) for k,v in jobs.items()}.items()}
print({k:len(v) for k,v in R.items()}); print('po keys',[k for k in R['po'][0] if 'ill' in k or 'tatus' in k or 'tate' in k][:12]) if R['po'] else 0
show('purchase orders to bill',[r for r in R['po'] if 'Waiting' in str(r.get('Billing Status'))][:6],['Order Reference','Vendor','Status','Billing Status','Receipt Status','Total'])
print('reo keys',list(R['reo'][0])[:26] if R['reo'] else 0); show('rules',[r for r in R['reo'] if str(r.get('Active'))=='1'][:12],['Name','Product','Location','To Order','Min Quantity','Max Quantity','Route','Trigger'])
print('bank keys',list(R['bank'][0])[:24]); show('bank',[r for r in R['bank'] if 'TEST UAT' in json.dumps(r,ensure_ascii=False)][:12],['Journal','Label','Amount','State','Status','Validated','Date'])
show('vehicles',R['veh'][:6],['Name','Vehicle','License Plate','Driver'])

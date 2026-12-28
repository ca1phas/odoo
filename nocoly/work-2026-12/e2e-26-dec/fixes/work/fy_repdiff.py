from fy_lib import *
RO=ws_id('Repair Orders'); R=json.load(open(f'{FIX}/work/fy/reps.json'))[5]; by={c['controlId']:c for c in ctr(RO)}
def rd():
    r=tries(s.api_call,'Worksheet','GetRowDetail',{'worksheetId':RO,'appId':APP,'rowId':R[0],'getType':1}); d=r.get('data') or r; x=json.loads(d['rowData']); x['_u']=d.get('updateTime'); return x
a=rd(); press(RO,'Cancel Repair',R[0]); t0=time.time(); last=a
while time.time()-t0<16:
    b=rd(); ch=[k for k in set(a)|set(b) if last.get(k)!=b.get(k)]
    if ch: print(f'+{time.time()-t0:.1f}s',[(by[k]['controlName'],by[k].get('fieldPermission'),by[k]['type'],str(last.get(k))[:40],'->',str(b.get(k))[:60]) if k in by else (k,str(b.get(k))[:30]) for k in ch]); last=b
    time.sleep(.6)

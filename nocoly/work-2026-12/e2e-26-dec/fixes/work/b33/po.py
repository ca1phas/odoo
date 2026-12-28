from who import *; from hist2 import runs
PL='6b1fa8ada62994a5e39a2c66'; PF=fields(PL); OR=next(k for k,c in PF.items() if c['controlName']=='Order Reference' and c['type']==29); QT=next(k for k,c in PF.items() if c['controlName']=='Quantity' and c['type']==6); MF=fields(MOVES); ML=next(k for k,c in MF.items() if c['controlName']=='Purchase Order Lines' and c['type']==29)
po=json.load(open('state.json'))['po']; d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':'6b1fa8816833155b66a6260a','rowId':po,'getType':1,'appId':'6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9','getTemplate':False}); r=json.loads(d.get('data',d)['rowData']); num=r.get('6b1fa881a62994a5e39a2c20')
ln=sorted(rows(PL,[rel(OR,po)]),key=lambda x:x['ctime']); out=[]; tot=0
for i,x in enumerate(ln):
    m=[y for y in rows(MOVES,[rel(ML,x['rowid'])]) if 'fce4e631' not in str(y.get(ST))]; q=float(x.get(QT) or 0); dm=sum(float(y.get(DEM) or 0) for y in m); tot+=dm
    if abs(q-dm)>1e-6 or len(m)>1: out.append((i+1,q,dm,len(m)))
print(num,'lines',len(ln),'ordered',sum(float(x.get(QT) or 0) for x in ln),'in operations',tot,'| lines that differ (no., ordered, in operations, how many)',out[:6],'| still marked',repr(r.get('6b2a9de960452c88e555ad70')),repr(r.get('6b2a9de960452c88e555ad71')))
for w,n in (('6b1fcb097550ca82e61c1ab7','makes the receipt'),('6b2a9e29f628c04aa3aee1be','follows the lines')): print('  ',n,[(x['createDate'][11:],(x.get('completeDate') or '')[11:],x['status']) for x in runs(w,pages=1) if x.get('title')==num])

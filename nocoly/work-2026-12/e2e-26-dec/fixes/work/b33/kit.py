from q import *
BOM='6b200b77050e3b2a11d0d347'; F=fields(BOM); T=next(k for k,c in F.items() if c['controlName']=='BoM Type'); K=next(o['key'] for o in F[T]['options'] if o['value']=='Kit'); PR=next(k for k,c in F.items() if c['controlName']=='Product' and c['type']==29); AC=next(k for k,c in F.items() if c['controlName']=='Active')
V='6aa90c161204328eb1af1b82'; VF=fields(V); VT='6aa90c7d4a22ad87b728e9f0'; ti=next(k for k,c in VF.items() if c.get('attribute')==1); out=''
for b in reversed(rows(BOM,[{'controlId':T,'dataType':11,'spliceType':1,'filterType':2,'values':[K]}])):
    p=json.loads(b.get(PR) or '[]')
    if str(b.get(AC))=='1' and p and str(p[0].get('name')).startswith('TEST 26DEC'):
        v=rows(V,[rel(VT,p[0]['sid'])])
        if len(v)==1: out=v[0].get(ti) or p[0]['name']; break
d=json.load(open('state.json')); d['kitName']=out; json.dump(d,open('state.json','w')); print('kit:',out)

"""my verdict file: python3 -c "import v; v.flow(...); v.find(...)" keeps verdicts/hr.json up to date"""
import json,os
P='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/hr.json'
D=json.load(open(P)) if os.path.exists(P) else {'module':'hr','flows':[],'findings':[],'noticed':[]}
def save(): json.dump(D,open(P,'w'),ensure_ascii=False,indent=1); print(len(D['flows']),'flows',len(D['findings']),'findings',len(D['noticed']),'noticed')
def flow(id,verdict,why,records):
    D['flows']=[f for f in D['flows'] if f['id']!=id]+[dict(id=id,verdict=verdict,why=why,records=records)]; D['flows'].sort(key=lambda f:f['id'])
def find(id,**k):
    D['findings']=[f for f in D['findings'] if f['id']!=id]+[dict(id=id,**k)]; D['findings'].sort(key=lambda f:(f['id'][3],int(f['id'][4:])))
def note(t):
    if t not in D['noticed']: D['noticed'].append(t)

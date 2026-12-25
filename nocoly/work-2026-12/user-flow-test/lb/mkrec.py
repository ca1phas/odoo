"""python3 lb/mkrec.py <label from> <label to>   draft receipts in the two-step test warehouse URY, 1 to 3 products each"""
import sys,concurrent.futures as cf
from lib import *
OT='623db08e-e108-42df-a283-a20cd5f8f38a'; CT='4b9b6d87-4e05-42ed-9a56-a77b985d34e3'; VEN='d5fc02a4-f9c3-4583-87af-2c1f4d67da0e'; INP='d4c23304-f389-47a6-9a5f-6fa455188c9a'
def find(ws,word,title):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'searchType':1,'status':1,'pageSize':20,'pageIndex':1,'keyWords':word,'filterControls':[],'sortControls':[],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); d=d if isinstance(d,list) else d.get('data'); return d
PV=ws_id('Product Variants'); w=Sheet('Product Variants'); tc=[c for c in w.controls if c.get('attribute')==1][0]['controlId']
P={}
for n in ('TEST UAT WMS2V Jar','TEST UAT WMS2V Lid','TEST UAT WMS2V Keg'):
    x=[r for r in find(PV,n,tc) if r.get(tc)==n]; P[n]=x[0]['rowid']
UN='1c6ae984-a3ca-4721-be6f-e04481d8310c'
def cli(ws,fields):
    a=['hap','--profile','nocoly','--json','worksheet','record','create',ws,'-a',APP,'--fields-json',json.dumps(fields),'--ignore-rules']
    r=subprocess.run(a,capture_output=True,text=True)
    if r.returncode: raise RuntimeError(r.stderr[-300:]+r.stdout[-200:])
    d=json.loads(r.stdout); d=d.get('data',d); return d.get('rowid') or d.get('rowId') or d
def one(k):
    lab=f'TEST UAT WMSL q{k:02d}'; n=[1,1,2,1,3,2][k%6]
    t=cli(TR,[{'id':'6ac3275b896787ba36304b44','value':[OT]},{'id':'6ac313b75e337edf2bf1ba05','value':[CT]},{'id':'6ac3275b896787ba36304b3e','value':[VEN]},{'id':'6ac3275b896787ba36304b3c','value':[INP]},{'id':SRC,'value':lab}])
    for i,nm in enumerate(list(P)[:n]): cli(SM,[{'id':'6ac327555e337edf2bf1bf5c','value':[t]},{'id':'6ac327555e337edf2bf1bf62','value':[P[nm]]},{'id':'6ac322a60e590eb436fe2d92','value':2+i},{'id':'6ac327555e337edf2bf1bf66','value':[UN]},{'id':'6ac327555e337edf2bf1bf4c','value':[VEN]},{'id':'6ac327555e337edf2bf1bf48','value':[INP]}])
    return lab,t,n
SRC=[c['controlId'] for c in Sheet('Transfer').controls if c['controlName']=='Source Document'][0]
if __name__=='__main__':
    a,b=int(sys.argv[1]),int(sys.argv[2])
    with cf.ThreadPoolExecutor(6) as ex: R=list(ex.map(one,range(a,b+1)))
    old=json.load(open('lb/recs.json')) if os.path.exists('lb/recs.json') else []; json.dump(old+R,open('lb/recs.json','w'),indent=0)
    for r in R: print(*r)

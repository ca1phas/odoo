"""Read-only: every record's id, creation, last change and who made it, for all worksheets.  baseline.py <out.json>"""
import json,sys,os,time,concurrent.futures as cf
from hap_cli.core.session import Session
R=os.path.dirname(os.path.abspath(__file__)); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; s=Session.load('nocoly')
menu=[r for r in json.load(open(f'{R}/snap/menu.json')) if r['type']==0]; title={}
for r in menu:
    cs=json.load(open(f"{R}/snap/ws/{r['id']}.json"))['info']['template']['controls']; title[r['id']]=next((c['controlId'] for c in cs if c.get('attribute')==1),None)
def who(v):
    if isinstance(v,dict): return v.get('fullname') or v.get('accountId') or ''
    try: v=json.loads(v); v=v[0] if isinstance(v,list) and v else v; return (v or {}).get('fullname') or (v or {}).get('accountId') or ''
    except Exception: return str(v or '')[:40]
def page(ws,n,size=500):
    for k in range(5):
        try:
            d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'searchType':1,'status':1,'pageSize':size,'pageIndex':n,'isGetWorksheet':False,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':[]})
            d=d.get('data',d) if isinstance(d,dict) and 'count' not in d else d; return d
        except Exception as e: err=e; time.sleep(1+k)
    raise err
def one(r):
    out={}; n=1
    while True:
        d=page(r['id'],n); rows=d.get('data') or []
        for x in rows: out[x['rowid']]=[x.get('ctime'),x.get('utime'),who(x.get('caid')),who(x.get('uaid')),str(x.get(title[r['id']]) or '')[:80]]
        if len(rows)<500: return r['name'],out
        n+=1
t=time.time()
with cf.ThreadPoolExecutor(10) as ex: res=dict(ex.map(one,menu))
json.dump({'at':time.strftime('%Y-%m-%d %H:%M:%S',time.gmtime(time.time()+8*3600)),'ws':res},open(sys.argv[1],'w'),ensure_ascii=False)
print('worksheets',len(res),'records',sum(map(len,res.values())),round(time.time()-t),'s'); big=sorted(res.items(),key=lambda x:-len(x[1]))[:6]; print([(k,len(v)) for k,v in big]); print(list(res['Leads'].values())[-1])

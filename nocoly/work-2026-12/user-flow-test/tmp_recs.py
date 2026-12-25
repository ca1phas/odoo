import json
from hap_cli.core.session import Session
s=Session.load('nocoly'); menu={r['name']:r['id'] for r in json.load(open('snap/menu.json')) if r['type']==0}
def nm(c,v):
    if not v: return ''
    if c['type'] in (9,10,11): return ','.join(o['value'] for o in c['options'] if o['key'] in v)
    if c['type'] in (29,34):
        try: return ';'.join(x['name'] for x in json.loads(v))
        except Exception: return str(v)[:30]
    return str(v)[:70]
def who(x,k='caid'):
    v=x.get(k)
    try: v=json.loads(v) if isinstance(v,str) else v; v=v[0] if isinstance(v,list) else v; return v.get('fullname')
    except Exception: return str(v)[:30]
def rows(name,kw='',size=20,sort='ctime'):
    ws=menu[name]; ctr=json.load(open(f'snap/ws/{ws}.json'))['info']['template']['controls']
    d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':'6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9','searchType':1,'status':1,'pageSize':size,'pageIndex':1,'isGetWorksheet':False,'keyWords':kw,'filterControls':[],'sortControls':[{'controlId':sort,'datatype':16,'isAsc':False}]}); d=d.get('data',d); return ctr,(d.get('data') if isinstance(d,dict) else d)
def show(name,kw='',size=20,win=None,words=None,most=8):
    ctr,r=rows(name,kw,size); t=next(c for c in ctr if c.get('attribute')==1); n=0
    for x in r:
        if win and not (win[0]<=x['ctime']<=win[1]): continue
        n+=1
        if n>most: break
        f={c['controlName']:nm(c,x.get(c['controlId'])) for c in ctr if x.get(c['controlId']) and (words is None or c['controlName'] in words)}
        print(name,'|',nm(t,x.get(t['controlId'])),'| made',x['ctime'],who(x),'| last',x['utime'],who(x,'uaid') if 'uaid' in x else '','|',json.dumps({k:v for k,v in f.items() if v},ensure_ascii=False)[:420])
if __name__=='__main__':
    show('Stock','BAL/02768',words=['Product','Location','Lot/Serial Number','Quantity','On Hand','Count','Counted','Recorded Count Quantity'])
    show('Batch Transfers','BATCH/00092',words=['Status','Transfers','Responsible','Operation Result'])
    show('Transfer','WH/IN/03100',words=['Status','Source Document','Contact','Operation Type'])
    show('Transfer','WH/OUT/03143',words=['Status','Source Document','Contact','Operation Type'])
    show('Orders','S00810',words=['Status','Customer','Salesperson'])
    show('Stock Move Lines','SML/07770',words=['Product','Status','Transfer','Quantity'])
    show('Payments','',100,('2026-12-25 02:30','2026-12-25 02:37'),['Status','Amount','Customer/Vendor','Journal','Memo'])
    show('Invoices','',100,('2026-12-25 04:25','2026-12-25 04:41'),['Status','Partner','Vendor Bill','Source Document','Type','Origin'])
    show('Tasks','TEST SV',10,None,['Project','Projects','Status','Stage','Customer'],4)

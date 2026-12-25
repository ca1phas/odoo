"""Every stock balance against the lines that make it up (read only): posted in, posted out, reserved out.   python3 balances.py [json file]"""
import sys,json,collections,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
L=Sheet('Stock Move Lines','LOOK','dates'); B=Sheet('Stock','LOOK','dates'); LC={c['controlName']:c['controlId'] for c in L.controls if c['type'] not in(22,52)}; BC={c['controlName']:c['controlId'] for c in B.controls if c['type'] not in(22,52)}
POST,RES='6ac5a81f0e590eb436fe627f','6ac5a81f0e590eb436fe6280'
def page(sh,p):
    for k in range(4):
        try: q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':sh.id,'appId':APP,'viewId':sh.id,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':[],'keyWords':''}); d=q.get('data',q); return (d.get('data') if isinstance(d,dict) else d) or [],(q.get('count') or (d.get('count') if isinstance(d,dict) else 0) or 0)
        except Exception as e: err=e; time.sleep(1+k)
    raise err
def every(sh):
    a,n=page(sh,1); P=(n+199)//200
    with cf.ThreadPoolExecutor(6) as ex: R=list(ex.map(lambda p:page(sh,p)[0],range(2,P+1)))
    out={x['rowid']:x for l in [a]+R for x in l}; return list(out.values()),n
sid=lambda v:json.loads(v)[0]['sid'] if v and str(v).startswith('[{') else ''
num=lambda v:float(v) if v not in(None,'') else 0.0
t=time.time(); lines,nl=every(L); bal,nb=every(B); print(len(lines),'of',nl,'lines,',len(bal),'of',nb,'balances',round(time.time()-t),'s')
I,O,R=collections.Counter(),collections.Counter(),collections.Counter()
for x in lines:
    a,b=sid(x.get(LC['Source Stock Balance'])),sid(x.get(LC['Destination Stock Balance'])); I[b]+=num(x.get(POST)); O[a]+=num(x.get(POST)); R[a]+=num(x.get(RES))
bad=[]
for x in bal:
    i=x['rowid']; w=[(n,num(x.get(BC[n])),round(v,4)) for n,v in (('Incoming Posted Quantity',I[i]),('Outgoing Posted Quantity',O[i]),('Outgoing Reserved Quantity',R[i])) if abs(num(x.get(BC[n]))-v)>1e-4]
    if w: bad.append(dict(id=i,ref=x.get(BC['Balance Reference']),path=x.get(BC['Location Path']),product=(json.loads(x[BC['Product']])[0]['name'] if str(x.get(BC['Product'])).startswith('[{') else ''),lot=(json.loads(x[BC['Lot/Serial Number']])[0]['name'] if str(x.get(BC['Lot/Serial Number'])).startswith('[{') else ''),wrong=w,changed=x.get('utime')))
print(len(bad),'balances differ from their lines'); [print('  ',b['ref'],b['path'],'|',b['product'][:34],'|',b['lot'],'|',b['wrong'],b['changed']) for b in bad[:40]]
if len(sys.argv)>1: json.dump(bad,open(sys.argv[1],'w'),ensure_ascii=False)

import json,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core.instance import _history_moment as moment
s=Session.load('nocoly'); W=json.load(open('snap/wfindex.json'))
want=['6b2d1faef628c04aa3768639','6b2d3483becccd95cf5afdfe','6b2d34af12f6a86bc617f7f3','6b2d3e06fde3866cd863b604','6b2d553cbecccd95cf6364c6','6b2d5cc6ffa867db911bd0b4','6b2d6630becccd95cf6a203c','6b2d6dcbfde3866cd86bca1b','6b2d6f5ffde3866cd86dbf30','6b2d74b9fde3866cd86e1c13','6b2d74bd31bdf1e3a6a85c1e','6b2d8336becccd95cf73b71e']
names={'Manufacturing - Goods that are made get what they cost','Order Lines: price from the pricelist','Stock availability: one line','Apply','Validate',"Tasks: a task made without the form gets the form's defaults",'Expenses: the expense follows its payments','Inventory - Sales Order creates Delivery','Inventory - allocate stock','Purchase - Match a bill with its order'}
def one(w):
    r=s.workflow_call('instance/getHistoryList',{'pageIndex':1,'pageSize':50,'processId':w['id'],'startDate':moment('2026-12-24 17:05'),'status':4},method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or []); return [(w,x) for x in r if x.get('id') in want]
with cf.ThreadPoolExecutor(8) as ex: R=[x for y in ex.map(one,[w for w in W if w['name'] in names]) for x in y]
first=True
for w,x in sorted(R,key=lambda t:t[1]['createDate']):
    if first: print({k:(str(v)[:90]) for k,v in x.items()}); first=False
    print(x['createDate'],w['ws'],'›',w['name'],'| id',w['id'],'| by',(x.get('createAccount') or {}).get('fullName') or (x.get('createAccount') or {}).get('fullname'),'|',x.get('entityName'),x.get('title'),'| src',x.get('sourceId') or x.get('entityId'))

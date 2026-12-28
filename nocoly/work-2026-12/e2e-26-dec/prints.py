#!/usr/bin/env python3
"""Every print template of EMS, read only → health/prints.json"""
import json,concurrent.futures as cf,time
from hap_cli.core.session import Session
s=Session.load('nocoly'); W=[x for x in json.load(open('snap/menu.json')) if x['type']==0]
def one(w):
    for k in range(4):
        try: r=s.api_call('Worksheet','GetPrintList',{'worksheetId':w['id'],'viewId':''}); r=r.get('data',r) if isinstance(r,dict) else r; return w,r or []
        except Exception as e: err=e; time.sleep(.6*(k+1))
    return w,[{'name':'?? '+repr(err)[:90]}]
with cf.ThreadPoolExecutor(16) as ex: R=[x for x in ex.map(one,W) if x[1]]
json.dump([dict(ws=w['name'],wsId=w['id'],prints=p) for w,p in R],open('health/prints.json','w'),ensure_ascii=False,indent=1)
print(sum(len(p) for _,p in R),'templates on',len(R),'worksheets'); 
for w,p in R:
    for x in p: print(w['name'],'|',x.get('name'),'| type',x.get('type'),'| range',x.get('range'),'| off' if x.get('disabled') else '','|',x.get('createTime','')[:10],x.get('updateTime','')[:10] if x.get('updateTime') else '',(x.get('creatorAccount') or {}).get('fullname','') if isinstance(x.get('creatorAccount'),dict) else '','|',x.get('id'),x.get('formId') or '')

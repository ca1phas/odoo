# read-only: the buttons of every worksheet now
from hap_cli.core.session import Session
import json,concurrent.futures as cf
from rm import *
APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
def one(m):
    s=Session.load('nocoly')
    for k in range(3):
        try: return m['id'],s.api_call('Worksheet','GetWorksheetBtns',{'appId':APP,'worksheetId':m['id'],'viewId':'','rowId':''})
        except Exception as e: err=str(e)
    return m['id'],err
with cf.ThreadPoolExecutor(8) as ex: d=dict(ex.map(one,[m for m in menu if m['type']==0]))
json.dump(d,open('btnnow.json','w'),ensure_ascii=False)
x=[v for v in d.values() if isinstance(v,list) and v]; print(len(d),sum(map(len,x)),[k for k,v in d.items() if isinstance(v,str)][:5],{k:str(v)[:60] for k,v in x[0][0].items()})

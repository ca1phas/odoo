import json,collections,concurrent.futures as cf,sys
from hap_cli.core.session import Session
from hap_cli.core import worksheet as W
s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
M=json.load(open('roles_live.json')); T0=1798128000; new=lambda i: len(str(i))==24 and int(str(i)[:8],16)>=T0
sheets={sh['sheetId']:sh['sheetName'] for sh in M['Member']['sheets']}
def btn(i):
    try: return i,W.get_buttons(s,i)
    except TypeError: return i,W.get_buttons(s,i,app_id=APP)
    except Exception as e: return i,str(e)
with cf.ThreadPoolExecutor(6) as ex: B=dict(ex.map(btn,sheets))
json.dump({'sheets':sheets,'buttons':B},open('buttons_live.json','w'),ensure_ascii=False)
bad=[sheets[i] for i,v in B.items() if isinstance(v,str)]; print('lists',len(B),'not read',bad[:5]); x=next(v for v in B.values() if not isinstance(v,str) and v); print(type(x), (x[0] if isinstance(x,list) else list(x)) and list((x if isinstance(x,list) else x.get('data',[]))[0])[:60])

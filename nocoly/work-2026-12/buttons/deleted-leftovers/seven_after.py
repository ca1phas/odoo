"""afterwards: all buttons and the views of the six worksheets against the copies, the workflows switched on or off, all live workflows"""
import sys,json,time,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from btnlib import *
from fixlib import _wf
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/seven_before/'; B0=json.load(open(D+'all-buttons.json')); V0=json.load(open(D+'views-of-the-six.json'))
def get(i):
    for k in range(4):
        try: return i,buttons(i)
        except Exception as e: err=e; time.sleep(.5*(k+1))
    raise err
with cf.ThreadPoolExecutor(10) as ex: B1=dict(ex.map(get,B0))
a={b['btnId']:(i,b) for i,l in B0.items() for b in l}; z={b['btnId']:(i,b) for i,l in B1.items() for b in l}
print(len(a),'buttons before,',len(z),'now; gone',[a[k][1]['name'] for k in a if k not in z],'| new',[z[k][1]['name'] for k in z if k not in a],'| changed',[(z[k][1]['name'],same(a[k][1],z[k][1])) for k in a if k in z and same(a[k][1],z[k][1])])
for n,l in V0.items():
    now_={v['viewId']:v for v in Sheet(n,'LOOK','dates').views()}; ch=[]
    for v in l:
        w=now_.get(v['viewId']); x=[k for k in set(v)|set(w or {}) if k not in('advancedSetting','lastModified','updateTime') and v.get(k)!=(w or {}).get(k)]; y=[k for k in set(v['advancedSetting'])|set((w or {}).get('advancedSetting') or {}) if v['advancedSetting'].get(k)!=w['advancedSetting'].get(k)]; ch+=[(v['name'],x+y)] if x or y else []
    print('views of',n,len(l),'| changed',ch or 'none')
F0={x['id']:x for x in json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/wf_now.json'))}; L=_wf.get_process_list(s,APP,page_size=5000); L=L if isinstance(L,list) else L['data']; F1={x['id']:x for x in L}
print(len(F0),'workflows before,',len(F1),'now; gone',[F0[i]['name'] for i in F0 if i not in F1],'| new',[F1[i]['name'] for i in F1 if i not in F0],'| switched',[(F1[i]['name'],F1[i]['enabled']) for i in F1 if i in F0 and bool(F0[i]['enabled'])!=bool(F1[i]['enabled'])])

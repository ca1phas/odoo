#!/usr/bin/env python3
"""The display of dates: DD/MM/YYYY and DD/MM/YYYY hh:mm:ss AM/PM, in English.   set.py plan | do <worksheet names, | between, or all> | check
   Only showformat, showtype and hour12 of Date (15) and Date & Time (16) fields; one save per worksheet, pinned to the version that was read; backups in uat/fixes/backup."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
OWN={'TEST PT formulas'}
def kind(c): return c['type'] if c['type'] in(15,16) else c.get('enumDefault2') if c['type']==37 and c.get('enumDefault2') in(15,16) else 0    # 37: a roll-up that gives a date; look-ups follow their source
def want(c):
    a=c.get('advancedSetting') or {}; st=str(a.get('showtype') or '')
    if kind(c)==15: return None if st in('4','5') else {'showformat':'DD/MM/YYYY#EN#','showtype':'3'}          # year-month and year fields keep their own shape
    return {'showformat':'DD/MM/YYYY#EN#','showtype':'6','hour12':'1'}
def off(c): w=want(c); a=c.get('advancedSetting') or {}; return w and any(str(a.get(k) or '')!=v for k,v in w.items())
def menu():
    r=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}); r=r.get('data',r); W={}
    def walk(l):
        for x in l or []:
            for w in x.get('workSheetInfo') or []:
                if w.get('type')==0: W[w['workSheetId']]=w['workSheetName']
            walk(x.get('childSections'))
    walk(r['sections']); return W
def load(w):
    for k in range(4):
        try: sh=Sheet.__new__(Sheet); sh.id=w; sh.name=w; sh.finding='DATES'; sh.lane='dates'; sh.load(); return sh
        except Exception as e: err=e; time.sleep(.6*(k+1))
    raise err
def todo():
    W=menu()
    with cf.ThreadPoolExecutor(8) as ex: S=dict(zip(W,ex.map(load,W)))
    out=[]
    for w,n in W.items():
        sh=S[w]; sh.name=n; l=[c for c in sh.controls if kind(c)]
        if l: out.append((n,w,sh,l,[c for c in l if off(c)]))
    return out
if __name__=='__main__':
    a=sys.argv[1]
    if a in('plan','check'):
        T=todo(); print('worksheets with a date',len(T),'| date fields',sum(len(x[3]) for x in T),'| not in the new format',sum(len(x[4]) for x in T))
        if a=='plan': print(', '.join(f"{n} {len(o)}" for n,w,sh,l,o in T if o))
        json.dump([(n,w,[(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission'),{k:(c.get('advancedSetting') or {}).get(k) for k in('showformat','showtype','hour12')}) for c in l]) for n,w,sh,l,o in T],open(f'../dates/{a}_{now():%H%M}.json','w'),ensure_ascii=False,indent=0)
    elif a=='do':
        names=sys.argv[2].split('|'); T=todo(); T=[x for x in T if x[4] and x[0] not in OWN and (names==['all'] or x[0] in names)]; bad=[]; n=0; print('worksheets to change',len(T))
        def one(x):
            name,w,sh,l,o=x
            try:
                v0=sh.version; ch={c['controlId']:{'advancedSetting':want(c)} for c in o}; sh2=load(w); sh2.name=name; sh2.change(ch,'Dates are shown as DD/MM/YYYY, times as hh:mm:ss AM/PM, in English (Travis, 25 Dec)'); left=[c['controlName'] for c in sh2.controls if kind(c) and off(c)]; return name,len(o),left,sh2.version-v0
            except BaseException as e: return name,len(o),['FAILED '+str(e)[:300]],None
        import io,contextlib
        for x in T:
            b=io.StringIO()
            with contextlib.redirect_stdout(b): r=one(x)
            print(f"{r[0]}: {r[1]} fields{'' if not r[2] else '  !! '+str(r[2])}{'' if r[3]==1 else f' (version moved by {r[3]})'}",flush=True); bad+= [r] if r[2] else []; n+=r[1]
        print('fields changed',n,'worksheets',len(T),'not right:',[(x[0],x[2]) for x in bad])

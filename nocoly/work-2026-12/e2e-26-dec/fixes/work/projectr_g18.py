"""the 18 older guards against a double press (E2E-SVC-B4) take the newer form (E2E-NEW-B12): it does not matter who pressed.
   python3 fixes/work/projectr_g18.py [last-6,last-6]     only the step *Is it a second click?* changes: its code and its two inputs who/whose"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from financer_guard import *
from fixlib import _fn, _wf, _clean
DONE=f'{FIX}/work/projectr_g18_done.json'
L=re.findall(r'^- \*\*E2E-SVC-B4\*\* · (.+?) `([0-9a-f]{24})`',open(f'{FIX}/REPAIRS.md').read(),re.M)
only=sys.argv[1].split(',') if len(sys.argv)>1 else None; D=json.load(open(DONE)) if os.path.exists(DONE) else {}
for n,w in L:
    if only and w[-6:] not in only or w in D and D[w].get('ok'): continue
    f=None
    try:
        f=Flow(w,'E2E-NEW-B12',lane='projectr'); old=f.code(SEC)
        assert "one(input.who)===one(input.whose)" in old and '<=5000' in old, 'the code is not the one read before'
        k=[x for x in f.d(SEC)['inputDatas'] if x['name'] in ('mine','before')]; assert len(k)==2
        f.set(SEC,dict(code=SECOND,inputDatas=k)); f.results(SEC,{'mine':'1798151380400','before':'1798151380000'})
        v=f.publish([SEC],'A second press on the same record within 5 seconds is dropped, whoever pressed'); ok,o,i,pre,c=live(w)
        D[w]=dict(name=n,wf=i['name'],before=f.info['version'],after=v,ok=ok,detail=o,steps=c,at=stamp()); say(f'## {n}: read back',ok,'' if ok else o,c,'steps',pre[:40])
        if not ok: raise SystemExit('read back wrong: undo it')
    except Exception as e:
        t=(str(e) or repr(e))[:500]; say(f'## {n}: LEFT:',t); D[w]=dict(name=n,ok=False,detail=t,at=stamp())
        if f:
            try: f.drop()
            except Exception as x: say('not thrown away',x)
    json.dump(D,open(DONE,'w'),ensure_ascii=False,indent=1)

"""E2E-NEW-B34, step 1b: each run notes itself on its own line (one entry in a line's history, not fifty on the first line); the newest note does the work.   build1b.py [publish]"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from build1 import *
NOTE='// Whose turn is it to work the lines out? Every run writes its own id on its line first; ids are made in the order of the runs (the first 8 characters are the second), so the greatest one is the last change.\n// In: top (the greatest id on these lines now), me (this run). Out: go = 1 when no later change came. A line that was deleted meanwhile takes its id along; then the run goes on all the same.\nfunction id(v){v=String(v===undefined||v===null?"":v).trim().toLowerCase();return /^[0-9a-f]{24}$/.test(v)?v:"";}\nvar top=id(input.top),me=id(input.me);\noutput={go:!top||!me||top<=me?"1":"0"};\n'
if __name__=='__main__':
    f=Flow(J['worker'],ID,LANE)
    try:
        st,sn=f.rows[0]['id'],f.rows[0]['name']; A='Note this run on the first of these lines'; A2='Note this run on the line'; B='The line that still names this run'; B2='The newest note on these lines'; C='Did a later change come?'; K='Is this the last change?'
        a=f.id(A); f.set(a,lambda d:d.update(name=A2,sorts=[],filters=[{'spliceType':1,'conditions':[[cond(a,A2,SEARCH,'421','rowid','Record ID',2,'1',[ref(st,sn,0,'','rowid','Record ID')])]]}]))
        b=f.id(B); f.set(b,lambda d:d.update(name=B2,sorts=[{'controlId':J['run'],'controlType':2,'isAsc':False}],filters=[{'spliceType':1,'conditions':[three(b,B2,SEARCH,'406',st,sn)]}]))
        k=code(f,b,K,{'top':f"${b}-{J['run']}$",'me':f'${SYS}-instanceId$'},NOTE,{'top':'6b31cd137c71b49e0cadaba2','me':'6b31cd14817e8dd594069a4d'})
        p=next(r['id'] for r in f.rows if r['name']=='No: work the lines out'); f.set(p,lambda d:d.update(conditions=[[cond(k,K,CODE,'102','go','go',2,'1',[{'value':'1'}],at=12)]]))
        f._read(); f.show(); ok,t=f.check(); print('valid',ok,'' if ok else t[:700]); print({n:v[:3] for n,v in f.diff(quiet=True).items()})
        if ok and 'publish' in sys.argv: save(worker_version=f.publish([A2,B2,K,'No: work the lines out',A,B],'each run notes itself on its own line; the greatest run id is the last change'))
        else: f.drop()
    except BaseException as e: print(repr(e)[:900]); f.drop(); raise

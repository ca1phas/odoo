"""apply.py plan | one <worksheet> [<button>] | part <i> <n>    sets colour and icon of the buttons as look.py says; everything else must stay as it was"""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons'); A=sys.argv[1:]
from btnlib import *; import look
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/'; M=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/buttons_all.json')); W=[]
for b in M:
    if (b['ws'],b['wsId']) not in W: W.append((b['ws'],b['wsId']))
def do(ws,wid,only=None,dry=False):
    n=0
    for b0 in buttons(wid):
        t=look.of(ws,b0['name']) if b0['name'] in look.LOOK or (ws,b0['name']) in look.ONLY else None
        if t is None:
            if not b0['name'].startswith('ZZ'): print('  NO LOOK',ws,b0['name'])
            continue
        if only and b0['name']!=only: continue
        if (b0.get('color'),b0.get('icon'))==t: continue
        n+=1
        if dry: continue
        b=next(x for x in buttons(wid) if x['btnId']==b0['btnId']); a,moved,missed=save(wid,b,{'color':t[0],'icon':t[1]})
        open(D+'applied.jsonl','a').write(json.dumps({'ws':ws,'wsId':wid,'btnId':b['btnId'],'name':b['name'],'before':[b.get('color'),b.get('icon')],'after':list(t),'moved':moved,'missed':missed,'at':now().strftime('%d %H:%M:%S')},ensure_ascii=False)+'\n')
        if moved or missed: print('  !!',ws,b['name'],'moved',moved,'missed',missed,[(k,str(b.get(k))[:200],str(a.get(k))[:200]) for k in moved][:3]); 
        if moved: raise SystemExit('stopped')
    return n
if A[0]=='plan': print(sum(do(*w,dry=True) for w in W),'to change')
elif A[0]=='one': w=[x for x in W if x[0]==A[1]][0]; print(w[0],do(*w,only=A[2] if len(A)>2 else None))
elif A[0]=='part':
    i,n=int(A[1]),int(A[2]); t0=time.time(); k=0
    for w in W[i::n]: k+=do(*w)
    print('part',i,'done:',k,'buttons in',round(time.time()-t0),'s')

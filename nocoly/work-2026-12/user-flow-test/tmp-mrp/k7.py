import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/g2.py').read().split("if __name__")[0])
from fixlib import _keys
src=open('tmp-mrp/plan.js').read()
if 'runningTo' not in src:
    a="cur = isNaN(start) ? now : Math.max(start, now), plan"; assert src.count(a)==1
    src=src.replace(a,a.replace(', plan',', under = list(input.runningTo), plan'))
    b="for (i = 0; i < ids.length && !say; i++)"; assert src.count(b)==1
    src=src.replace(b,"for (i = 0; i < under.length; i++) { var u = mins(under[i]); if (u > cur) cur = u; }\n"+b)
    c="// In: start, now;"; assert src.count(c)==1; src=src.replace(c,c+" runningTo (planned end of its work in progress, the rest comes after it);")
    open('tmp-mrp/plan.js','w').write(src)
f=Flow('6b2e3004ffa867db917d44e2','MRPB-G1','mrp')
try:
    a=f.id('Its open work orders'); tn=f.nodes[f.st]['name'] if hasattr(f,'st') else 'Button Trigger'
    q=search(f,a,'Its work in progress',WO,[(WF['mo'],'Manufacturing Order',29,33,[val(f.id(tn),tn,0)]),(WF['status'],'Status',11,1,[opt('e098aaf3-de68-4988-ada3-f30ad7d4d787','In Progress')]),('6b2e2ee73c113f1770644893','Planned End',16,7)],[('6b2e2ee73c113f1770644893',True)],'400')
    f.set(q,lambda x:x.update(numberFieldValue={'fieldValue':'100','fieldNodeId':'','fieldControlId':''}))
    def ch(x):
        x['code']=src; x['inputDatas'].append({'name':'runningTo','value':f'${q}-6b2e2ee73c113f1770644893$'})
    f.set('When can each run?',ch); print([i['name'] for i in f.d('When can each run?')['inputDatas']]); f.show(); f.diff(); f.publish(['Its work in progress','When can each run?'],'the open work orders are planned after the one in progress')
except BaseException as e: print('ERR',repr(e)[:600]); f.drop()

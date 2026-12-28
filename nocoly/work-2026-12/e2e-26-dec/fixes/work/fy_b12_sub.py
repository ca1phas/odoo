"""E2E-FIN-B12, first half: Invoicing Sub - Book one payment gives a posted entry the number of its payment.   python3 fy_b12_sub.py try | publish"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
W='6b1613c4406cffbe8ad9d1f5'; CODE_='Work out its journal entry'; POST='Post its journal entry'; NOTE='Note its journal entry again'; NUM='6aa9f847e54d2a34fa4dfeed'; ENTRY='6b1616c8a7d279fdd1ad8156'
f=Flow(W,'E2E-FIN-B12','financey')
try:
    new=open(f'{FIX}/work/fy/b12_new.js',encoding='utf-8').read(); assert f.code(CODE_)==open(f'{FIX}/work/fy/b12_old.js',encoding='utf-8').read(),'the live code is not the one that was tried'
    def c(d):
        d['code']=new
        if not any(i['name']=='ename' for i in d['inputDatas']):
            at=[i['name'] for i in d['inputDatas']].index('estate')+1; d['inputDatas'].insert(at,{'name':'ename','value':f'${ENTRY}-{NUM}$','type':None,'nodeId':''})
    f.set(CODE_,c); assert f.code(CODE_)==new,'the code was not stored as it is'
    num=next(copy.deepcopy(x) for x in f.d(NOTE)['fields'] if x['fieldId']==NUM); say('number field as in the other step:',{k:v for k,v in num.items() if v not in(None,'')})
    def p(d):
        l=d['fields']; l[:]=[x for x in l if x['fieldId']!=NUM]+[num]
    f.set(POST,p)
    d=f.diff(quiet=True); say('differs:',sorted(d))
    if sys.argv[1]=='publish': f.publish([CODE_,POST],"A posted entry without the payment's number (made before the payment was numbered) is posted once more, with the number; posting always writes the number")
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as x: say('drop',repr(x)[:200])
    raise SystemExit(1)

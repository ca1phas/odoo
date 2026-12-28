"""E2E-FIN-B11: nobody waits for the expenses any more before the payment is looked at again.   fy_main2.py main|again try|publish"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
from salesr_lib import _fn
PAY='6ab64ff1e43d174ab36df730'; INV='6aa90facf363582dd37a62f7'; J=json.load(open(f'{FIX}/work/fy/newsub.json')); SUBN='Invoicing Sub - A cancelled payment names no document any more'
OLD="output={go:e&&(is(p,input.p_cancel)&&!is(e,input.e_cancel)||is(p,input.p_draft)&&is(e,input.e_post)||is(p,input.p_paid)&&!is(e,input.e_post))?'yes':'no'};"
which,what=sys.argv[1:3]
if which=='main':
    W='6ac47926a7d6780599905412'; KD='6b2d9bcbf628c04aa39fa862'; ENDP='6b2d9bcabecccd95cf7de6ad'; ENDE='6b2d9bcabecccd95cf7de730'; BOOK='6b2d9bd2f628c04aa39fb0ed'; MATCH='6b2d9eb4fde3866cd87c88a2'; ASIT='6b1613b0406cffbe8ad9cac8'
    # (path that waits, name of the new step, the steps it replaces: write, branch, look, wait)
    PLACES=[('6b2c8b61becccd95cf18da0d','It names no document any more, once its expenses have followed',['6b2c8b69e4b29d3f7d2004e8','6b2c8b67ffa867db91c5ea6c','6b2c8b65ffa867db91c5e14f','6b2c8b63becccd95cf18ecfa']),
            ('6b2d9eb8fde3866cd87caa2d','It names no document any more, once its expenses have followed (booked again)',['6b2d9ec1e4b29d3f7d8d0404','6b2d9ebef628c04aa3a22c30','6b2d9ebcfde3866cd87cbcb1','6b2d9ebbfde3866cd87cb809'])]
    PAID="is(p,input.p_paid)&&(e?!is(e,input.e_post):had)"; NOTE_="// A paid payment whose entry was there when this run began and is gone now was cancelled, reset and confirmed again while the run was at work (E2E-FIN-B11, 28 Dec 2026): it is booked again too (had: the entry as it stood).\n"
else:
    W='6b2dbc23fde3866cd887f711'; KD='6b2dbc29fde3866cd88803ab'; ENDP='6b2dbc28ffa867db9138d939'; ENDE='6b2dbc28e4b29d3f7d9b685b'; BOOK='6b2dbc30fde3866cd8880594'; MATCH='6b2dbc31e4b29d3f7d9b708e'; ASIT=None
    PLACES=[('6b2dbc37fde3866cd8880fd3','It names no document any more, once its expenses have followed (booked again)',['6b2dbc3ce4b29d3f7d9b8589','6b2dbc3bfde3866cd888152c','6b2dbc39e4b29d3f7d9b7d0d','6b2dbc39fde3866cd88811b1'])]
    PAID="is(p,input.p_paid)&&!is(e,input.e_post)"; NOTE_="// A paid payment without an entry was cancelled, reset and confirmed again while the run was at work (E2E-FIN-B11, 28 Dec 2026): it is booked again too.\n"
f=Flow(W,'E2E-FIN-B11','financey')
try:
    names=[]; st=f.rows[0]['id']
    # 1. the code: a paid payment whose entry is gone
    src=f.code(KD); assert src.rstrip().endswith(OLD),'the code is not the one that was read'
    new=src.replace('var is=function',NOTE_+'var is=function').replace(OLD,"var had=!!String(input.had||'').replace(/null|undefined|\\[\\]/g,'').trim();\n" if ASIT else '')
    if not ASIT: new=new.rstrip('\n')+'\n'
    new=new+"output={go:e&&(is(p,input.p_cancel)&&!is(e,input.e_cancel)||is(p,input.p_draft)&&is(e,input.e_post))||"+PAID+"?'yes':'no'};"
    def c(d):
        d['code']=new
        if ASIT and not any(i['name']=='had' for i in d['inputDatas']): d['inputDatas'].append({'name':'had','value':f'${ASIT}-rowid$','type':None,'nodeId':''})
    f.set(KD,c); assert f.code(KD)==new; names.append(f.nodes[KD]['name']); open(f'{FIX}/work/fy/b11_{which}.js','w').write(new)
    # 2. the entry as it stands after the booking goes to the matching
    N='Its journal entry, booked again'; s0=f.d(ENDE); x=f.add(BOOK,SEARCH,N,action='406',ws=INV); fl=json.loads(json.dumps(s0['filters'],ensure_ascii=False).replace(ENDE,x).replace(f.nodes[ENDE]['name'],N)); f.set(x,{'appId':INV,'appType':1,'actionId':'406','executeType':2,'sorts':s0['sorts'],'filters':fl}); names.append(N)
    def m(d):
        q=[y for y in d['fields'] if ENDE in str(y.get('fieldValue'))]; assert len(q)==1,q; q[0]['fieldValue']=f'${x}-rowid$'
    f.set(MATCH,m); names.append(f.nodes[MATCH]['name'])
    # 3. the wait goes into a sub-process nobody waits for
    for path,name,gone in PLACES:
        names+= [f.nodes[g]['name'] for g in gone]+list(gone)
        y=f.add(path,SUB,name,ws=PAY); f.set(y,{'appId':PAY,'appType':1,'selectNodeId':st,'executeType':2,'subProcessId':J['id'],'subProcessName':SUBN,'nextExecute':False,'fields':[],'executeAllCount':50000}); names.append(name)
        d=f.d(y); assert d.get('subProcessId')==J['id'] and not d.get('nextExecute'),d
        for g in gone: f.remove(g,replaced=True)
    names+=['Yes','No']; f._read(); say(''); f.show(); D=f.diff(quiet=True); say('differs:',json.dumps({k:v[:2] for k,v in D.items()},ensure_ascii=False)[:1500]); ok,t=f.check(); say('valid',ok,'' if ok else t[:600])
    if ok and what=='publish': f.publish(names,'The two minutes for the expenses are waited in a sub-process of its own, so the payment is looked at again at once; a payment cancelled, reset and confirmed again while a run was at work gets its entry back')
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(limit=3)
    try: f.drop()
    except Exception as q: say('drop',repr(q)[:200])
    raise SystemExit(1)

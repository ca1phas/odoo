"""python3 lb/oneway.py [publish]   every lot of an order that is taken apart goes back with its own number, one after the other, however many there are"""
import sys
from lib import *
from lib import _wf,_fn
SMV='6ac327555e337edf2bf1bfac'; LL='6ac327555e337edf2bf1bfaa'; QTY='6ac3239c0e590eb436fe2de4'; F=json.load(open('lb/turn.json')); SN='Unbuild Orders Sub - A lot goes back with its own number'
f=Flow('6b2a0235ffa867db911675d4','MRP-B19','mrp')
try:
    now=set(r['name'] for r in f.rows); _wf.rollback_version(s,f.wid,'6b2ded2fe4b29d3f7db99342'); f._read(); print('draft of the version before my change:',len(f.nodes),'steps; gone:',sorted(now-set(r['name'] for r in f.rows)))
    st=next(i for i,r in f.nodes.items() if r['type']==0); sn=f.nodes[st]['name']; mv=f.id('Its stock move (Draft)'); part=f.id('Its part of the quantity'); MOVED=next(i['value'] for i in f.d('How much of each lot comes back')['inputDatas'] if i['name']=='moved')
    for x in ('Their detailed operations','The lots that come back','How much of each lot comes back','The lots that went through it'): f.remove(x,replaced=True)
    this=lambda n,nm,nt,act: cond(n,nm,nt,act,SMV,'Stock Move',29,'33',[ref(st,sn,0,'','rowid','Record ID')],1)
    AN='How much went through it'; a=f.add(mv,FORMULA,AN,action='107',ws=SML); f.set(a,{'appId':SML,'appType':1,'actionId':'107','execute':True,'reportControlId':QTY,'reportType':3,'nullZero':True,'filters':[{'spliceType':1,'conditions':[[this(a,AN,18,'107')]]}]})
    LN='Its lines with a lot'; l=f.add(a,MANY,LN,action='400',ws=SML); f.set(l,{'appId':SML,'appType':1,'actionId':'400','executeType':2,'sorts':[{'controlId':'ctime','isAsc':True}],'filters':[{'spliceType':1,'conditions':[[this(l,LN,13,'400'),cond(l,LN,13,'400',LL,'Lot/Serial Number',29,'31',en=1)]]}]})
    XN='Each lot goes back with its own number'; x=f.add(l,SUB,XN,ws=SML)
    f.set(x,{'appId':SML,'appType':1,'selectNodeId':l,'executeType':2,'subProcessId':F['manysub'],'subProcessName':SN,'nextExecute':True,'executeAllCount':50000,'fields':[{'fieldId':i,'type':2,'enumDefault':0,'fieldValue':v} for i,v in (('move',f'${mv}-rowid$'),('demand',f'${part}-demand$'),('moved',MOVED),('all',f'${a}-number_fx_id$'))]})
    for r in f.rows: print('  '*r['depth']+(r['name'] or '-'),r['type_name'])
    d=f.diff(quiet=True); print('differs:',{k:v[:2] for k,v in d.items()})
    ok={AN,LN,XN,'6b2ea180ffa867db91951912','How many lines went through it','More than a hundred lines?','No','Yes: one after the other','All its lots','Each lot comes back in its turn','Their detailed operations','The lots that come back','How much of each lot comes back','The lots that went through it'}
    assert set(d)<=ok, set(d)-ok
    if 'publish' in sys.argv:
        f.publish(sorted(ok),'Each lot of an order that is taken apart goes back with its own number, by-products too, however many there are'); _wf.rename_process(s,F['manysub'],SN,'Takes one lot of an order that is taken apart back with its own number, as long as something is still wanted.')
    else: f.drop()
except Exception as e: print('ERROR',type(e).__name__,e); f.drop(); raise

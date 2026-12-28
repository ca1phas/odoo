"""E2E-WMS-B13: Inventory at Date and Forecast say at the top when their figures were made.   date | forecast   [--go]   back <page> <copy>"""
import sys, uuid; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *; from hap_cli.core import page as pg
CO='6ad980d7021d1ae0606cc6d8'; PG={'date':'6afc10386e43cc3f393393a0','forecast':'6afc10396e43cc3f393393a4'}; K=json.load(open(f'{FIX}/work/extraz_chart.json')); W=int(next((a[2:] for a in sys.argv if a.startswith('w=')),12)); H=int(next((a[2:] for a in sys.argv if a.startswith('h=')),4)); T='When the stock figures were made'
for k in [a for a in sys.argv if a in PG]:
    P=PG[k]; p=load(P); new=copy.deepcopy(p['components']); lay=lambda c,d='web': c[d]['layout']; mine=[c for c in new if c.get('value')==K[k]]
    text=next(c for c in new if c['type']==2); btn=next(c for c in new if c['type']==4)
    if mine: c=mine[0]
    else:
        c=copy.deepcopy(next(q for q in new if q['type']==1)); print('keys',{q:str(v)[:40] for q,v in c.items() if q not in('web','mobile')}); c.pop('id',None); c.update(value=K[k],name=T,config={'objectId':uuid.uuid4().hex})
        if c.get('valueExtend'): c['valueExtend']=K[k]
        for q in new:
            if lay(q,'mobile')['y']>=5: lay(q,'mobile')['y']+=3
        lay(c,'mobile').update(x=0,y=5,w=2,h=3); new.append(c)
    lay(text)['w']=lay(btn)['x']-W; lay(c).update(x=lay(btn)['x']-W,y=0,w=W,h=H)
    for q in new: print('  ',q['type'],(q.get('name') or '')[:30],[lay(q)[z] for z in 'xywh'],[lay(q,'mobile')[z] for z in 'xywh'])
    if '--go' in sys.argv:
        bk=f'{FIX}/backup/page.{P}.{now():%d%H%M%S}.json'; json.dump(p,open(bk,'w'),ensure_ascii=False); rp={}
        r=pg.save_page(s,P,version=int(p['version']),components=new,adjust_screen=bool(p.get('adjustScreen')),url_params=p.get('urlParams') or [],config=p.get('config'),owner_app_id=APP,report=rp)
        q=load(P); print('version',p['version'],'->',q['version'],len(p['components']),'->',len(q['components']),'copy',bk)
        a={json.dumps(x.get('value') if x['type']!=4 else 'button')[:60]:x for x in p['components']}; b={json.dumps(x.get('value') if x['type']!=4 else 'button')[:60]:x for x in q['components']}
        for z in a: d=[x for x in __import__('fixlib')._keys(a[z],b[z]) if 'layout' not in x] if z in b else ['GONE']; print('   others differ',z[:30],d[:4]) if d else None
        change_log(kind='page',id=P,name=k,finding='E2E-WMS-B13',lane='extraz',what='a small table at the top says when the figures were made; the text beside it is narrower',backup=bk)

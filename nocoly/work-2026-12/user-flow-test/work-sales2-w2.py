from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
from r5_new import *
F='PRJ-B21'
O='6ab0c740e43d174ab37535b2'; M='6b29200d60452c88e554abf3'
SI='6b2e29ac4c38d63d3e83f35b'; PC='6b2e29ac4c38d63d3e83f35d'; WAS='6b2e29ac4c38d63d3e83f35e'; TOK='6b2e29b24c38d63d3e83f363'; RE='6b29200d60452c88e554ac01'
CODE_T="""// The moment as a text no other run gives, and the order line this milestone was on and is not any more ('-': none).
var now = String(input.now || ''), was = String(input.was || '');
output = { stamp: Date.now() + '.' + Math.random().toString(36).slice(2, 8), left: was && was !== now ? was : '-' };"""
def code(f,after,name,inp):
    c=f.add(after,CODE,name,action='102')
    f.set(c,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':a,'value':b} for a,b in inp],'code':CODE_T}); f.results(c); f._read(); return c
def tok(f,after,name,sel,c):
    u=f.add(after,ACTION,name,action='2',ws=O); f.set(u,{'appId':O,'appType':1,'actionId':'2','selectNodeId':sel,'executeType':0,'fields':[{'fieldId':TOK,'type':2,'fieldValue':f'${c}-stamp$'}]}); return u
def one():
    f=N.mk('6b2e2a54f628c04aa3fd7407',F); f.added={i for i,r in f.nodes.items() if r['type']!=START}; st=next(i for i,r in f.nodes.items() if r['type']==START); f.st=st
    for n in('The milestone remembers its line','Did it leave another line?','Is there an order line?','Which line did it leave?'): f.remove(n)
    f._read(); f.show()
    f.set(st,{'triggerId':'2','assignFieldIds':[SI,PC,RE]}); print(f.d(st)['triggerId'],f.d(st)['assignFieldIds'],len(f.d(st)['operateCondition']))
    P=[r['id'] for r in f.rows if r['type']==PATH]; f.used=set(P); l=f.id('Its order line')
    def rem(after,val):
        u=f.add(after,ACTION,'The milestone remembers its line' if val else 'The milestone has no line any more',action='2',ws=M)
        f.set(u,{'appId':M,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[{'fieldId':WAS,'type':2,'fieldValue':val,**({} if val else {'isClear':True})}]}); return u
    c=code(f,l,'Which line did it leave?',[('now',f'${l}-rowid$'),('was',f'${st}-{WAS}$')])
    a=tok(f,c,'It counts its milestones again',l,c); a=rem(a,f'${l}-rowid$')
    r=branch(f,a,'Did it leave another line?','Yes, it did',[[cond(c,14,'left','left',2,'2',[{'value':'-'}],'102')]],'No, it did not')
    o=search(f,r[0],'The line it left',O,[('rowid','Record ID',2,'1',[ref(c,14,'left','left','102')])]); tok(f,o,'That line counts its milestones again',o,c)
    c=code(f,P[1],'The moment',[('now',''),('was',f'${st}-{WAS}$')])
    o=search(f,c,'The line it had',O,[('rowid','Record ID',2,'1',[ref(st,0,WAS,'Order line it was on (Service)')])]); a=tok(f,o,'The line it had counts its milestones again',o,c); rem(a,'')
    d=f.d('The milestone has no line any more')['fields']; print([(x['fieldId'],x['fieldValue'],x['isClear']) for x in d])
    finish(f,'a milestone starts the count of its order line')
def two():
    SN='A milestone of an order line is deleted'
    f=newflow('Project - A deleted milestone tells its order line','When a reached milestone is deleted, its order line counts its reached milestones again.',F,
      lambda st:{'appId':M,'triggerId':'3','operateCondition':[[cond(st,0,WAS,'Order line it was on (Service)',2,'7'),cond(st,0,RE,'Reached',36,'29')]]},SN)
    st=f.st; c=code(f,st,'The moment',[('now',''),('was',f'${st}-{WAS}$')])
    l=search(f,c,'Its order line',O,[('rowid','Record ID',2,'1',[ref(st,0,WAS,'Order line it was on (Service)')])])
    p=branch(f,l,'Is it still there?','Yes',[[cond(l,7,'rowid','Record ID',2,'7',[],'406')]],'No'); tok(f,p[0],'It counts its milestones again',l,c)
    finish(f,'a deleted milestone starts the count of its order line')
one(); two()

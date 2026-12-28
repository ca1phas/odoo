"""One group of conditions only (28 Dec, 11:13: with several groups in one filter HAP wrote to lines of all orders). E2E-NEW-B34, step 5: an order that is no quotation any more loses the stock figures of all its lines in one step, not line by line.   build5.py [publish]"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from build1 import *; from build1 import _fn, _wf
FLOW='6afabd59714186313dc4f5fb'; ORD='6ab09897e43d174ab3752d7b'; ST='6ab0a847e54d2a34fa4e7b96'; FIG=[('6afabc374343031028c48151','Availability',11),('6afabc374343031028c48152','Forecasted Stock',6),('6afabc374343031028c48153','Available',6)]
f=Flow(FLOW,ID,LANE)
try:
    st,sn=f.rows[0]['id'],f.rows[0]['name']; one_line=read(ONE_LINE); clear=next(d for d in one_line.det.values() if d.get('name')=='Clear the figures')['fields']; price=read('6abd2901acc2cad9b0e7344a')
    quo=next(x for r in price.rows if r['type']==PATH and price.det[r['id']].get('conditions') for x in price.det[r['id']]['conditions'][0] if x['filedId']==ST); assert len(quo['conditionValues'])==2
    N='The order now'; a=one(f,st,N,ORD,lambda n,nm:[cond(n,nm,SEARCH,'406','rowid','Record ID',2,'1',[ref(st,sn,0,'','rowid','Record ID')])])
    q=copy.deepcopy(quo); q.update(nodeId=a,nodeName=N,nodeType=SEARCH,actionId='406')
    g,p=branch(f,a,'Is it still a quotation?',[('Yes: its lines are worked out',[[q]]),('No: the figures of all its lines go',None)],move=True)
    L='The figures of all its lines go'; b=f.add(p[1],MANY,L,action='412',ws=LINES); like=three(b,L,MANY,'412',st,sn)[0]
    def order_is(): x=copy.deepcopy(like); x['conditionValues']=[ref(st,sn,0,'','rowid','Record ID')]; return x
    f.set(b,{'appId':LINES,'appType':1,'actionId':'412','execute':True,'fields':copy.deepcopy(clear),'filters':[{'spliceType':1,'conditions':[[order_is(),cond(b,L,MANY,'412',FIG[0][0],FIG[0][1],FIG[0][2],'7')]]}]})
    f._read(); f.show(); d=f.diff(quiet=True); print('differs',{k:v[:3] for k,v in d.items()}); ok,t=f.check(); print('valid',ok,'' if ok else t[:700])
    if ok and 'publish' in sys.argv: save(status_version=f.publish([N,'Is it still a quotation?','Yes: its lines','No: the figures',L],'a confirmed or cancelled order: the stock figures of all its lines go in one step'))
    else: f.drop()
except BaseException as e: print(repr(e)[:900]); f.drop(); raise

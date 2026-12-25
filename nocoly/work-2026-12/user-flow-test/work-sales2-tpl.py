from fixlib import *
import r5_new as N; N.LANE='sales2'
from r5_new import cond,ref,branch
KEY='7d1c9e52-4b3a-5f86-a1d7-2e60c8b94f13'; O='6ab0c740e43d174ab37535b2'; M='6b29200d60452c88e554abf3'; PR='6b201ca6a62994a5e39a4650'
SI='6b2e29ac4c38d63d3e83f35b'; PC='6b2e29ac4c38d63d3e83f35d'; TS='6b2b29543c113f17705ff2d3'; PSL='6b2b296c60452c88e5560575'; PJ='6b29200d60452c88e554abfe'
f=Flow('6b2acc95ffa867db91a0d099','PRJ-B21','sales2')
try:
    st=next(i for i,r in f.nodes.items() if r['type']==START); L=f.id('The new milestones'); f.used={i for i,r in f.nodes.items() if r['type']==PATH}
    p=branch(f,f.id('What belongs together'),'Was it made by an order line?','Yes, by an order line',[[cond(st,0,PSL,'Sales Order Item',29,'31',[],'',1)]],'No, by hand')
    q=f.add(p[0],SEARCH,'That order line',action='406',ws=O)
    f.set(q,{'appId':O,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[[cond(q,7,'rowid','Record ID',2,'1',[ref(st,0,PSL,'Sales Order Item')],'406')]]}],'executeType':2})
    c=f.add(q,CODE,'What each milestone stands for',action='102')
    f.set(c,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':'milestones','value':f'${L}-rowid$'},{'name':'track','value':f'${q}-{TS}$'},{'name':'key','value':KEY}],'code':"""// The milestones of the template share the quantity of the order line equally, when its service is invoiced by milestones.
var n = (JSON.stringify(input.milestones || '').match(/[0-9a-f]{8}-[0-9a-f-]{27}/g) || []).length;
var t = JSON.stringify(input.track || '');
output = { any: n && (t.indexOf(input.key) >= 0 || t.indexOf('Project Milestones') >= 0) ? '1' : '0', share: n ? (100 / n).toFixed(4) : '0' };"""}); f.results(c); f._read()
    r=branch(f,c,'Is it invoiced by its milestones?','Yes, by its milestones',[[cond(c,14,'any','any',2,'1',[{'value':'1'}],'102')]],'No, in another way')
    m=f.add(r[0],MANY,'Each milestone names the order line and its share',action='412',ws=M)
    f.set(m,{'appId':M,'appType':1,'actionId':'412','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(m,13,PJ,'Project',29,'33',[ref(st,0,'rowid','Record ID')],'412',1),cond(m,13,SI,'Sales Order Item',29,'32',[],'412',1)]]}],
      'fields':[{'fieldId':SI,'type':29,'enumDefault':1,'fieldValueId':'rowid','fieldValueType':2,'nodeId':q,'sureNodeId':q,'nodeAppType':1,'nodeTypeId':7,'nodeActionId':'406'},{'fieldId':PC,'type':6,'fieldValue':f'${c}-share$'}]})
    print(json.dumps([{k:v for k,v in x.items() if v not in(None,'',False)} for x in f.d(m)['fields']]))
    f.show(); ok,t=f.check(); print(ok,t[-500:]); print(f.diff(quiet=True).keys())
    if ok: f.publish(['Was it made by an order line?','Yes, by an order line','No, by hand','That order line','What each milestone stands for','Is it invoiced by its milestones?','Yes, by its milestones','No, in another way','Each milestone names'],'the milestones of a sold project template name the order line and share its quantity')
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()

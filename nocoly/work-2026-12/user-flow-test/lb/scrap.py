"""python3 lb/scrap.py SCRAP|REPL [publish]   an archived one-time rule of the same product and place is used again"""
import sys
from lib import *
from lib import _wf,_fn
RR='6ac325100e590eb436fe2eff'; MAN='8f22214f-bd8b-42bd-b03e-9bf04350a92a'
C=dict(min='6ac32516896787ba36304a81',max='6ac32516896787ba36304a82',trig='6ac32516896787ba36304a83',over='6ac32516896787ba36304a86',act='6ac32516896787ba36304a8e',loc='6ac3276c91143e1169ecc265',prod='6ac3276c91143e1169ecc267',route='6ac3276c91143e1169ecc26d',vend='6b221f067b41a95eb723bcf2',sup='6b2875973c113f17705e6681',tr='6ac5ba6e0e590eb436fe66f2',res='6ac5ba6e0e590eb436fe66f4',po='6b221f067b41a95eb723bcf4',mo='6b2b5d5a60452c88e556e9d4',mv='6b2caf0660452c88e559baa4')
W={'SCRAP':('6b22140b663670b2ce7f949e','What that rule says now'),'REPL':('6b2bcd97f628c04aa3ab1f55','What the rule says now')}
wid,after_=W[sys.argv[1]]; f=Flow(wid,'WMSC-B1','wmsc'); NAME='A rule for this one time'
try:
    old=f.id(NAME); d=f.det[old]; i=[r['id'] for r in f.rows].index(old); prev=f.rows[i-1]['id']; print('put after:',f.nodes[prev]['name'])
    fl={x['fieldId']:copy.deepcopy(x) for x in d['fields']}
    # 1. the archived one of the same product and place, else a new one
    n=f.add(prev,SEARCH,NAME,action='406',ws=RR)
    P,L=fl[C['prod']],fl[C['loc']]
    val=lambda x: ref(x['nodeId'],x['nodeName'],x['nodeTypeId'],x.get('nodeActionId') or '',x['fieldValueId'] or 'rowid',x['fieldValueName'] or 'Record ID')
    cs=[cond(n,NAME,7,'406',C['prod'],'Product',29,'9',[val(P)],1),cond(n,NAME,7,'406',C['loc'],'Location',29,'9',[val(L)],1),cond(n,NAME,7,'406',C['act'],'Active',36,'30'),
        cond(n,NAME,7,'406',C['trig'],'Trigger',11,'9',[const({'key':MAN,'value':'Manual'})]),cond(n,NAME,7,'406',C['min'],'Min',6,'9',[const('0')]),cond(n,NAME,7,'406',C['max'],'Max',6,'9',[const('0')]),
        cond(n,NAME,7,'406',C['over'],'Quantity To Order Override',6,'9',[const('0')]),cond(n,NAME,7,'406',C['mv'],'Made for the Operation (Service)',2,'8')]
    f.set(n,{'appId':RR,'appType':1,'actionId':'406','executeType':1,'filters':[{'spliceType':1,'conditions':[cs]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'fields':d['fields']})
    # 2. it takes this quantity, and nothing is left on it of the time before
    a=f.add(n,ACTION,'It takes this order, as if it were new',action='2',ws=RR)
    clr=lambda k,t: {'fieldId':C[k],'type':t,'enumDefault':1 if t==29 else 0,'fieldValue':'','isClear':True}
    route=fl[C['route']] if fl[C['route']].get('nodeId') else clr('route',29)
    f.set(a,{'appId':RR,'appType':1,'actionId':'2','selectNodeId':n,'executeType':0,'fields':[fl[C['over']],route,fl[C['vend']],clr('sup',29),clr('po',29),clr('tr',29),clr('mo',29),clr('res',2)]})
    # 3. the later steps read the new step instead of the old one
    for k in [k for k,e in f.det.items() if k not in (old,n,a) and old in json.dumps(e)]:
        def ch(x):
            def w(o):
                if isinstance(o,dict):
                    if o.get('nodeId')==old: o['nodeId']=n; o['nodeType']=7 if 'nodeType' in o else o.get('nodeType'); o['actionId']='406' if 'actionId' in o else o.get('actionId')
                    for v in o.values(): w(v)
                elif isinstance(o,list): [w(v) for v in o]
            w(x)
        f.set(k,ch)
    f.remove(old,replaced=True)
    # 4. ordered: the rule is free for the next time (the ordering empties it itself, unless it could not order)
    b=f.add(f.id(after_),ACTION,'It is free for the next time',action='2',ws=RR)
    f.set(b,{'appId':RR,'appType':1,'actionId':'2','selectNodeId':n,'executeType':0,'fields':[{'fieldId':C['over'],'type':6,'enumDefault':0,'fieldValue':'0'}]})
    f.show(); f.diff()
    if 'publish' in sys.argv: f.publish([NAME,'It takes this order','It is free','That rule, just made','That rule, when it has a route','What that rule says now','The rule','What the rule says now'],'A one-time reordering rule of the same product and place that is archived and free is used again; only when there is none, a new one is made')
    else: f.drop()
except Exception as e:
    print('ERROR',type(e).__name__,e); f.drop(); raise

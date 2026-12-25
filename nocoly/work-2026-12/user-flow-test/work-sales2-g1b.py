from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
from r5_new import cond,ref,branch
F='SVC-G1'; KEY='c84e0b17-6d25-5a9f-b3e8-51f7a02d9c46'; O='6ab09897e43d174ab3752d7b'; L='6ab0c740e43d174ab37535b2'; R='6b20174da62994a5e39a4485'; OT=ws_id('Operation Types')
CO='6b2b40483c113f1770606fd9'; ORD='6ab0c740e43d174ab37535b1'; MF='6b2e3062bb0a1fd6d9c6eb23'; ACT='6b20174da62994a5e39a44a6'; RST='6b20174da62994a5e39a4490'
SUBN='Sales Sub - A service makes its repair order'
p=Flow('6b2b411df628c04aa336eb31',F,'sales2')
try:
    CD=p.id('Which lines make something?'); st=next(i for i,r in p.nodes.items() if r['type']==START); p.used={i for i,r in p.nodes.items() if r['type']==PATH}
    def ch(d):
        a="  output = { go: make.length && text(input.token) === text(input.latest) ? '1' : '0', many: projects > 1 ? '1' : '0', list: make };"
        assert d['code'].count(a)==1
        d['code']=d['code'].replace(a,"""  var fixes = kinds.some(function (k, i) { var r = list(input.repair); return service(types[i]) && r.length && (text(k).indexOf(r[0]) >= 0 || bare(k) === r[1]); });   // a service that makes a repair order (25 Dec 2026)
  output = { go: make.length && text(input.token) === text(input.latest) ? '1' : '0', many: projects > 1 ? '1' : '0', list: make, repairs: fixes && text(input.token) === text(input.latest) ? '1' : '0' };""")
        d['inputDatas'].append({'name':'repair','value':json.dumps([KEY,'Repair Order'])})
    p.set(CD,ch)
    U='11111111-2222-3333-4444-555555555555'
    p.results(CD,{'mode':'order','words':'[["51ed32db-923c-5448-8e28-2200b40aa75b", "Task", "task"]]','service':'["e13e412c-f190-4786-9905-1288ea9b4a5e", "Service"]','lines':f'["{U}"]','kinds':'["Task"]','types':'["Service"]','token':'a','latest':'a','repair':json.dumps([KEY,'Repair Order'])}); p._read()
    q=branch(p,'Is there one?','Is a service sold that is a repair?','Yes, a repair',[[cond(CD,14,'repairs','repairs',2,'1',[{'value':'1'}],'102')]],'No repair')
    m=p.add(q[0],MANY,'Its repairs',action='400',ws=L)
    p.set(m,{'appId':L,'appType':1,'actionId':'400','executeType':2,'numberFieldValue':{'fieldValue':'100'},'filters':[{'spliceType':1,'conditions':[[cond(m,13,ORD,'Orders',29,'33',[ref(st,0,'rowid','Record ID')],'400',1),cond(m,13,CO,'Create on Order',11,'1',[{'value':{'key':KEY,'value':'Repair Order'}}],'400',1)]]}]})
    g=p.add(m,SUB,'It makes its repair order',ws=L)
    p.set(g,{'appId':L,'appType':1,'selectNodeId':m,'executeType':2,'subProcessId':'','subProcessName':SUBN,'nextExecute':True,'executeAllCount':50000,'fields':[]})
    sub=p.d(g)['subProcessId']; print('SUB',sub); open('work-sales2-g1.id','w').write(sub)
    p.show()
except BaseException as e:
    import traceback; traceback.print_exc(); p.drop()

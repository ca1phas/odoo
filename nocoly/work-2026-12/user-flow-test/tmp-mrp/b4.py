import sys; sys.path.insert(0,'tmp-mrp'); sys.path.insert(0,'.')
from fixlib import *
from ct import codetest
from ro import RO
import traceback
WO='6b29326260452c88e554ae56'
def cond(node,name,ntype,app,act,ct,cid,vals=(),ft=None):
    return {'nodeId':node,'nodeName':name,'nodeType':ntype,'appType':app,'actionId':act,'filedId':ct['controlId'],'filedValue':ct['controlName'],'sourceType':ct.get('sourceControlType') or 0,'filedTypeId':ft or ct['type'],'enumDefault':ct.get('enumDefault') or 0,'conditionId':cid,'conditionValues':list(vals)}
def ref(node,name,ntype,act,cid,cname): return [{'nodeId':node,'nodeName':name,'nodeType':ntype,'appType':1,'actionId':act,'controlId':cid,'controlName':cname,'sourceType':0,'value':None,'type':None}]
def txt(fid,v): return {'fieldId':fid,'type':2,'enumDefault':0,'fieldValue':v,'fieldValueId':'','nodeId':'','isClear':False}
if __name__=='__main__':
    w=Sheet('Work Orders'); mo=Sheet('Manufacturing Orders')
    f=Flow('6b29332bffa867db91e70a12','MRP-B4','mrp')
    try:
        ST=f.rows[0]['id']; SN=f.rows[0]['name']; O='6b2bb6defde3866cd86f79ff'; ON='The order it belongs to'
        R='The work order as it is now'
        r=f.add(O,SEARCH,R,action='406',ws=WO)
        rid={'controlId':'rowid','controlName':'Record ID','type':2,'enumDefault':0}
        src=RO('6b17952e9f49f7a967027677').d('The move')
        def se(d):
            d.update(appId=WO,appType=1,actionId='406',executeType=src.get('executeType'),filters=[{'spliceType':1,'conditions':[[cond(r,R,7,1,'406',rid,'1',ref(ST,SN,0,'','rowid','Record ID'))]]}])
        f.set(r,se)
        B='Was another number made?'
        g=f.add(O,BRANCH,B,extra={'gatewayType':2}); f.show()
        paths=[x['id'] for x in f.rows if x['type']==PATH and x['id'] in f.added]; print(paths)
        q=mo.c('Quantity To Produce') if any(c['controlName']=='Quantity To Produce' for c in mo.controls) else [c for c in mo.controls if c['controlId']=='6b200bba6833155b66a63a3e'][0]; stt=[c for c in mo.controls if c['controlId']=='6b200bba6833155b66a63a39'][0]
        done=[{'value':{'key':'88d53add-4d58-458a-b11c-30c5a820eabe','value':'Done'}}]
        f.set(paths[0],{'name':'Yes: the order is done with another number','operateCondition':[[cond(O,ON,6,1,'20',stt,'9',done),cond(O,ON,6,1,'20',q,'10',ref(ST,SN,0,'','6b29326260452c88e554ae6a','Quantity')),cond(O,ON,6,1,'20',q,'12',[{'value':'0'}])]]})
        f.set(paths[1],{'name':'No'})
        S='Its minutes for the number made'
        n=f.add(paths[0],SUB,S,ws=WO)
        call=RO('6b2b2861f628c04aa3251142').d('Each work order for the new quantity')
        def su(d):
            fl=copy.deepcopy(call['fields'])
            for x in fl: x['fieldValue']=f'${ST}-6b29326260452c88e554ae6a$' if x['fieldId']=='planned' else f'${O}-6b200bba6833155b66a63a3e$'
            d.update(appId=WO,appType=1,selectNodeId=ST,executeType=2,subProcessId=call['subProcessId'],subProcessName=call['subProcessName'],nextExecute=True,fields=fl,subProcessVariables=call['subProcessVariables'])
        f.set(n,su)
        def code(d):
            c=d['code']; a=c.index("var done = known.some"); b=c.index("expected = round(expected);"); c=c[:a]+c[b:]
            for x,y in ((", made = num(input.made), state = str(input.state), known = [];\ntry { known = JSON.parse(str(input.done) || '[]'); } catch (e) {}\n",";\n"),
                        ("qty (what the work order is for), state (the manufacturing order's status, its key or its label), done (JSON: the keys and labels that mean\n//     the order is done), made (the quantity of the order, which is what it made once it is done), now (","qty (what the work order is for; both are worked out again before, with set-up and clean-up in full, when\n//     the order made another number), now (")):
                assert c.count(x)==1,x; c=c.replace(x,y)
            d['code']=c; keep=[]
            for x in d['inputDatas']:
                if x['name'] in ('state','done','made'): continue
                if x['name'] in ('expected','qty'): x['value']=x['value'].replace(ST,r)
                keep.append(x)
            d['inputDatas']=keep
        f.set('How long did it take?',code)
        codetest(f,'How long did it take?',{'real':0,'started':'','expected':40,'qty':1,'now':'2026-12-25 13:00:00'})
        f.show(); print([ (p['name'],p.get('conditions') and [[(c['filedValue'],c['conditionId'],c['filedTypeId']) for c in z] for z in p['conditions']]) for p in (f.d(paths[0]),f.d(paths[1]))]); print({k:v for k,v in f.d(n).items() if k in('selectNodeId','executeType','subProcessId','nextExecute')},[(x['fieldId'],x['fieldValue']) for x in f.d(n)['fields']])
        if 'go' in sys.argv: f.publish([B,R,S,'Yes: the order','No','How long did it take?'],'an order finished in part: the minutes of its work orders are worked out again for the number made, set-up and clean-up in full')
        else: f.drop()
    except BaseException: traceback.print_exc(); f.drop()

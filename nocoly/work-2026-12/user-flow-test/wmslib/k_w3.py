import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import *
from fixlib import _fn
g=mk(F['sub'],'sub'); M='The product that was a set'; m=g.id(M); st=next(i for i,r in g.nodes.items() if r['type']==0)
def ch(d):
    cs=d['filters'][0]['conditions'][0]
    if not any(c['filedId']==vX for c in cs): cs.append(cond(m,M,13,'400',vX,'Quantity Difference (Service)',6,'11',[{'value':'0'}]))
g.set(m,ch)
for n in('Moves it ever had of its own','Stock lines it ever had of its own'):
    g.set(n,lambda d:d['filters'][0]['conditions'][0][0].update(ignoreEmpty=1))
d=g.det[m]; print([(c['filedValue'],c['conditionId'],c['filedTypeId'],[v.get('value') or v.get('controlName') for v in c['conditionValues']]) for c in d['filters'][0]['conditions'][0]], d.get('execute'), d.get('executeType'))
N='Manufacturing - A set is counted again when its parts change'
if 'w1' not in F:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','When a component is added to the bill of a set, or its product, quantity or unit changes, On Hand and Forecasted of the set are worked out again from its parts.'],capture_output=True,text=True)
    d=json.loads(r.stdout); d=d.get('data',d); F['w1']=d.get('id') if isinstance(d,dict) else d; sv()
f=mk(F['w1'],N); st=next(i for i,r in f.nodes.items() if r['type']==0)
if len(f.nodes)==1:
    S0='A part of a set is added or changed'
    _fn.save_node(s,f.wid,st,0,{'appId':BL,'appType':1,'triggerId':'2','assignFieldIds':[lC,lQ,lU,lT],'returns':[],'operateCondition':[[cond(st,S0,0,'',lT,'Bill Type (Service)',11,'9',KIT),cond(st,S0,0,'',lC,'Component',29,'31',en=1)]]},name=S0); f._read()
    B='Its bill of materials'; b=f.add(st,SEARCH,B,action='406',ws=BM)
    f.set(b,{'appId':BM,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[[cond(b,B,7,'406','rowid','Record ID',2,'9',[ref(st,S0,0,'',lB,'Bill of Materials')])]]}]})
    x=f.add(b,SUB,'The set is counted again',ws=BM); f.set(x,{'appId':BM,'appType':1,'selectNodeId':b,'executeType':1,'subProcessId':F['sub'],'subProcessName':'Manufacturing Sub - How many sets the parts are enough for','nextExecute':False,'fields':[],'executeAllCount':50000})
f.show(); f._read(); print([ (c['filedValue'],c['conditionId'],c['filedTypeId']) for c in f.det[st].get('operateCondition',[[]])[0]], f.det[st].get('assignFieldIds'))
for w in (F['sub'],F['w1']):
    r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(re.sub(r'\s+',' ',r.stdout)[-330:],r.stderr[-300:])
print(F)

from fixlib import *
import copy
w=Sheet('Activity Plan Steps','CRM-B1','crm')
r=w.rule('Show assignee for Default User')
new=copy.deepcopy(r)
r['ruleItems']=[i for i in r['ruleItems'] if i['type']==1]
w.save_rule(r,'only shows Assigned To; that a person is needed is said by the new rule beside it')
A='6ab0cfab805aef703286d90d'
new.pop('ruleId'); new['name']='A step for a default user names the person'; new['type']=1; new['checkType']=0; new['hintType']=0
g=new['filters'][0]['groupFilters']; e=copy.deepcopy(g[0]); e.update(controlId=A,dataType=26,filterType=7,value='',values=[]); g.append(e)
new['ruleItems']=[{'type':6,'isAll':False,'controls':[{'isCustom':False,'controlId':A,'childControlIds':[],'permission':[],'type':'','value':''}],'message':'Please choose the person this step is assigned to.'}]
print(w.save_rule(new,'a step for a default user needs a person; the mark goes away when the person is chosen'))
print(json.dumps(w.rule(new['name']),ensure_ascii=False)[:1800])

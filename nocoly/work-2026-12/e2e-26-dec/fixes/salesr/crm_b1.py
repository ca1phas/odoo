"""E2E-CRM-B1: emptying the Contact of a lead no longer empties its e-mail and phone"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
CON='6aad117a805aef703286ac4d'; EM='6aad111d7d58b0f449314224'; PH='6aad111d7d58b0f449314225'; CEM='6aa8a452f363582dd37a50d9'; CPH='6aa8a452f363582dd37a50da'
L1="Contact's email (Service)"; L2="Contact's phone (Service)"
w=Sheet('Leads','E2E-CRM-B1','salesr'); names={c['controlName']:c['controlId'] for c in w.controls}
if L1 not in names:
    t=w.c("Contact's company key")
    def lk(name,src,typ): return {**{k:v for k,v in t.items() if k not in ('controlId','sourceControl','relationControls','alias','desc','hint','encryId')},'controlName':name,'sourceControlId':src,'sourceControlType':typ,'fieldPermission':'011','alias':''}
    names.update(w.add([lk(L1,CEM,5),lk(L2,CPH,3)],'Two hidden look-ups: the e-mail and the phone of the contact, for the form event of Contact'))
w.load()
for n in (L1,L2): c=w.c(n); say(n,c['controlId'],c['type'],c['fieldPermission'],c['dataSource'],c['sourceControlId'],c['strDefault'],c['row'])
import uuid
def cond(cid,typ): return {"controlId":cid,"dataType":typ,"spliceType":1,"filterType":8,"dateRange":0,"dateRangeType":3 if typ==29 else 0,"value":None,"values":[],"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":None}
def ev(name,conds,target,cid,rcid=''):
    grp={"controlId":None,"dataType":1,"spliceType":2,"filterType":0,"dateRange":0,"dateRangeType":0,"value":None,"values":None,"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":None,"advancedSetting":None,"isGroup":True,"groupFilters":conds,"emptyRule":None}
    return {"eventId":str(uuid.uuid4()),"eventType":"1","eventActions":[{"eventName":name,"filters":[{"valueType":"1","dataSource":None,"spliceType":"1","filterItems":[grp],"advancedSetting":None}],"actions":[{"actionType":"5","dataSource":None,"message":None,"actionItems":[{"controlId":target,"childControlIds":None,"type":"","value":json.dumps([{"rcid":rcid,"cid":cid,"staticValue":"","isAsync":False,"type":0}]),"isAll":False}],"advancedSetting":None,"isAll":False}]}]}
if __name__=='__main__' and 'go' in sys.argv:
    E=[ev('The email of the contact',[cond(CON,29),cond(names[L1],5)],EM,CEM,CON),ev('The phone of the contact',[cond(CON,29),cond(names[L2],3)],PH,CPH,CON)]
    def con(c): a=c['advancedSetting']; assert not a.get('custom_event'), a.get('custom_event'); a['custom_event']=json.dumps(E)
    def off(c): a=c['advancedSetting']; assert CON in a['defsource']; a['defsource']=''
    w.change({'Contact':con,'Email':off,'Phone':off},'The e-mail and the phone of the chosen contact come by a form event only when the contact has one; emptying the contact keeps what stands there')
    w.load(); [say(n,(w.c(n)['advancedSetting'].get('defsource'),(w.c(n)['advancedSetting'].get('custom_event') or '')[:60])) for n in ('Contact','Email','Phone')]

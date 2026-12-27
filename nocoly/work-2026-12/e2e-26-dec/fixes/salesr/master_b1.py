"""E2E-MASTER-B1: a contact or an address made from its company starts with the address of the company (Odoo: default_street … default_country_id)"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from fixlib import *
import uuid
CO='6aa8a452f363582dd37a50db'; F={'Street':('6aa8a452f363582dd37a50e2',2),'Street 2':('6aa8a452f363582dd37a50e3',2),'City':('6aa8a452f363582dd37a50e4',2),'State':('6aace6c3e54d2a34fa4e530c',29),'ZIP':('6aa8a452f363582dd37a50e6',2),'Country':('6aacb7e2e54d2a34fa4e42a4',29)}
def cond(cid,typ,op): return {"controlId":cid,"dataType":typ,"spliceType":1,"filterType":op,"dateRange":0,"dateRangeType":3 if typ==29 else 0,"value":None,"values":[],"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":None}
def ev(name,conds,items):
    grp={"controlId":None,"dataType":1,"spliceType":2,"filterType":0,"dateRange":0,"dateRangeType":0,"value":None,"values":None,"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":None,"advancedSetting":None,"isGroup":True,"groupFilters":conds,"emptyRule":None}
    return {"eventId":str(uuid.uuid4()),"eventType":"1","eventActions":[{"eventName":name,"filters":[{"valueType":"1","dataSource":None,"spliceType":"1","filterItems":[grp],"advancedSetting":None}],"actions":[{"actionType":"5","dataSource":None,"message":None,"actionItems":[{"controlId":t,"childControlIds":None,"type":"","value":json.dumps([{"rcid":r,"cid":c,"staticValue":"","isAsync":False,"type":0}]),"isAll":False} for t,r,c in items],"advancedSetting":None,"isAll":False}]}]}
E1=[ev('An empty address starts with the one of the company',[cond(CO,29,8)]+[cond(i,t,7) for i,t in F.values()],[(i,CO,i) for i,t in F.values()])]
if __name__=='__main__':
    w=Sheet('Contacts','E2E-MASTER-B1','salesr')
    def ch(c): a=c['advancedSetting']; assert a.get('custom_event') in (None,'','[]'),a.get('custom_event'); a['custom_event']=json.dumps(E1)
    w.change({CO:ch},'Choosing the company of a contact whose address is still empty puts the address of the company there, on the form')

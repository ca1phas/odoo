import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from master_b1 import *
def put(E,why):
    w=Sheet('Contacts','E2E-MASTER-B1','salesr')
    def ch(c): c['advancedSetting']['custom_event']=json.dumps(E)
    w.change({CO:ch},why)
if sys.argv[1]=='A': put([ev('An empty address starts with the one of the company',[cond(CO,29,8),cond(F['Street'][0],2,7)],[(F['Street'][0],CO,F['Street'][0]),(F['City'][0],CO,F['City'][0]),(F['State'][0],CO,F['State'][0]),(F['ZIP'][0],CO,F['ZIP'][0]),(F['Country'][0],CO,F['Country'][0])])],'trial: fewer conditions')
if sys.argv[1]=='B':
    w=Sheet('Contacts','LOOK','salesr'); L={k:w.c(f"Company's {k} (Service)")['controlId'] for k in F}; order=['Street','Street 2','City','ZIP','State','Country']
    put([ev('An empty address starts with the one of the company',[cond(CO,29,8)]+[cond(F[k][0],F[k][1],7) for k in order],[(F[k][0],'',L[k]) for k in order])],'Choosing the company of a contact whose address is still empty puts the address of the company there, on the form')
if sys.argv[1]=='C':      # which event of the section Address comes when the form opens?  Only for the own test company
    w=Sheet('Contacts','E2E-MASTER-B1','salesr'); L=w.c("Company's Street (Service)")['controlId']
    print([(c['controlName'],c['controlId'],c['type']) for c in w.controls if c['type'] in (22,52)][:12])
    A=[c for c in w.controls if c['controlName']=='Address' and c['type'] in (22,52)][0]; T={k:w.c(k)['controlId'] for k in ('Job Position','DUNS','GLN','City','ZIP')}
    only={**cond(L,2,2),'values':['5 Jalan Bunga']}; E=[]
    for k,(et,f) in enumerate(zip(('2','3','4','5','6'),('Job Position','DUNS','GLN','City','ZIP'))):
        e=ev('trial '+et,[only],[(T[f],'','')]); e['eventType']=et; e['eventActions'][0]['actions'][0]['actionItems'][0]['value']=json.dumps([{"rcid":"","cid":"","staticValue":"ev"+et,"isAsync":False,"type":0}]); E.append(e)
    def ch(c): assert c['advancedSetting'].get('custom_event') in (None,'','[]'); c['advancedSetting']['custom_event']=json.dumps(E)
    w.change({A['controlId']:ch},'trial on the own test company only: which event of a section comes when a form opens')
if sys.argv[1]=='D':
    w=Sheet('Contacts','E2E-MASTER-B1','salesr'); A=[c for c in w.controls if c['controlName']=='Address' and c['type'] in (22,52)][0]
    w.change({A['controlId']:lambda c:c['advancedSetting'].update(custom_event='')},'trial over: the section Address has no event')
KEY='6b2aee8460452c88e555c0b3'      # text field holding the own record id: empty while a contact is not saved yet
order=['Street','Street 2','City','ZIP','State','Country']; NAME='An empty address starts with the one of the company'
if sys.argv[1]=='E':
    w=Sheet('Contacts','E2E-MASTER-B1','salesr'); say(w.c(KEY)['controlName'],w.c(KEY)['type'],w.c(KEY)['dataSource'],w.c(KEY)['fieldPermission'])
    A=[c for c in w.controls if c['controlName']=='Address' and c['type']==22][0]; free=[cond(CO,29,8)]+[cond(F[k][0],F[k][1],7) for k in order]; items=[(F[k][0],CO,F[k][0]) for k in order]
    chosen=ev(NAME,free,items); shown=ev(NAME+' (new contact made from the company)',free+[cond(KEY,2,7)],items); shown['eventType']='2'
    w.change({CO:lambda c:c['advancedSetting'].update(custom_event=json.dumps([chosen])),A['controlId']:lambda c:c['advancedSetting'].update(custom_event=json.dumps([shown]))},'A new contact or address starts with the address of its company: when the company is chosen, and when the form is opened from the company')

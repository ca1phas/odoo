from fixlib import *
L=Sheet('Leads','CRM-G6','crm'); C=Sheet('Contacts')
for n in ('Orders','Activities'): print(n,L.c(n)['advancedSetting'].get('showtype'),L.c(n).get('sectionId'),L.c(n)['enumDefault2'])
h={c['controlName'] for c in L.controls}
CK=C.c('x' if 0 else [c for c in C.controls if c['controlName']=='Commercial key'][0]['controlId'])['controlId']
PRE=dict(fieldPermission='011',required=False,size=6)
def add(d,why):
    if d['controlName'] in h: return
    L.add([{**PRE,**d}],why)
add(dict(controlName='Record key (Service)',type=32,dataSource='$rowid$',alias='x_crm__record_key',advancedSetting={'analysislink':'1','sorttype':'en'}),'its own id, to compare')
add(dict(controlName="Contact's commercial key (Service)",type=30,dataSource=f"${L.c('Contact')['controlId']}$",sourceControlId=CK,sourceControlType=53,strDefault='00',alias='x_crm__commercial_key',advancedSetting={'analysislink':'1','sorttype':'en'}),'the company of the contact, or the contact itself')
L.load(); K=L.c('Record key (Service)')['controlId']; CC=L.c("Contact's commercial key (Service)")['controlId']; E=L.c('Email')['controlId']; P=L.c('Phone')['controlId']
FREE='|GMAIL.COM|GOOGLEMAIL.COM|YAHOO.COM|YAHOO.COM.MY|YMAIL.COM|HOTMAIL.COM|OUTLOOK.COM|OUTLOOK.MY|LIVE.COM|LIVE.COM.MY|MSN.COM|ICLOUD.COM|ME.COM|MAC.COM|AOL.COM|PROTON.ME|PROTONMAIL.COM|GMX.COM|MAIL.COM|ZOHO.COM|YANDEX.COM|QQ.COM|163.COM|126.COM|TM.NET.MY|STREAMYX.COM|'
def S(i): return f'CONCAT(${i}$,"")'
none=f'CONCAT("none ",${K}$)'; D=f'FIND(CONCAT(UPPER({S(E)}),"|"),"@","|")'
X={'Compared Email (Service)':('x_crm__similar_email',f'IF({S(E)}=="",{none},IF(INCLUDE("{FREE}",CONCAT("|",{D},"|")),UPPER({S(E)}),{D}))'),
   'Compared Phone (Service)':('x_crm__similar_phone',f'IF({S(P)}=="",{none},{S(P)})'),
   'Compared Contact (Service)':('x_crm__similar_contact',f'IF({S(CC)}=="",{none},{S(CC)})')}
for n,(al,ex) in X.items(): add(dict(controlName=n,type=53,enumDefault2=2,alias=al,dataSource=json.dumps({'type':'mdfunction','expression':ex,'status':1}),advancedSetting={'analysislink':'1','sorttype':'en'}),'what similar opportunities are compared by')
L.load()
# old records: the look-up stored once, the functions computed by a changed expression
L.change({"Contact's commercial key (Service)":{'strDefault':'10'}},'fill old records 1'); L.change({"Contact's commercial key (Service)":{'strDefault':'00'}},'fill old records 2'); time.sleep(8)
def ex(n,e): return {'dataSource':json.dumps({'type':'mdfunction','expression':e,'status':1})}
L.change({n:ex(n,f'CONCAT({e},"")') for n,(al,e) in X.items()},'compute old records')
for n in X: print(n,L.c(n)['controlId'],L.c(n)['dataSource'][:150])

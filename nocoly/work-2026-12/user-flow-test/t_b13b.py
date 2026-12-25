from fixlib import *
from fixlib import s
from hap_cli.core import page as P
import uuid, secrets, sys
PID='6aba250de320fa9d4cd87cbd'
p=P.get_page(s,PID); print('version',p['version'],{k:p.get(k) for k in ('createTime','updateTime','lastModifyTime')})
assert p['version']==int(sys.argv[1])
b=f'page.{PID}.v{p["version"]}.json'; json.dump(p,open(f'{FIX}/backup/{b}','w'),ensure_ascii=False)
app=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True,'getManager':False}); app=app.get('data',app)
W={x['workSheetName']:x for g in app['sections'] for q in [g]+(g.get('childSections')or[]) for x in q.get('workSheetInfo')or[] if x['status']==1 and x['type']==0}
PAL=['#4051B6','#3054EB','#2296F3','#1FBCD5','#4CAF50','#7DB421','#FC532E','#722ED1','#ba00da','#455A65','#ffa746','#D81029']
def btn(n,i): x=W[n]; return dict(id=secrets.token_hex(12),name=n,color=PAL[i%len(PAL)],icon='view_eye',action=2,value=x['workSheetId'],viewId='',openMode=1,param=None,config=dict(icon=x['icon'],iconUrl=x['iconUrl']),filterId=None,searchId=None,processId=None,btnId=None)
C=p['components']; T=next(c for c in C if c['type']==9); by={c.get('title'):c for c in C if c['type']==4}
def more(t,names,count=None,**lay):
    c=by[t]; have={x['value'] for x in c['button']['buttonList']}
    k=len(c['button']['buttonList'])
    for n in names:
        if W[n]['workSheetId'] not in have: c['button']['buttonList'].append(btn(n,k)); k+=1
    if count: c['button']['count']=count
    c['web']['layout'].update(lay)
more('CRM Setup',['Campaigns','Mediums','Sources'],4,w=24)
more('Sales Setup',['Pricelists','Delivery Methods','Delivery Price Rules'])
more('Finance Setup',['Currencies','Fiscal Positions','Reminder Levels','Rounding Methods','Reconciliation Models','Bank File Layouts','Analytic Accounts'],6,x=0,y=0,w=34)
more('Activities Setup',[],1,x=34,y=0,w=14)
more('Contacts & Products',['Companies','Country Groups','Industries','Bank Accounts','Attributes','Product Tags','Packaging Barcodes','Vendor Pricelists'],7,x=0,y=16,w=48)
more('Storage & Tracking',['Return Reasons'])
tabs=T['componentConfig']['tabs']
def tab(name,groups):
    t=next((x for x in tabs if x['name']==name),None)
    if t: return
    t=dict(id=str(uuid.uuid4()),name=name); tabs.append(t)
    for title,names,count,x,y,w in groups:
        c=copy.deepcopy(by['CRM Setup']); c['id']=str(uuid.uuid4()); c['tabId']=t['id']; c['title']=title; c['web']['title']=title; c['web']['layout'].update(x=x,y=y,w=w,h=16)
        c['button'].update(id=str(uuid.uuid4()),title=title,count=count,buttonList=[btn(n,i) for i,n in enumerate(names)]); C.append(c)
tab('Point of Sale',[('Point of Sale Setup',['POS Configs','POS Payment Methods','POS Categories','Product Combos','Coins & Bills','POS Notes','POS Presets','POS Printers'],4,0,0,24)])
tab('Manufacturing',[('Manufacturing Setup',['Work Centers','Operations','Work Center Tags','Productivity Losses'],2,0,0,16)])
tab('Repair & Maintenance',[('Repair Setup',['Repair Tags'],1,0,0,10),('Maintenance Setup',['Maintenance Teams','Equipment Categories','Maintenance Stages'],3,10,0,18)])
tab('Project',[('Project Setup',['Project Tags','Task Stages','Project Stages','Project Roles'],2,0,0,16)])
tab('Human Resources',[('Employees Setup',['Departments','Job Positions','Employee Tags','Work Locations','Working Schedules','Employment Types','Departure Reasons','Salary Structure Types'],4,0,0,24),('Time Off Setup',['Time Off Types','Accrual Plans','Mandatory Days','Public Holidays'],4,24,0,24),('Recruitment Setup',['Recruitment Stages','Applicant Tags','Refuse Reasons','Degrees','Job Boards','Job Tags','Recruitment Sources'],4,0,16,24)])
tab('Fleet',[('Fleet Setup',['Manufacturers','Models','Model Categories','Vehicle States','Vehicle Tags','Service Types'],3,0,0,18)])
lay=T['web']['layout']; lay['h']=35; lay['maxH']=35; lay['minH']=19
r=P.save_page(s,PID,version=p['version'],components=C,adjust_screen=p['adjustScreen'],url_params=p['urlParams'],config=p['config'],owner_app_id=APP)
n=P.get_page(s,PID); print('now',n['version'],len(n['components']),sum(len(c['button']['buttonList']) for c in n['components'] if c['type']==4),[x['name'] for x in next(c for c in n['components'] if c['type']==9)['componentConfig']['tabs']])
old={x['id']:x for c in json.load(open(f'{FIX}/backup/{b}'))['components'] if c['type']==4 for x in c['button']['buttonList']}; new={x['id']:x for c in n['components'] if c['type']==4 for x in c['button']['buttonList']}
print('old buttons kept', all(new.get(k)==v for k,v in old.items()), len(old))
change_log(kind='page',id=PID,name='Configuration Dashboard',finding='MASTER-B13',lane='master',what='the missing set-up lists added, six new tabs',before=b)

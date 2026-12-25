from fixlib import *
T='6aad0f727d58b0f4493141c4'; I='6aa90facf363582dd37a62f7'; O=ws_id('Orders')
TY,ST,PS='6aa9f847e54d2a34fa4dfeee','6aa9f847e54d2a34fa4dfeef','6ab357f3bd43f55762240c93'
TEAM,SP,REV,SO='6b2e30204c38d63d3e83fccf','6aa920d74a73a3142152e693','6ad9e5518b55cec05722026c','6ab2cbf2e43d174ab3cd77ab'
OT,OI='6ab0c0e7bd43f55762c783cb','6ab2cbf2e43d174ab3cd77aa'; MEM,LEAD,ACT='6aad0f72bd43f55762c7580f','6aad0f72bd43f55762c7580b','6aad0f72bd43f55762c75810'
def it(n,f,t,op,v=None):
    d={'type':t,'left':{'node':{'nodeAlias':n},'fieldId':f},'op':op}
    if v is not None: d['right']=v
    return d
fld=lambda n,f:{'kind':'field','node':n,'fieldId':f}
def one(a,name,ws,items): return {'nodeAlias':a,'nodeType':'get_single','name':name,'config':{'worksheet':ws,'ifEmpty':'continue','filter':{'logic':'and','items':items}}}
def up(a,name,v): return {'nodeAlias':a,'nodeType':'update_record','name':name,'config':{'worksheet':I,'target':{'node':'trigger'},'fields':[{'fieldId':TEAM,'value':v}]}}
lit={'kind':'literal','value':'1'}
path=lambda a,name,items,nodes:{'alias':a,'name':name,**({'condition':{'logic':'and','items':items}} if items else {}),'nodes':nodes}
nodes=[{'nodeAlias':'has','nodeType':'branch','name':'Has it a sales team?','config':{'mode':'exclusive','paths':[
 path('none','No',[it('trigger',TEAM,29,'eq',fld('trigger','rowid'))],[
  one('ord','Its sales order',O,[it('ord',OI,29,'eq',fld('trigger','rowid'))]),
  {'nodeAlias':'rev','nodeType':'get_relation','name':'The document it credits','config':{'worksheet':I,'target':{'node':'trigger'},'fields':[{'fieldId':REV}]}},
  {'nodeAlias':'whose','nodeType':'branch','name':'Where does its team come from?','config':{'mode':'exclusive','paths':[
   path('p1','The sales order',[it('ord',OT,29,'eq',fld('trigger','rowid'))],[up('u1','It takes the team of the sales order',fld('ord',OT))]),
   path('p2','The document it credits',[it('rev',TEAM,29,'eq',fld('trigger','rowid'))],[up('u2','It takes the team of the document it credits',fld('rev',TEAM))]),
   path('p3','The salesperson',[it('trigger',SP,26,'not_empty')],[
     one('mem','A team they are a member of',T,[it('mem',MEM,26,'eq',fld('trigger',SP)),it('mem',ACT,36,'checked')]),
     one('led','A team they lead',T,[it('led',LEAD,26,'eq',fld('trigger',SP)),it('led',ACT,36,'checked')]),
     one('fst','The first sales team',T,[it('fst',ACT,36,'checked')]),
     {'nodeAlias':'which','nodeType':'branch','name':'Which team is theirs?','config':{'mode':'exclusive','paths':[
       path('w1','One they are a member of',[it('mem','rowid',2,'not_empty')],[up('u3','It takes the team of the salesperson',{'kind':'record','node':'mem'})]),
       path('w2','One they lead',[it('led','rowid',2,'not_empty')],[up('u4','It takes the team the salesperson leads',{'kind':'record','node':'led'})]),
       path('w3','The first one',[it('fst','rowid',2,'not_empty')],[up('u5','It takes the first sales team',{'kind':'record','node':'fst'})]),
       path('w4','There is none',[],[])]}}]),
   path('p4','Nobody yet',[],[])]}}]),
 path('yes','Yes',[],[])]}}]
N='Invoicing - A customer document has a sales team, and the team its month'
if not os.path.exists('g15b.id'):
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','A customer invoice, credit note or sales receipt without a sales team takes the one of its sales order or of its salesperson. Once it is posted or paid, what the team invoiced this month is added up again.'],capture_output=True,text=True)
    j=json.loads(r.stdout); pid=j.get('id') or (j.get('data') or {}).get('id'); open('g15b.id','w').write(pid); change_log(kind='workflow',id=pid,name=N,finding='CRM-G15',lane='crm',what='new workflow',before=None)
pid=open('g15b.id').read().strip(); print(pid)
r=subprocess.run(['hap','--profile','nocoly','--json','workflow','node','batch-add',pid,'-a',I,'--trigger-worksheet',I,'--trigger-event','create_or_update','--trigger-fields',','.join([ST,PS,TEAM,SP,SO]),'--nodes',json.dumps(nodes)],capture_output=True,text=True)
j=json.loads(r.stdout) if r.stdout.strip().startswith('{') else {}; print(j.get('error') or j.get('aliasToNodeId') or r.stdout[-900:],r.stderr[-900:])

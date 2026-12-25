from fixlib import *
T='6aad0f727d58b0f4493141c4'; I='6aa90facf363582dd37a62f7'
TY,ST,PS,DT,AM,TEAM='6aa9f847e54d2a34fa4dfeee','6aa9f847e54d2a34fa4dfeef','6ab357f3bd43f55762240c93','6aa9f847e54d2a34fa4dfef0','6b2aa755bb0a1fd6d9c225c0','6b2e30204c38d63d3e83fccf'
INV='6b2e3023ee32e0febcf527fc'
P=lambda *o:[{'value':x} for x in o]
def roll(alias,name,types):
    n={'nodeAlias':alias}
    it=lambda f,op,v:{'type':{TEAM:29,DT:15}.get(f,11),'left':{'node':{'nodeAlias':alias},'fieldId':f},'op':op,'right':v}
    lit=lambda v:{'kind':'literal','value':v}
    return {'nodeAlias':alias,'nodeType':'rollup','name':name,'config':{'worksheet':I,'field':AM,'aggregate':'sum','filter':{'logic':'and','items':[
        it(TEAM,'eq',{'kind':'field','node':'sub_trigger','fieldId':'rowid'}),
        it(ST,'eq',lit('4524c691-8ce2-46bf-8a27-c2a857379a81')),
        it(TY,'in',lit(types)),
        it(PS,'in',lit(['e8a1d5f7-3c64-4b2e-9f80-6d7c1b3a5e92','5423c5b7-423e-5a2d-936a-1975ffbb15fa'])),
        it(DT,'gte',{'kind':'field','node':'days','fieldId':'first'}),
        it(DT,'lte',{'kind':'field','node':'days','fieldId':'today'})]}}}
code="const day = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);\noutput = { first: day.slice(0, 8) + '01', today: day };"
sub=[{'nodeAlias':'days','nodeType':'code','name':'The first day of the month and today','config':{'language':'javascript','inputs':[],'code':code,'test_values':{}}},
 roll('inv','Paid invoices and receipts of the team this month',['af9b889e-8e84-41ba-ac42-39a1b7a26039','82d8153e-55f1-4482-9990-7a8071f0a1b3']),
 roll('crn','Paid credit notes of the team this month',['eab71e3d-2d43-4cd3-af65-28c3f35ebd8c']),
 {'nodeAlias':'net','nodeType':'compute','name':'Invoiced less credited','config':{'mode':'number','formula':'$inv-number_fx_id$-$crn-number_fx_id$','null_zero':True,'precision':2}},
 {'nodeAlias':'w','nodeType':'update_record','name':'Note it on the team','config':{'worksheet':T,'target':{'node':'sub_trigger'},'fields':[{'fieldId':INV,'value':{'kind':'field','node':'net','fieldId':'number_fx_id'}}]}}]
nodes=[{'nodeAlias':'teams','nodeType':'get_multiple','name':'All sales teams','config':{'worksheet':T}},
 {'nodeAlias':'each','nodeType':'sub_process','name':'Add up each team','config':{'process':{'name':'CRM Sub - What a sales team invoiced this month','data_source':{'node':'teams'},'execute_type':3,'wait_complete':True,'nodes':sub}}}]
if len(sys.argv)<2:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','scheduled','-n','CRM - What the sales teams invoiced this month','-d','Every night: adds up what each sales team invoiced this month, so that a new month starts at zero.'],capture_output=True,text=True)
    j=json.loads(r.stdout); pid=j.get('id') or (j.get('data') or {}).get('id') or j.get('processId'); print(pid); open('g15.id','w').write(pid)
    change_log(kind='workflow',id=pid,name='CRM - What the sales teams invoiced this month',finding='CRM-G15',lane='crm',what='new workflow',before=None)
pid=open('g15.id').read().strip()
r=subprocess.run(['hap','--profile','nocoly','--json','workflow','node','batch-add',pid,'-a',T,'--trigger-schedule',json.dumps({"repeat":"daily","interval":1,"start_time":"2026-12-26 00:10"}),'--nodes',json.dumps(nodes)],capture_output=True,text=True); print(r.stdout[-1500:],r.stderr[-1500:])

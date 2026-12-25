from fixlib import *
import uuid
F='PRJ-B21'; L='sales2'
P=Sheet('Products',F,L); m=Sheet('Milestones',F,L); O=Sheet('Order Lines',F,L)
KEY='7d1c9e52-4b3a-5f86-a1d7-2e60c8b94f13'
if not any(o['key']==KEY for o in P.c('Track Service')['options']):
    def ch(c):
        c['options'].append({'key':KEY,'value':'Project Milestones','index':3,'isDeleted':False,'color':'','score':0.0,'hide':False})
        c['desc']='How the delivered quantity of this service is known: typed on the order, the hours recorded on it, or the milestones reached in its project.'
    P.change({'Track Service':ch},'new choice Project Milestones: reached milestones are the delivered quantity')
t=json.loads(json.dumps(Sheet('Tasks',F,L).c('6b2b297260452c88e5560594')['advancedSetting']))
names={c['controlName'] for c in m.controls}
if 'Project customer (Service)' not in names:
    m.add([{'controlName':'Project customer (Service)','type':30,'enumDefault':1,'dataSource':'$6b29200d60452c88e554abfe$','sourceControlId':'6b201ca7050e3b2a11d0d7ab','sourceControlType':29,'strDefault':'00','fieldPermission':'011','size':6,'alias':'x_milestones__project_partner_id','advancedSetting':{'sorttype':'en'}}],'the customer of its project, for the picker'); m.load()
if 'Sales Order Item' not in names:
    fl=json.loads(t['filters']); base=fl[0]
    trk=dict(base,controlId='6b2b29543c113f17705ff2d3',dataType=11,values=[KEY]); fl[-1]['dynamicSource'][0]['cid']=m.c('Project customer (Service)')['controlId']
    fl=fl[:3]+[trk]+fl[3:]
    a=dict(t,filters=json.dumps(fl),bidirectional='0',allowdelete='0')
    m.add([{'controlName':'Sales Order Item','type':29,'enumDefault':1,'dataSource':'6ab0c740e43d174ab37535b2','alias':'sale_line_id','size':6,'strDefault':'000','fieldPermission':'111','showControls':["6ab0c740e43d174ab37535b1","6ab0c864e43d174ab37535f8","6ab0c864e43d174ab37535fb","6ab0c864e43d174ab37535fd"],'desc':'The order line that is delivered when this milestone is reached. Only services tracked by Project Milestones can be chosen.','advancedSetting':a},
      {'controlName':'Quantity (%)','type':6,'dot':4,'alias':'quantity_percentage','size':3,'fieldPermission':'111','desc':'The share of the ordered quantity that counts as delivered once the milestone is reached.','advancedSetting':{'showtype':'0','roundtype':'2','thousandth':'1','suffix':'%','dotformat':'1','defsource':json.dumps([{'cid':'','rcid':'','staticValue':'100'}])}},
      {'controlName':'Order line it was on (Service)','type':2,'enumDefault':2,'alias':'x_milestone__order_line_was','size':6,'fieldPermission':'011','advancedSetting':{'sorttype':'en'}}],'a milestone names its order line and its share'); m.load()
    s0=m.c('Sales Order Item'); print(s0['controlId'],s0['advancedSetting'].get('bidirectional'),s0.get('sourceControlId'),len(json.loads(s0['advancedSetting']['filters'])))
if 'Ordered quantity (Service)' not in names:
    m.add([{'controlName':'Ordered quantity (Service)','type':30,'enumDefault':1,'dataSource':f"${m.c('Sales Order Item')['controlId']}$",'sourceControlId':'6ab0c864e43d174ab37535fb','sourceControlType':6,'strDefault':'00','dot':2,'fieldPermission':'011','size':6,'alias':'x_milestone__ordered_quantity','advancedSetting':{'sorttype':'en'}}],'ordered quantity of its order line'); m.load()
    m.add([{'controlName':'Quantity','type':31,'enumDefault':1,'enumDefault2':6,'dot':2,'dataSource':f"${m.c('Quantity (%)')['controlId']}$*${m.c('Ordered quantity (Service)')['controlId']}$/100",'alias':'product_uom_qty','size':3,'fieldPermission':'101','desc':'The quantity of the order line this share stands for.','advancedSetting':{'nullzero':'1','roundtype':'2','sorttype':'zh'}}],'what the share stands for'); m.load()
if not any(c['controlName']=='Milestones changed (Service)' for c in O.controls):
    O.add([{'controlName':'Milestones changed (Service)','type':2,'enumDefault':2,'alias':'x_sales__milestones_changed','size':6,'fieldPermission':'011','advancedSetting':{'analysislink':'1','sorttype':'en'}}],'a text that starts the count of its reached milestones')
m.load(); O.load()
m.change({'Sales Order Item':{'row':3,'col':0,'size':6},'Quantity (%)':{'row':3,'col':1,'size':3},'Quantity':{'row':3,'col':2,'size':3},'Tasks':{'row':4,'col':0}},'places on the form')
m.load(); print([(c['controlId'],c['controlName'],c['row'],c['col'],c['size'],c['type']) for c in m.controls])
print(O.c('Milestones changed (Service)')['controlId'],[ (o['value']) for o in O.c('Track Service')['sourceControl']['options']])

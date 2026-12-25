from m2_g3a import *
I=load(); B=I['B']; L=('MRP-B7','mrp2')
b=Sheet('By-products',*L)
b.change({'To Produce':{'row':5,'col':1},'Quantity Produced':{'row':6,'col':0},'Line of the Bill (Service)':{'row':8},'Share of the Bill (Service)':{'row':8},'State of the Order (Service)':{'row':9},'Quantity That Counts (Service)':{'row':9}},'places')
def ex(sfx):
    def ch(c):
        d=json.loads(c['dataSource']); e=d['expression']; e=e[:-2] if e.endswith('+0') else e; d['expression']=e+sfx; c['dataSource']=json.dumps(d)
    return ch
for x in('+0',''): b.change({'Quantity That Counts (Service)':ex(x)},'worked out on the by-products that exist')
w=Sheet('Manufacturing Orders',*L); rv=w.c(B['reverse']); print(rv['controlName'],rv['row'],rv['size'],rv['fieldPermission'],rv['advancedSetting'],rv['showControls'])
w.change({B['reverse']:{'row':11,'col':1,'size':12,'fieldPermission':'110','showControls':['6b29ff17bb0a1fd6d9c15f2e',B['To Produce'],B['Quantity Produced'],'6b29ff17bb0a1fd6d9c15f30','6b2b3d6dee32e0febcf13bc9'],
  'advancedSetting':{k:v for k,v in w.c('Components')['advancedSetting'].items() if k in('allowlink','searchrange','scanlink','scancontrol','showtype','sorttype','allowdelete','allowexport','allowedit','showquick','allowcancel')}}},'the table of by-products on the order')
base=dict(dateRange=0,dateRangeType=0,value='',minValue='',maxValue='',isAsc=False,dynamicSource=[],advancedSetting={},isGroup=False,groupFilters=[],emptyRule=0)
def one(c,dt,ft,vals=(),sp=1): return {**base,'controlId':c,'dataType':dt,'spliceType':sp,'filterType':ft,'values':list(vals),'value':(vals[0] if len(vals)==1 and dt!=30 else '')}
def grp(*cs): return {**base,'controlId':'','dataType':1,'spliceType':2,'filterType':0,'isGroup':True,'groupFilters':list(cs)}
def item(t,ids,msg=''): return {'type':t,'isAll':False,'controls':[{'controlId':i,'childControlIds':[],'isCustom':False,'permission':[],'type':'','value':''} for i in ids],'message':msg}
MO,TY,LN,ST,TP=B['Manufacturing Order'],B['Quantity Produced'],B['Line of the Bill (Service)'],B['State of the Order (Service)'],B['To Produce']
BILL,QTY,OP,PR,UN,SH='6b29ff17bb0a1fd6d9c15f32','6b29ff16bb0a1fd6d9c15f23','6b29ff17bb0a1fd6d9c15f34','6b29ff17bb0a1fd6d9c15f2e','6b29ff17bb0a1fd6d9c15f30','6b2b3d6dee32e0febcf13bc9'
END=['88d53add-4d58-458a-b11c-30c5a820eabe','2d33afcf-bb8a-4240-833d-b82078924793']
def rule(name,typ,flt,items,chk=0): return dict(name=name,type=typ,checkType=chk,hintType=0,disabled=False,filters=flt,ruleItems=items)
have={r['name'] for r in b.rules()}
R=[rule('A by-product of an order shows the order instead of the bill',0,[grp(one(MO,29,8))],[item(1,[MO,TP,TY]),item(2,[BILL,QTY,OP])]),
   rule('A by-product added on an order needs its quantity',0,[grp(one(MO,29,8),one(LN,2,7))],[item(5,[TY])]),
   rule('A by-product from the bill keeps its product and unit',0,[grp(one(LN,2,8))],[item(4,[PR,UN,MO])]),
   rule('A by-product of an ended order stays as it is',0,[grp(one(ST,11,2,END))],[item(4,[PR,UN,TY,SH,MO])]),
   rule('The quantity produced is not negative',1,[grp({**one(TY,6,15,['0'])})],[item(6,[TY],'Please enter a positive quantity.')],1)]
for r in R:
    if r['name'] not in have: b.save_rule(r,r['name'])
for r in b.rules(): print(r['ruleId'],r['name'],r['type'],[(i['type'],len(i['controls'])) for i in r['ruleItems']],r['disabled'])

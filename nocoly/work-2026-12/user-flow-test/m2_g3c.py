from m2_g3a import *
I=load(); w=Sheet('Manufacturing Orders','MRPB-G3','mrp2'); have={c['controlName']:c['controlId'] for c in w.controls}
def roll(name,rel,child,desc,alias,row,col):
    return dict(controlName=name,type=37,row=row,col=col,size=6,dot=2,enumDefault=5,enumDefault2=6,dataSource=f'${rel}$',sourceControlId=child,desc=desc,fieldPermission='100',alias=alias,advancedSetting={'roundtype':'2','sorttype':'zh','filters':'[]','prefix':'RM','thousandth':'0'})
COMP,WO='6b2b28234c38d63d3e7f9a57','6b29326260452c88e554ae64'
BOM,PROD,UOM='6b200bba6833155b66a63a3c','6b200bba6833155b66a63a3a','6b200bba6833155b66a63a3f'
if 'Planned Cost of Components' not in have:
    r=w.add([dict(controlName='Cost',type=22,row=17,col=0,size=12,fieldPermission='110',enumDefault2=1,advancedSetting={'theme':'#1677ff','color':'var(--color-text-title)','sorttype':'zh'}),
      roll('Planned Cost of Components',COMP,I['C']['Planned Cost'],'What the components of this order should cost.','x_planned_cost_components',18,0),
      roll('Real Cost of Components',COMP,I['C']['Real Cost'],'What the components that were used are worth.','x_real_cost_components',18,1),
      roll('Planned Cost of Operations',WO,I['W']['Planned Cost'],'What the work orders should cost.','x_planned_cost_operations',19,0),
      roll('Real Cost of Operations',WO,I['W']['Real Cost'],'What the work on this order has cost so far.','x_real_cost_operations',19,1),
      lk('Extra Cost of the Bill (Service)',BOM,'6b2b3d723c113f1770605fc6',8,'What making one costs on top of the components and the work.','x_bom_extra_cost',22,0),
      lk('Unit Factor (Service)',UOM,'6aa8d19a4a22ad87b728cb79',6,'How the unit of this order counts.','x_unit_factor',22,1),
      lk("Factor of the Product's Unit (Service)",PROD,'6b2a24cd60452c88e554f910',6,'How the unit of the product counts.','x_product_unit_factor',23,0)],'the Cost part of a manufacturing order')
    keep('M',r); I=load()
w.load(); have={c['controlName']:c['controlId'] for c in w.controls}; n=lambda k:'SUM($'+have[k]+'$)'
UF,PF,EX=n('Unit Factor (Service)'),n("Factor of the Product's Unit (Service)"),n('Extra Cost of the Bill (Service)')
f=f'IF(OR({UF}<=0,{PF}<=0),1,{UF}/{PF})'
if 'Planned Extra Cost' not in have:
    r=w.add([ff('Planned Extra Cost',f'SUM($6b200bba6833155b66a63a3e$)*{f}*{EX}','The extra cost of the bill for the quantity to produce.','x_planned_cost_extra',20,0),
      ff('Real Extra Cost',f'IF($6b200bba6833155b66a63a39$=="Done",SUM($6b200bba6833155b66a63a41$)*{f}*{EX},0)','The extra cost of the bill for the quantity that was made.','x_real_cost_extra',20,1)],'extra cost')
    keep('M',r); w.load(); have={c['controlName']:c['controlId'] for c in w.controls}
if 'Planned Cost' not in have:
    t=lambda a:'+'.join(n(f'{a} {k}') for k in ('Cost of Components','Cost of Operations','Extra Cost'))
    r=w.add([ff('Planned Cost',t('Planned'),'What this order should cost: components, work and extra cost.','x_planned_cost',21,0),
      ff('Real Cost',t('Real'),'What this order has cost: the components used, the work and the extra cost. It is complete when the order is done.','x_real_cost',21,1)],'totals')
    keep('M',r)
names=['Extra Cost of the Bill (Service)','Unit Factor (Service)',"Factor of the Product's Unit (Service)"]
def show(rel,new,after):
    def ch(c):
        L=[x for x in c['showControls'] if x not in new]; k=L.index(after)+1; c['showControls']=L[:k]+new+L[k:]
    return ch
w.change({'Components':show(COMP,[I['C']['Planned Cost'],I['C']['Real Cost']],'6b2b28263c113f17705febbf'),'Work Orders':show(WO,[I['W']['Planned Cost'],I['W']['Real Cost']],'6b29326260452c88e554ae6c')},'the cost columns in both tables')
for v in ('10','00'): w.change({k:{'strDefault':v} for k in names},'look-ups filled on the orders that exist')

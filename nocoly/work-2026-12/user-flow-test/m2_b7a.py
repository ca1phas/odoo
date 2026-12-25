from m2_g3a import *
from fixlib import _rel_ids,_sig,_keys,_ws
import uuid
from hap_cli.core.app_creator.fields import bidirectional_relation_control
L=('MRP-B7','mrp2'); MOI='6b200bba6833155b66a63a2e'; BOM='6b200bba6833155b66a63a3c'
w=Sheet('Manufacturing Orders',*L); h={c['controlName']:c['controlId'] for c in w.controls}
if "Bill's Quantity (Service)" not in h:
    r=w.add([lk("Bill's Quantity (Service)",BOM,'6b200b777b41a95eb722be22',6,'How many the bill makes.','x_bom_qty',23,1),
             lk("Bill's Unit Factor (Service)",BOM,'6b2b5e9a4c38d63d3e808983',6,"How the bill's unit counts.",'x_bom_unit_factor',24,0),
             dict(controlName='By-products Listed (Service)',type=36,row=24,col=1,size=6,fieldPermission='011',alias='x_byproducts_listed',desc='The by-products of this order stand on the order itself.',advancedSetting={'showtype':'0','sorttype':'zh'})],'helpers for the by-products of an order')
    keep('M7',r); w.load(); h={c['controlName']:c['controlId'] for c in w.controls}
n=lambda k:'SUM($'+h[k]+'$)'
if 'Share of the Bill (Service)' not in h:
    q=f'IF($6b200bba6833155b66a63a39$=="Done",SUM($6b200bba6833155b66a63a41$),SUM($6b200bba6833155b66a63a3e$))'
    x=f'IF(OR({n(chr(66)+"ill"+chr(39)+"s Quantity (Service)")}<=0,{n("Bill"+chr(39)+"s Unit Factor (Service)")}<=0,{n("Unit Factor (Service)")}<=0),0,{q}*{n("Unit Factor (Service)")}/{n("Bill"+chr(39)+"s Quantity (Service)")}/{n("Bill"+chr(39)+"s Unit Factor (Service)")})'
    r=w.add([ff('Share of the Bill (Service)',x,'How many times the bill this order is.','x_bom_share',25,0,perm='011',dot=9)],'how many times the bill an order is'); keep('M7',r)
for v in ('10','00'): w.change({k:{'strDefault':v} for k in ("Bill's Quantity (Service)","Bill's Unit Factor (Service)")},'look-ups filled on the orders that exist')
M7=load()['M7']
b=Sheet('By-products',*L); h={c['controlName']:c['controlId'] for c in b.controls}
if 'Manufacturing Order' not in h:
    lock(b.id,*L)
    try:
        bk=b._backup('fields',b.controls); before={c['controlId']:_sig(c) for c in b.controls}
        rn=bidirectional_relation_control('Manufacturing Order',target_worksheet_id=MOI,host_worksheet_id=b.id,forward_id=str(uuid.uuid4()),reverse_id=str(uuid.uuid4()),reverse_name='By-Products',multi=False,display='dropdown',reverse_display='tab_table',reverse_show_control_ids=['6b29ff17bb0a1fd6d9c15f2e','6b29ff17bb0a1fd6d9c15f30','6b2b3d6dee32e0febcf13bc9'])
        rn.update(row=5,col=0,size=6,alias='production_id',desc='The manufacturing order this by-product comes out of.',fieldPermission='111',strDefault='000')
        rn['sourceControl'].update(fieldPermission='110',alias='move_byproduct_ids',desc='What comes out of this order besides the product. The list is made when the order is confirmed.')
        r=_ws.save_controls(s,b.id,_rel_ids(copy.deepcopy(b.controls))+[rn],version=b.version)
        if isinstance(r,dict) and r.get('code') not in (None,1): raise Stop('refused '+json.dumps(r)[:300])
        b.load(); after={c['controlId']:_sig(c) for c in b.controls}
        for i in set(before)|set(after):
            if before.get(i)!=after.get(i): print((after.get(i) or before.get(i))['controlName'],i,_keys(before[i],after.get(i,{}))[:6] if i in before else 'NEW')
        change_log(kind='fields',id=b.id,name=b.name,finding=L[0],lane=L[1],steps=['Manufacturing Order'],what='a by-product can belong to an order; new two-way relation',backup=bk)
    finally: unlock(b.id)
    m=b.c('Manufacturing Order'); keep('B',{'Manufacturing Order':m['controlId'],'reverse':m['sourceControlId']}); h={c['controlName']:c['controlId'] for c in b.controls}
R=h['Manufacturing Order']
if 'Quantity Produced' not in h:
    r=b.add([dict(controlName='Quantity Produced',type=6,row=2,col=2,size=6,dot=4,fieldPermission='111',alias='quantity',desc='What really comes out of the order. Leave it empty when it is as planned.',advancedSetting={'showtype':'0','roundtype':'2','thousandth':'0','sorttype':'zh','numshow':'0','dotformat':'1'}),
      dict(controlName='Line of the Bill (Service)',type=2,row=6,col=0,size=6,enumDefault=2,fieldPermission='011',alias='x_bom_line',desc='The by-product of the bill this line was made from.',advancedSetting={'sorttype':'zh'}),
      lk('Share of the Bill (Service)',R,M7['Share of the Bill (Service)'],53,'How many times the bill the order is.','x_bom_share',6,1),
      lk('State of the Order (Service)',R,'6b200bba6833155b66a63a39',11,'The state of the manufacturing order.','x_order_state',7,0)],'the quantity of a by-product on an order'); keep('B',r)
    b.load(); h={c['controlName']:c['controlId'] for c in b.controls}
if 'To Produce' not in h:
    q,ty,ln,sh=('$'+h[k]+'$' for k in ('Quantity','Quantity Produced','Line of the Bill (Service)','Share of the Bill (Service)'))
    r=b.add([ff('To Produce',f'IF(CONCAT({ln},"")=="",SUM({ty}),ROUND(SUM({q})*SUM({sh}),4))','What should come out for the quantity of the order.','product_uom_qty',2,1,perm='101',dot=4),
      ff('Quantity That Counts (Service)',f'IF(CONCAT($'+R+f'$,"")=="",SUM({q}),IF(CONCAT({ty},"")=="",SUM({q}),SUM({ty})))','Above zero when the by-product takes its share of the cost.','x_counting_qty',7,1,perm='011',dot=4)],'the planned quantity on an order'); keep('B',r)
print(load())

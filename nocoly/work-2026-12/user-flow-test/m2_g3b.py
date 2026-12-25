from m2_g3a import *
C='6b2b281ebb0a1fd6d9c2763d'
w=Sheet(C,'MRPB-G3','mrp2'); i={c['controlName']:c['controlId'] for c in w.controls}
n=lambda k:'$'+i[k]+'$'
UF,PF=n('Unit Factor (Service)'),n("Factor of the Product's Unit (Service)")
f=f'IF(OR(SUM({UF})<=0,SUM({PF})<=0),1,SUM({UF})/SUM({PF}))'
cost=f"SUM({n('Cost of the Product (Service)')})"
V=n('Value Used (Service)'); Q='SUM($6b2b28263c113f17705febbe$)'; T='$6b2b28234c38d63d3e7f9a5a$'; ST='$6b2b28263c113f17705febbf$'
if 'Planned Cost' not in i:
    r=w.add([ff('Planned Cost',f'SUM({T})*{f}*{cost}','The quantity to consume at the cost of the product.','x_planned_cost',5),
             ff('Real Cost',f'IF(SUM({V})!=0,ABS(SUM({V})),IF(CONCAT({ST},"")=="Done",{Q}*{f}*{cost},0))','What the goods that were used are worth.','x_real_cost',5,1)],'planned and real cost of a component')
    keep('C',r)
# look-ups on old records: strDefault 10, back to 00
names=['Cost of the Product (Service)',"Factor of the Product's Unit (Service)",'Unit Factor (Service)','Value Used (Service)']
for v in ('10','00'): w.change({k:{'strDefault':v} for k in names},'look-ups filled on the lines that exist')

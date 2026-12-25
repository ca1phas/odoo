from fixlib import *
sys.path.insert(0,'purchase-work'); from dup import rows
log_fix('purchase','MRP-B11','done','A manufacturing order made for a sales order (Replenish on Order) now names that order in Sales Order, and the sales order lists it under Other Info > Manufacturing Orders.','按订单补货生成的生产订单现在会填上「销售订单」，销售订单的「其他信息」里也能看到这些生产订单。',objects=['workflow Inventory Reordering: Order 6ac5be1dacc2cad9b036c5d4 (five new steps that read the operation the rule was made for, two code steps extended)'],undo="undo('6ac5be1dacc2cad9b036c5d4','6b2cbb9fe4b29d3f7d5f817f')",test='S00865: 2 TEST UAT MRP Cabinet, Confirm; then raised to 3; Other Info opened on screen; run history',seen='WH/MO/00232 (2) came within 20 s with Sales Order S00865 and Source S00865, WH/MO/00233 (1) after the raise; both listed on the order; all runs done.',left='Not tried: an order for a sub-assembly (its rule stood on Manual) and a backorder; both take Sales Order from the order they come from. Older manufacturing orders keep an empty Sales Order.',records=['S00865','WH/MO/00232','WH/MO/00233','REO/00155'])
o=Sheet('Orders').c('Source in Reports'); print({k:v for k,v in o.items() if v not in (None,'',[],{},False,0)})
w=Sheet('Storage Capacity Lines','WMS-B1','purchase'); sib=w.c('Capacity for the Same Product or Package Type (Service)')
cat,prod,pack='6ac3276c5e337edf2bf1c00a','6ac3276c5e337edf2bf1c006','6ac3276c5e337edf2bf1c004'
def ds(x=''):
    d=json.loads(o['dataSource']); d['expression']=f'IF(OR(CONCAT(${cat}$,"")=="",CONCAT(${prod}$,${pack}$,"")==""),"",CONCAT(${cat}$,"|",${prod}$,"|",${pack}${x}))'; return json.dumps(d)
new=copy.deepcopy(o); [new.pop(k,None) for k in ('controlId','alias','sectionId','row','col','version')]
new.update(controlName='One Capacity per Product or Package Type (Service)',alias='x_capacity_key',dataSource=ds(),fieldPermission='011',hint='',desc='',row=9999,col=0,sectionId=sib.get('sectionId') or '')
r=w.add([new],'Hidden key of category with product or package type, for the unique index'); fid=list(r.values())[0]; print(fid)
c=w.c(fid); print(c['type'],c['fieldPermission'],c['dataSource'][:400])
row=max(x['row'] for x in w.controls if x['row']<9999)
w.change({fid:{'dataSource':ds(',"."'),'row':row+1,'col':0,'size':12}},'the key is worked out on the existing lines, placed below the other helper')
time.sleep(6)
for x in rows(w.id)[:25]: print(x['rowid'][:8],x.get(fid))

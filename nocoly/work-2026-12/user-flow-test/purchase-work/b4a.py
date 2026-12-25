from fixlib import *
P=Sheet('Purchase Orders','PURCHASE-B4','purchase'); L=Sheet('Purchase Order Lines','PURCHASE-B4','purchase')
new=[L.c('Price to Compare (MYR)')['controlId'],L.c('The Same Product on Other Orders')['controlId']]
disc=L.c('Expected Arrival')['controlId']
def ch(c):
    sc=[i for i in c['showControls'] if i not in new]; k=sc.index(disc); c['showControls']=sc[:k]+new+sc[k:]
    a=c['advancedSetting']; so=[i for i in json.loads(a['controlssorts']) if i not in new]; k=so.index(disc); a['controlssorts']=json.dumps(so[:k]+new+so[k:])
print(P.c('Order Lines')['advancedSetting'].get('widths'), {k:v for k,v in P.c('Order Lines')['advancedSetting'].items() if k in('hidecolumn','titlewrap','fixedcolumncount','layercontrolid','h5showtype')})
P.change({'Order Lines':ch},'the line window shows the same product on other orders and the price to compare')

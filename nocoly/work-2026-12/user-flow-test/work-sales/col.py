from fixlib import *
log_fix('sales','SALES-G2','done','An order whose delivery was closed short now reads Fully Invoiced once what was delivered is invoiced and no delivery is open any more. This is for goods invoiced on delivered quantities. It also follows when the rest is cancelled after invoicing.','送货提前结束的订单，已送的数量开完发票、并且没有未完成的送货单时，现在会显示 Fully Invoiced。适用于按已交货数量开票的货物。先开票、后取消剩余送货也一样。',
 objects=['field Order Lines / Line Invoice Status 6ab2d0727d58b0f4498fcf93',"field Order Lines / Order's Delivery Status (Service) 6b2e1749bb0a1fd6d9c6d51d (new, hidden)",'workflow Orders: Invoice Status follows the order\'s own Status 6ab2d2c0a2c872a5c14057fc'],
 undo="undo('6ab2d2c0a2c872a5c14057fc','6b2bc798f628c04aa3a8d343'); the old formula of Line Invoice Status is in fixes/backup (fields of Order Lines, 25 Dec 15:12)",
 test='Order 5 chairs, 3 delivered with No Backorder, Create Invoice. Second order with 5 chairs and a desk: 3 delivered with a backorder, invoiced, then the backorder cancelled.',
 seen='S00930: To Invoice, then Fully Invoiced. S00932: Nothing to Invoice while the backorder was open, Fully Invoiced after it was cancelled. All runs done.',
 left='Orders from before, such as S00749, keep Nothing to Invoice until one of their lines or their delivery status changes.', records=['S00930 beef43f1-b615-4994-9822-3896957b078c','S00932 5e97c6f5-70a0-47e5-953d-d2802fd15596'])
A,F,AV,R='6afabc374343031028c48153','6afabc374343031028c48152','6afabc374343031028c48151','6b2530753c113f17705cf194'
o=Sheet('Orders','SALESB-G1','sales')
def ch(c):
    l=json.loads(c['advancedSetting']['controlssorts'])
    for x in (F,A): 
        if x not in l: l.insert(l.index(AV)+1,x)
    if R not in l: l.insert(l.index('6b2bb63860452c88e558016f'),R)
    c['advancedSetting']['controlssorts']=json.dumps(l); c['showControls']=c['showControls']+[x for x in (A,F,R) if x not in c['showControls']]
o.change({'6ab0c740e43d174ab37535b0':ch},'Available, Forecasted Stock and Route are columns of the order lines')
w=Sheet('Order Lines','SALESB-G1','sales'); print({k:(w.c(k)['controlName'],w.c(k)['desc'],w.c(k)['hint'],w.c(k)['fieldPermission'],w.c(k)['alias']) for k in(A,F,R)})
print(json.dumps(w.rule("A goods line is delivered by its delivery"),ensure_ascii=False)[:1500])

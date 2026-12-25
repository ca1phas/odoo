import json,glob
for lane,ids in (('wms','WMSB-B7 WMSC-B1'),('wms2','WMSB-B7 WMSC-B1'),('wms3','WMSB-B7 WMSC-B1'),('mrp','MRP-B19'),('mrp2','MRP-B19'),('extra','')):
    try: L=[json.loads(x) for x in open(f'fixes/{lane}.jsonl')]
    except Exception as e: print(lane,e); continue
    for l in L:
        if l['id'] in ids.split():
            print('=====',lane,l['id'],l['state'],l['at']); 
            for k in ('test','seen','left','undo','records','objects'): print(k,':',l.get(k))

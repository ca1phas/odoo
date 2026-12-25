from fixlib import *
w=Sheet('Orders','MASTER-B3','sales'); c=w.c('Customer'); print({k:v for k,v in c['advancedSetting'].items() if 'show' in k or 'search' in k or 'cover' in k}, c.get('showControls'), c.get('attribute'))
for n in ['Invoice Address','Delivery Address']:
    try: c=w.c(n); print(n,{k:v for k,v in c['advancedSetting'].items() if 'show' in k or 'search' in k},c.get('showControls'))
    except Exception as e: print(n,e)

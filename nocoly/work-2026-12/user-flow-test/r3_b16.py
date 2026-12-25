from fixlib import *
w=Sheet('Leads','CRM-B16','crm'); OLD,NEW='6ab0cbf4bd43f55762c78575','6b1ff6527b41a95eb722b976'
for v in w.views():
    d=w.view(v['viewId']); a=d['advancedSetting']; hit=[k for k,x in a.items() if OLD in str(x)]
    if hit: print(v['name'],hit)
v=w.view('Forecast'); a=v['advancedSetting']
for k in ('actioncolumn','detailgroup'): a[k]=a[k].replace(OLD,NEW)
v['editAdKeys']=['actioncolumn','detailgroup']
w.save_view(v,['advancedSetting'],'Forecast cards and records offer New Quotation instead of the retired Quotation button')
v=w.view('Forecast')['advancedSetting']; print(v['actioncolumn'],v['detailgroup'],len(v))

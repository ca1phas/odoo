from fixlib import *
w=Sheet('Purchase Orders','PURCHASE-B17','purchase'); v=w.view('6b1fb87d6833155b66a62c06')
for x in v['fastFilters'][:2]:
    assert x['controlId'] in ('6b1fa881a62994a5e39a2c21','6b1fa881a62994a5e39a2c30') and x['filterType']==0
    x['filterType']=2; x['advancedSetting']={'allowitem':'2' if x['controlId'].endswith('2c21') else '1','direction':'1'}
w.save_view(v,['fastFilters'],'Quick filters Status (several) and Billing Status offer their choices')

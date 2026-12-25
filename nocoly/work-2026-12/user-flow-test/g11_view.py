from fixlib import *
w=Sheet('Leads','CRM-G11','crm'); v=w.view('Forecast'); F=v['filters']; frm=[x for x in F if x['filterType']==34][0]; act=[x for x in F if x['dataType']==36][0]
empty={**copy.deepcopy(frm),'filterType':7,'dateRange':0,'dateRangeType':0,'spliceType':2}; frm={**frm,'spliceType':2}
grp={'controlId':'','dataType':0,'spliceType':1,'filterType':0,'dateRange':0,'dateRangeType':0,'value':'','values':[],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':True,'emptyRule':0,'groupFilters':[frm,empty]}
v['filters']=[grp,act]; w.save_view(v,['filters'],'Forecast: every month from this one on, and the opportunities without a closing date')
v=w.view('Forecast'); v['viewControl']=w.c('Closing Month')['controlId']; w.save_view(v,['viewControl'],'Forecast: columns by month and year')
v=w.view('Forecast'); d=v['displayControls']; v['displayControls']=[w.c('Prorated Revenue')['controlId']]+d; w.save_view(v,['displayControls'],'Forecast: the card shows Prorated Revenue')
v=w.view('Forecast'); v['advancedSetting'].update(navempty='1',navshow='1'); v['editAdKeys']=['navempty','navshow']; w.save_view(v,['advancedSetting'],'Forecast: months with opportunities, and the column without a month')
v=w.view('Forecast'); print(json.dumps(v['filters'])[:900], v['viewControl'],v['displayControls'],v['advancedSetting'])

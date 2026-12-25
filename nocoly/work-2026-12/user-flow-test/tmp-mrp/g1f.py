exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
def base(c,**k):
    n={x:copy.deepcopy(c[x]) for x in ('type','enumDefault','enumDefault2','sourceControlType','strDefault','advancedSetting','unit','dot') if x in c}; n.update(row=9999,col=0,size=6,fieldPermission='011',desc='',**{}); n.update(k); return n
wo=Sheet('Work Orders','MRPB-G1','mrp'); wc=Sheet('Work Centers','MRPB-G1','mrp'); wd=Sheet('Work Details','MRPB-G1','mrp'); mo=Sheet('Manufacturing Orders','MRPB-G1','mrp')
has=lambda w,n: next((c['controlId'] for c in w.controls if c['controlName']==n),None)
SCH=ws_id('Working Schedules'); KEY=copy.deepcopy(wo.c('Expense account key'))
if not has(wc,'Working Hours'):
    rel=wc.c('Expense Account'); n=base(rel,controlName='Working Hours',alias='resource_calendar_id',dataSource=SCH,sourceControlId='',showControls=[],fieldPermission='111',desc='The days and hours in which work can be planned here. Empty: work is planned day and night.')
    n['advancedSetting']={k:v for k,v in n['advancedSetting'].items() if k not in('filters','defsource')}; n['advancedSetting'].update(bidirectional='0',filters=json.dumps([{"controlId":"6b2a77e93c113f17705f9118","filterType":2,"dataType":36,"spliceType":1,"dateRange":0,"dateRangeType":0,"values":["1"],"value":"1","isAsc":False,"dynamicSource":[],"isGroup":False}]))
    wc.add([n],'the hours in which a work center can be planned')
    wc.load()
if not has(wc,'Working Hours key (Service)'):
    wc.add([base(KEY,controlName='Working Hours key (Service)',dataSource=f"${has(wc,'Working Hours')}$",sourceControlId='6b2a77e93c113f17705f9119',strDefault='00')],'hidden look-up for the plan')
if not has(wo,'Planned Start'):
    ws_=wo.c('Working Since'); a=dict(ws_['advancedSetting'])
    wo.add([base(ws_,controlName='Planned Start',alias='date_planned_start',fieldPermission='111',desc='When this work is planned to begin.',advancedSetting=a),base(ws_,controlName='Planned End',alias='date_planned_finished',fieldPermission='111',desc='When this work is planned to be finished.',advancedSetting=a),
            base(KEY,controlName='Work Center key (Service)',dataSource=f"${WF['wc']}$",sourceControlId='6b2b5e9460452c88e556ed5b',strDefault='00')],'planned start and end of a work order'); wo.load()
if not has(wd,'Schedule key (Service)'):
    wd.add([base(KEY,controlName='Schedule key (Service)',dataSource='$6b2a77ec4c38d63d3e7f3f0f$',sourceControlId='6b2a77e93c113f17705f9119',strDefault='00')],'hidden look-up for the plan')
if not has(mo,'# Planned Work Orders (Service)'):
    r=mo.c('# Work Orders'); n=base(r,controlName='# Planned Work Orders (Service)',dataSource=r['dataSource'],sourceControlId=r['sourceControlId'])
    n['advancedSetting']['filters']=json.dumps([{"controlId":has(wo,'Planned End'),"filterType":8,"dataType":16,"spliceType":1,"dateRange":0,"dateRangeType":0,"values":[],"value":"","isAsc":False,"dynamicSource":[],"isGroup":False,"groupFilters":None}])
    mo.add([n],'counts the planned work orders')
for w in (wc,wo,wd,mo):
    w.load()
    for c in w.controls:
        if c['controlName'] in('Working Hours','Working Hours key (Service)','Planned Start','Planned End','Work Center key (Service)','Schedule key (Service)','# Planned Work Orders (Service)'): print(w.name,c['controlName'],c['controlId'],c['type'],c['dataSource'],c['sourceControlId'],c['fieldPermission'],c['advancedSetting'].get('filters','')[:120])
print([(c['controlName'],c['row'],c['col'],c['size']) for c in wc.controls if c['row']<60])

from fixlib import *
import sys
def af(cid,val='1',ft=2): return {'controlId':cid,'dataType':36,'spliceType':1,'filterType':ft,'dateRange':0,'dateRangeType':0,'value':val,'values':[val],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}
A={w:Sheet(w).c('Active')['controlId'] for w in ('Stages','Sources','Activity Plans')}
part=sys.argv[1]
if part=='views':
    for wn in A:
        W=Sheet(wn,'CRM-G1','crm'); v=W.view(wn)
        if not v.get('filters'): v['filters']=[af(A[wn])]; W.save_view(v,['filters'],'without the archived ones')
        if not any(x['name']=='Archived' for x in W.views()):
            t=W.c([c for c in W.controls if c.get('attribute')==1][0]['controlId'])['controlId']
            s.api_call('Worksheet','SaveWorksheetView',{'appId':APP,'worksheetId':W.id,'viewId':'','name':'Archived','viewType':0,'filters':[af(A[wn],'1',6)],'sortCid':'','sortType':0,'controls':[],'displayControls':[],'showControls':[],'advancedSetting':{'navempty':'1','enablerules':'1','detailbtns':'[]','listbtns':'[]','hidebtn':'1'}})
            W.load(); print('new view',wn,W.view('Archived')['viewId'],[(x['controlId'][-4:],x['filterType'],x['values']) for x in W.view('Archived')['filters']]); change_log(kind='view',id=W.id,name=wn,finding='CRM-G1',lane='crm',steps=['Archived'],what='new view',before='')
        print(wn,[(x['name'],x['viewId']) for x in W.views()])
if part=='pick':
    for wn,fn_ in (('Leads','Source'),('Orders','Source'),('Recruitment Sources','Source'),('Applicants','Source')):
        W=Sheet(wn,'CRM-G1','crm'); c=W.c(fn_); assert c['dataSource']==ws_id('Sources')
        if A['Sources'] in (c['advancedSetting'].get('filters') or ''): continue
        W.change({c['controlId']:{'advancedSetting':{'filters':json.dumps([{**af(A['Sources']),'minValue':None,'maxValue':None,'advancedSetting':None,'groupFilters':None}])}}},'archived sources are not offered')
    W=Sheet('Leads','CRM-G1','crm'); c=W.c('Stage'); fl=json.loads(c['advancedSetting']['filters'])
    if A['Stages'] not in json.dumps(fl):
        for g in fl: g['groupFilters'].append({**af(A['Stages']),'minValue':None,'maxValue':None})
        W.change({'Stage':{'advancedSetting':{'filters':json.dumps(fl)}}},'archived stages are not offered')
    r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':W.id}); q=[x for x in r.get('data',r)['queries'] if x['id']=='6b2bb1ecbb0a1fd6d9c46ef6'][0]
    json.dump(q,open('fixes/backup/query.6b2bb1ecbb0a1fd6d9c46ef6.json','w'))
    if A['Stages'] not in json.dumps(q['items']):
        q['items'].append(af(A['Stages'])); s.api_call('Worksheet','SaveQuery',{k:q[k] for k in ('id','worksheetId','controlId','controlType','sourceId','sourceType','items','configs','moreType','recordsNotFound','queryCount','resultType','eventType','moreSort')}); change_log(kind='query',id=q['id'],name='Leads: first stage',finding='CRM-G1',lane='crm',what='archived stages are skipped',before='fixes/backup/query.6b2bb1ecbb0a1fd6d9c46ef6.json')
if part=='board':
    W=Sheet('Leads','CRM-G1','crm')
    for n in ('My Pipeline','Pipeline'):
        v=W.view(n); a=dict(v['advancedSetting']); a.update(navshow='3',navfilters=json.dumps([af(A['Stages'])])); v['advancedSetting']=a; v['editAdKeys']=['navshow','navfilters']; W.save_view(v,['advancedSetting'],'no column for an archived stage')
if part=='flows':
    f=None
    for wid in ('6b2be960becccd95cfb1c60b',sys.argv[2]):
        try:
            f=Flow(wid,'CRM-G1','crm'); done=[]
            for i,r in f.nodes.items():
                if r['type']==SEARCH and f.det[i].get('appId')==ws_id('Stages'):
                    print(r['name'],json.dumps([[[(c['filedValue'],c['conditionId']) for c in g] for g in q['conditions']] for q in f.det[i]['filters']]))
        finally: unlock(wid)

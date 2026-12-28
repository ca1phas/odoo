from posx_words import *
IN=lambda ids:[{'controlId':'rowid','dataType':2,'spliceType':1,'filterType':2,'dateRange':0,'dateRangeType':0,'value':'','values':ids,'minValue':'','maxValue':'','dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[]}]
O=ws_id('POS Orders'); say('till, six words, the sixth in no order:',ask(O,'TEST 26DEC POS r3 home Blah')['count'],'| right name:',ask(O,'TEST 26DEC POS r3 home delivery')['count'])
for name in ('Journal Items','Stock Moves'):
    try: L=ws_id(name)
    except Exception as e: say(name,e); continue
    n0=ask(L,'',size=1); say(name,n0.get('count')); 
    if (n0.get('count') or 0)<1500: continue
    ids=[]
    for p in range(1,5):
        r=s.api_call('Worksheet','GetFilterRows',{'appId':APP,'worksheetId':L,'viewId':L,'searchType':1,'status':1,'pageIndex':p,'pageSize':1000,'keyWords':'','filterControls':[],'sortControls':[],'isGetWorksheet':False}); r=r if 'resultCode' in r else r['data']; ids+=[x['rowid'] for x in r['data']]
    for m in (1000,2000,4000):
        if len(ids)>=m: t=time.time(); a=ask(L,'',IN(ids[:m]),size=1); say(m,'ids ->',a.get('count'),a.get('resultCode'),round(time.time()-t,1),'s')
    break

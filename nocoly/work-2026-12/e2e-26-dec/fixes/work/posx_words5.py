"""found() takes 200 records at most: does that lose lines of a list?  (only reads)"""
from posx_words import *
rel=lambda cid,ids:[{'controlId':cid,'dataType':29,'spliceType':1,'filterType':24,'dateRange':0,'dateRangeType':0,'value':'','values':ids,'minValue':'','maxValue':'','dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[]}]
def every(ws,q):
    out=[]
    for p in range(1,20):
        r=s.api_call('Worksheet','GetFilterRows',{'appId':APP,'worksheetId':ws,'viewId':ws,'searchType':1,'status':1,'pageIndex':p,'pageSize':1000,'keyWords':q,'filterControls':[],'sortControls':[],'isGetWorksheet':False}); r=r if 'resultCode' in r else r['data']; out+=[x['rowid'] for x in r['data']]
        if len(r['data'])<1000: return out
if __name__=='__main__':
  for ws,to,field in (('Orders','Contacts','Customer'),('POS Order Lines','Product Variants','Product')):
      c=Sheet(ws,'E2E-POS-B9','posx').c(field)['controlId']; W=ws_id(ws)
      for q in ('TEST','Sdn'):
          ids=every(ws_id(to),q)
          if len(ids)<=200: say(ws,field,q,len(ids),'records: not more than 200'); continue
          t=time.time(); say(ws,'by',field,repr(q),':',len(ids),'records found; lists with the first 200:',ask(W,'',rel(c,ids[:200]),size=1)['count'],'| with all:',ask(W,'',rel(c,ids),size=1)['count'],round(time.time()-t,1),'s')

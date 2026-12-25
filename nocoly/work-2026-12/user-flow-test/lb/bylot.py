import sys,json,time
REF,NAME=sys.argv[1],sys.argv[2]; sys.argv=[sys.argv[0]]
from lots import *
for k in range(12):
    q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':MO,'viewId':MO,'appId':APP,'searchType':1,'status':1,'pageSize':5,'pageIndex':1,'keyWords':REF,'filterControls':[],'sortControls':[],'isGetWorksheet':False}); q=q if isinstance(q,list) else q.get('data',q); q=q if isinstance(q,list) else q.get('data'); t=sid(row(MO,q[0]['rowid']).get('6b29ff3f3c113f17705ed3ff'))
    if t: break
    time.sleep(4)
time.sleep(6); L=pages(TR,t,'6ac327555e337edf2bf1bfb5'); print(t,len(L),'line(s)')
import subprocess
for l in L: print(subprocess.run(['hap','--profile','nocoly','worksheet','record','update',SML,l['rowid'],'-a',APP,'--fields-json',json.dumps([{'id':'6ac3239c0e590eb436fe2de9','value':NAME}]),'--ignore-rules','--no-defaults'],capture_output=True,text=True).stdout[-60:])

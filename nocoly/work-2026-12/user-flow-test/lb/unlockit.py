import sys
from lib import *
ref_,run=sys.argv[1],sys.argv[2]
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':TR,'viewId':TR,'appId':APP,'searchType':1,'status':1,'pageSize':5,'pageIndex':1,'keyWords':ref_,'filterControls':[],'sortControls':[],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); d=d if isinstance(d,list) else d.get('data')
rows=[x for x in d if x.get('6ac313b75e337edf2bf1ba04')==ref_]; print([(x['rowid'],x.get('6ac313b75e337edf2bf1ba04')) for x in rows]); rid=rows[0]['rowid']
x=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',TR,rid,'-a',APP,'-f',f'{NOW_}={run}','--ignore-rules','--no-defaults'],capture_output=True,text=True); print(x.returncode,x.stdout[-150:],x.stderr[-300:])

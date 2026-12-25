# the live list of the workflows that start on one worksheet: id, on/off, trigger, watched fields, last change
from fixlib import *
import sys
ws=ws_id(sys.argv[1]); marker=sys.argv[2:] 
r=s.workflow_call('process/listAll',{'relationId':APP,'relationType':2,'processListType':1,'pageIndex':1,'pageSize':5000,'keyWords':''},method='GET')
print(type(r), (list(r.keys())[:10] if isinstance(r,dict) else len(r)), str(r)[:300])

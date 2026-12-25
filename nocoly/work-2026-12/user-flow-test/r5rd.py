from fixlib import *
import sys
w=Sheet('Leads'); c=w.c('Next Activity Deadline'); print(json.dumps({k:x for k,x in c.items() if x not in (None,'',[],{},False,0) and k!='sourceControl'})[:900])

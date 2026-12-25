from fixlib import *
w=Sheet('Attribute Values','MASTER-B25',lane='master'); a=w.c('Active'); print({k:v for k,v in a.items() if v not in ('',None,[],{},False)})

from fixlib import *
w=Sheet('Attribute Values','MASTER-B25',lane='master'); r=w.rule('A value needs its attribute'); r['disabled']=True; r['name']='ZZ obsolete – A value needs its attribute'; r['filters'][0]['groupFilters']=r['filters'][0]['groupFilters'][:1]
w.save_rule(r,'my own trial of today, off again: it does not stop an import without the column')

from fixlib import *
w=Sheet('Orders'); c=w.c('6ab0c0e7bd43f55762c783cb'); print(json.dumps({k:v for k,v in c.items() if v and k not in('sourceControl','relationControls')},ensure_ascii=False)[:900])
print([ (k['controlName'],k['controlId'],k['row'],k['col'],k['sectionId']) for k in w.controls if 'erson' in k['controlName']])

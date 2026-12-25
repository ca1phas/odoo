from r5_new import *
f=mk('6b2e2390e4b29d3f7de29f43','PRJ-B3')
try: finish(f,'a new stage puts an approved task back to In Progress')
except Stop as e: print(str(e)[:300])
print({k:v for k,v in Sheet('Tasks').c('Approval noted (Service)').items() if v not in (None,'',[],{},False,0)})

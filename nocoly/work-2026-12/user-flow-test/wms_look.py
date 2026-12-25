import sys
from fixlib import *
for w in sys.argv[1:]:
    i=wf_info(w); print(w, {k:(v if len(str(v))<150 else str(v)[:150]) for k,v in i.items()} if isinstance(i,dict) else str(i)[:600])

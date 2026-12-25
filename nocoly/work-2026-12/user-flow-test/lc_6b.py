from lc import *
from lc_see import see
for n,i in json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/lc_6.json')):
    o=see(i); L=reclog('Projects',i); mk=[(t[11:],w[:28],a,b) for t,w,c in L for nme,a,b in c if nme=='Its own record (Service)']
    print(n,i[:8],{k:o[k] for k in ('Stage','Analytic Account','Start Date','Expiration Date','Sales Order Item','Sales Order','Is a copy (Service)','Template','marker is own')},'marker writes:',[(x[0],'own already' if x[2]==i else (x[2] or 'empty')) for x in mk])

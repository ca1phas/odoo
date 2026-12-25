import sys
from lc import *
from lc_see import see
R=[r for r in rows('Projects') if r['ctime']>sys.argv[1]]
for r in sorted(R,key=lambda r:r['ctime']):
    i=r['rowid']; o=see(i); print(r['ctime'],i,{k:o[k] for k in ('Name','Stage','Analytic Account','Start Date','Sales Order Item','Sales Order','Is a copy (Service)','Template','Task Count','Milestone Count','Time Spent','Costs','Still to Invoice','marker is own')})

"""E2E-WMS-B12: the hourly stock report failed for good as soon as more than 100 operations were closed between two runs ("too much source data" at the step that removes their forecast rows).
The search before it now takes at most 100 rows a time; the rest goes with the next run."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
f=Flow('6b2a8e35ffa867db91683d52','E2E-WMS-B12',lane='servicex'); N='Forecast - rows of closed operations'
def lim(d): d['numberFieldValue']={**d['numberFieldValue'],'fieldValue':'100'}; return d
f.set(N,lim); print(f.d(N)['numberFieldValue']['fieldValue']); f.diff(); f.publish([N],'The report removes at most 100 forecast rows of closed operations at a time, so that it no longer stops on a busy day')

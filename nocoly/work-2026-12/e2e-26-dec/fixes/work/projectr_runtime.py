"""how long the runs of a workflow took:  projectr_runtime.py <since> <until> <id,…>"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
since,until,ids=sys.argv[1:4]; import hap_cli.core.instance as I
for w in ids.split(','):
    r=s.api_call('instance','getHistoryList',{'processId':w,'pageIndex':1,'pageSize':40}) if False else None
print([n for n in dir(I) if not n.startswith('_')][:40])

"""state of the payments of a label in b11.jsonl:  fy_state.py <label>"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_b11 import state
from fy_lib import *
for l in open(f'{FIX}/work/fy/b11.jsonl'):
    r=json.loads(l)
    if r['label'] in A: v=state(r['p'],r['i']); say(hms(),r['k'],r['case'],{k:v[k] for k in('pay','names','entry','entries','inv','due')})

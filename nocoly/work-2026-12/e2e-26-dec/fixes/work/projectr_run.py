"""projectr_run.py <instance id> [word]   the steps of one run, short; with a word: the raw data of the steps whose name has it"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from projectr_lib import *
from hap_cli.core import instance as inst
i=sys.argv[1]; w=sys.argv[2] if len(sys.argv)>2 else ''
d=inst.get_history_detail(s,i)
if not w: say(d.get('title'),d.get('createDate'),'status',d.get('status'),str((d.get('instanceLog') or {}).get('causeMsg') or '')[:200])
for x in d.get('works') or []:
    n=x.get('flowNode') or {}; nm=n.get('name') or ''
    if not w: say('  -',nm,'|',x.get('status'),'|',str((x.get('instanceLog') or {}).get('causeMsg') or '')[:120])
    elif w.lower() in nm.lower(): say(json.dumps(x,ensure_ascii=False)[:3000])
if w=='logs': say(json.dumps(d.get('logs'),ensure_ascii=False)[:3000]); say(json.dumps(d.get('debugEvents'),ensure_ascii=False)[:800])

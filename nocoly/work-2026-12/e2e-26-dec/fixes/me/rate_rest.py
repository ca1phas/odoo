import sys,subprocess; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
import fixlib; _wf=fixlib._wf
w=sys.argv[1]; i=wf_info(w)
if i['status']==1:
    r=_wf.rollback_version(s,w); n=wf_info(w); say('draft of mine thrown away, status now',n['status'],n['version'])
    if n['status']!=2: 
        say('still a draft: published version is put live again'); _wf.publish(s,w,True); say(wf_info(w))
unlock(w); print(subprocess.run([sys.executable,'fixes/me/rate_day.py',w],capture_output=True,text=True,timeout=300,cwd='/tmp/claude-0/s/540252497051/scratchpad/uft').stdout[-700:])

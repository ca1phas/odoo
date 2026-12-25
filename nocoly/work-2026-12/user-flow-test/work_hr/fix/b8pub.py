import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import fixlib as x, hap_cli.core.workflow as W
wid='6b2dec38f628c04aa3c18bbe'
g=Flow('6b2a7a3afde3866cd833128d','HR-B8','hr')
try:
    a="  var gone = id(input.allocation) && now > was"
    def ch(d):
        assert d['code'].count(a)==1; d['code']=d['code'].replace(a,"  if (/^departure/.test(text(input.why))) return { moved: out.moved, state: 'changed', text: 'End date has been updated because the employee will leave the company: this time off now takes ' + round(now) + ' ' + unit + ' instead of ' + round(was) + '.' };\n"+a)
    g.set('Did it change?',ch); g.publish(['Did it change?'],'A request shortened by a departure is told as that, not as a change of public holidays')
except BaseException: 
    import traceback; traceback.print_exc(); g.drop(); sys.exit()
r=W.publish(s,wid,True); print((r or {}).get('isPublish')); i=x.wf_info(wid); print(i)
if i['on'] and i['status']==2:
    change_log(kind='workflow',id=wid,name=i['name'],finding='HR-B8',lane='hr',steps=['new workflow'],what='New: time off and allocations end with the departure of the employee',before='',after=i['version']); x.unlock(wid)

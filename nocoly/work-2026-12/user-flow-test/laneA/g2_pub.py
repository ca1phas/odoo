import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/laneA')
from lib import *
from hap_cli.core import workflow as _wf, flow_node as _fn
import pickle
sub=open('laneA/g2sub.id').read().strip(); wid='6b2e1bc8fde3866cd8cb4ae4'
_wf.rename_process(s,sub,'CRM Sub - Who is in a saved sales team leaves another team','Called by CRM - A salesperson is in one sales team only, once for each other active team that has one of the members.')
f=reopen(sub); pub(f); print(wf_info(sub))
change_log(kind='new workflow',id=sub,name=wf_info(sub)['name'],finding='CRM-G2',lane='crm',what='takes the members of the saved team out of one other team',before='',after=wf_info(sub)['version'])
# the parent: the draft of g2_build goes on
import glob
b=sorted(glob.glob(f'{FIX}/backup/{wid}.25224357.json'))[0]; bk=json.load(open(b))
f=reopen(wid); f.info=bk['info']; f.before=bk['details']; f.backup=b
g=f.id('They leave each of those teams'); q=f.id('The team as it is now'); T=ws_id('Sales Teams')
f.set(g,lambda d:d.update(subProcessName='CRM Sub - Who is in a saved sales team leaves another team',fields=[fv('team',2,q,7,'rowid','Record ID','406',T,nodeName='The team as it is now',fieldValueType='2')]))
x=f.d(g); print(json.dumps({a:c for a,c in x.items() if c not in (None,'',[],{},False,0)},ensure_ascii=False)[:1500])
_wf.rename_process(s,wid,'CRM - A salesperson is in one sales team only','Whoever is in a saved sales team leaves the other active teams, and who saved it is told which teams changed. Also ends the warning on the form.')
try: v=f.publish(['The warning is over','A sales team is made','The team as it is now','Is it in use','Yes','No','The other teams','Who is taken','Is somebody','Nobody','They leave','Say which','The members of a team changed'],'a person added to a team leaves the other active teams, whoever saved gets one notice')
except BaseException as e: print('ERR',e)
print(wf_info(wid))

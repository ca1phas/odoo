# read only: runs of the e-mail workflows since a moment, by status (4 = failed)     python3 mail/runs.py "2026-12-26 16:30"
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/mail']
import mails, collections
from hap_cli.core.session import Session
from hap_cli.core import instance as I
s=Session.load('nocoly'); ST={1:'running',2:'done',3:'stopped',4:'failed',5:'waiting'}
for wf in dict.fromkeys(m['wf'] for m in mails.M.values()):
    r=s.workflow_call('instance/getHistoryList',{'pageIndex':1,'pageSize':50,'processId':wf,'startDate':I._history_moment(sys.argv[1])},method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or [])
    c=collections.Counter(ST.get(x.get('status'),x.get('status')) for x in r)
    if r: print([k for k,m in mails.M.items() if m['wf']==wf],dict(c),[(x.get('createDate'),x.get('title')) for x in r if x.get('status')==4][:3])
print('read',len({m['wf'] for m in mails.M.values()}),'workflows')

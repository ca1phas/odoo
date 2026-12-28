"""LOST-14, a move by somebody else than me: my own obsolete trial workflow (switched off since 25 Dec) moves one own test meeting, then it is put back and switched off.   on | off"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import workflow as _wf
W='6b2e8317ffa867db918ee1a8'; OLD='6b2e8339ffa867db918ef398'
if sys.argv[1]=='on':
    i=wf_info(W); assert i['version']==OLD and i['status']==3, i      # 3: switched off, nothing unpublished
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced,f.info=W,'LOST-14 test','crmr',set(),set(),i; f._read()
    F=lambda i,t,v,en=0: {'fieldId':i,'type':t,'enumDefault':en,'fieldValue':v,'addType':0}
    f.set('Note it',lambda d: d.update(fields=[F('6ab2102be43d174ab3754828',16,'2026-12-28 16:00:00'),F('6ab2102be43d174ab3754829',16,'2026-12-28 17:00:00'),F('6ab2102be43d174ab375482c',2,'Room 9',2)]))
    print('valid',f.check()[0]); r=_wf.publish(s,W,True); print('published',(r or {}).get('isPublish')); n=wf_info(W); print(n['on'],n['version']); change_log(kind='workflow',id=W,name=n['name'],finding='LOST-14 test',lane='crmr',what='for some minutes: moves one own test meeting, to see the notice to the people in it',before=OLD,after=n['version'])
else:
    _wf.rollback_version(s,W,OLD); _wf.publish(s,W,True); _wf.publish(s,W,False); i=wf_info(W); print(i); change_log(kind='workflow',id=W,name=i['name'],finding='LOST-14 test',lane='crmr',what='put back as it was and switched off',before='',after=i['version'])

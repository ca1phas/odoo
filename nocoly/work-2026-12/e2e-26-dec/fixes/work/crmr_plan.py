"""LOST-14: Applicants > Meeting remembers on the interview that the applicant was invited by email.   python3 fixes/work/crmr_plan.py [publish]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
J=json.load(open(f'{UAT}/fixes/work/crmr_moved.json')); ACT='6ab0cfb1805aef703286d929'
f=Flow('6b2ac35dfde3866cd8701c52','LOST-14',lane='crmr')
try:
    n=f.add('6b2ac377e4b29d3f7dbbdbfe',ACTION,'The interview remembers that the applicant was invited',action='2',ws=ACT)
    f.set(n,{'appId':ACT,'appType':1,'selectNodeId':'6b2ac36cffa867db9197b3df','actionId':'2','fields':[{'fieldId':J['invited'],'type':36,'enumDefault':0,'fieldValue':'1','addType':0}]})
    f.show(); d=f.diff(); ok,t=f.check(); say('valid',ok,'' if ok else t[:500])
    if 'publish' in sys.argv and ok: f.publish(['The interview remembers'],'After the invitation is sent the interview remembers it, so that the applicant is told when it is moved')
    else: f.drop()
except BaseException as e: say(repr(e)[:500]); f.drop(); raise

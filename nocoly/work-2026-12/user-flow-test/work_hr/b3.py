import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Applicants','HR-B3','hr'); J='6b2037886833155b66a64a09'
def df(cid): return {'advancedSetting':{'defsource':json.dumps([{"rcid":J,"cid":cid,"staticValue":"","isAsync":False,"type":0}])}}
w.change({'Recruiter':df('6b202b61a62994a5e39a4d5e'),'Department':df('6b202b61a62994a5e39a4d58'),'Company':df('6b202b61a62994a5e39a4d5a')},'start value from the Job Position, so they follow it on the form')

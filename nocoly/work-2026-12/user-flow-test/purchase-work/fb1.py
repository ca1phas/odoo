import sys; sys.path.insert(0,'.')
from fixlib import *
a=Flow('6b2badc7ffa867db9138c2c7','PURCHASE-B1','purchase'); src=[x for x in a.d('The vendor has it')['fields']]; print(json.dumps(src)[:600]); unlock('6b2badc7ffa867db9138c2c7')
f=Flow('6b2aaf59becccd95cf944863','PURCHASE-B1','purchase')
try:
    ack=[x for x in src if x['type']==36]; assert len(ack)==1
    def ch(d): d['fields']=[x for x in d['fields'] if x['fieldId']!=ack[0]['fieldId']]+copy.deepcopy(ack)
    f.set('Partially received',ch); f.set('Fully received',ch); f.diff()
    f.publish(['Partially received','Fully received'],'goods that came acknowledge the order')
except BaseException as e:
    print('ERR',e); f.drop(); raise

from fixlib import *
f=Flow('6b29fefaffa867db91148e59','FIN-B10','finance'); f.show()
try:
    def ch(d):
        c=[c for g in d['filters'] for grp in g['conditions'] for c in grp if c['filedValue']=='Date']; assert len(c)==1 and c[0]['conditionId']=='17',c
        c[0]['conditionId']='42'; d['name']='Its last rate up to today'
    f.set('Its last rate before today',ch); f.diff(); print(f.check())
except Exception as e: print('ERR',repr(e)); f.drop(); raise
import pickle; json.dump({'added':[], 'version':f.info['version']},open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp_b10.json','w'))
f.publish(['Its last rate'],'The current rate of a currency is the latest one up to and including today')

import sys,subprocess,json; sys.path.insert(0,'tmp-mrp'); sys.path.insert(0,'.')
from ro import *
def run(wid,step,inp):
    f=RO(wid); c=f.code(step); names=[x['name'] for x in f.d(step)['inputDatas']]
    miss=[k for k in inp if k not in names]; assert not miss,miss
    js='var input='+json.dumps({k:str(v) for k,v in inp.items()})+';var output;'+c+'\n;console.log(JSON.stringify(output))'
    return subprocess.run(['node','-e',js],capture_output=True,text=True)
if __name__=='__main__':
    r=run('6b28b7d2fde3866cd8b3fef2','The new average cost',{'price':20,'lineq':1,'q':1,'old':'10.33','olddiff':'0.00333333','held':4,'opened':0,'base':1}); print(r.stdout,r.stderr[:300])
    r=run('6b2905c2ffa867db91e50f29','The FIFO value',{'me':'a','kind':'in','qty':3,'price':10,'lineq':3,'base':3,'old':0,'ids':'["a","b"]','kinds':'["in","in"]','qtys':'["3","8"]','values':'["30","165"]','dates':'["2026-12-25 02:00:00","2026-12-25 01:00:00"]','ctimes':'["2026-12-25 02:00:00","2026-12-25 01:00:00"]','held':11,'curvalue':30}); print(r.stdout,r.stderr[:300])

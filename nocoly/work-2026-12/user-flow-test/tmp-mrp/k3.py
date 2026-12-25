import sys; sys.path.insert(0,'.')
from fixlib import *
f=Flow('6b2e3004ffa867db917d44e2','MRPB-G1','mrp'); print(f.code('When can each run?')); print(json.dumps(f.d('Is there a plan?'),ensure_ascii=False)[:300]); f.drop()

import sys; sys.path.insert(0,'tmp-mrp'); from rl import *
wid='6b2b28c6ffa867db91e366e1'
print(wf_info(wid) if 0 else '')
f=Flow(wid,'MRP-B14','mrp'); f.show()

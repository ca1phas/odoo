import sys; sys.path.insert(0,'.')
from fixlib import *
for i in '6b253995becccd95cfad142d 6b2c091cf628c04aa3cd1fd0 6b2a0cd6ffa867db9125ee24 6b2c0928ffa867db917b7c7d 6b253990becccd95cfad135a 6b2c0921f628c04aa3cd1fff 6b2539b9becccd95cfad1622 6b25396df628c04aa3d0c63c 6b253963e4b29d3f7d9bda0a 6b253955f628c04aa3d0c573'.split():
    x=wf_info(i); print(i,x['name'],x['last'],x['by'],'status',x['status'],x['version'])

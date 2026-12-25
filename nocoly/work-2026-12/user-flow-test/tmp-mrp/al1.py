import sys; sys.path.insert(0,'.')
from fixlib import *
for i in ['6b253995becccd95cfad142d','6b2c091cf628c04aa3cd1fd0','6b2a0cd6ffa867db9125ee24']:
    print('=====',i)
    try:
        f=Flow(i,'WMSD-B3','mrp'); f.show()
    except BaseException as e: print('ERR',e)
    unlock(i)

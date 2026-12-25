import sys; sys.path.insert(0,'.')
from fixlib import *
f=Flow(sys.argv[1],sys.argv[2],'sales'); f.show(); unlock(sys.argv[1])

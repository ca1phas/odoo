import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
import fixlib as F
from fixlib import *
import inspect
src=inspect.getsource(Flow)
i=src.find('def show'); print(src[i:i+1500])
i=src.find('def _read'); print(src[i:i+900])

import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
import inspect
print([n for n in ('Flow',) ])
print(inspect.signature(Flow.__init__))
src=inspect.getsource(Flow)
print(src[:200])
import re
print([m for m in re.findall(r'def (\w+)\(([^)]*)\)',src)])

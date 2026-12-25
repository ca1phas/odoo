import sys; sys.path.insert(0,'.')
from fixlib import *
import fixlib; print([n for n in dir(fixlib) if 'call' in n.lower() or 'api' in n.lower() or 'post' in n.lower() or 'web' in n.lower()])

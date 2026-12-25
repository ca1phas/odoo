import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _menu
import urllib.request,re
src=open(UAT+'/b13/apply.py').read()
m=re.findall(r"api_call\([^)]*\)",src); print(m[:4]); print([l for l in src.splitlines() if 'getPage' in l or 'report/custom' in l][:5])

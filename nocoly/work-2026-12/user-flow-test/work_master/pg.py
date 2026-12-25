import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *; from rcell import D
m={x['id']:x['name'] for x in json.load(open(UAT+'/snap/menu.json'))}
P=[p['pageId'] for p in D['Member']['pages'] if p['name'] in('Configuration Dashboard','Sales Performance Dashboard')]
from hap_cli.core import page as PG
print([n for n in dir(PG) if 'get' in n])

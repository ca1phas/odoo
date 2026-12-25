#!/usr/bin/env python3
"""./fld.py <worksheet> : the visible fields name:type of the snapshot"""
import json,sys
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/'
d=json.load(open(R+'ws/'+{x['name']:x['id'] for x in json.load(open(R+'menu.json')) if x['type']==0}[sys.argv[1]]+'.json'))
print('; '.join(c['controlName']+':'+str(c['type'])+('*' if c.get('required') else '') for c in d['info']['template']['controls'] if not (c.get('fieldPermission') or '111').startswith('0')))

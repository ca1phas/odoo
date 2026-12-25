import sys; sys.path.insert(0,'.')
from fixlib import *
for i in ('6b17952037de72479d347569','6b17952e9f49f7a967027677','6b2b1cf6becccd95cfed5a2b','6b179eeca7d279fdd106d226','6b2b3e2cbecccd95cf0647df'):
    f=Flow(i,'WMSD-B2','mrp'); f.show()
    for r in f.rows:
        if r['type_name']=='CODE' or 'CODE' in r['type_name']:
            print('--- code',r['name']); print(f.code(r['id']))
            print([(x['name'],x['value']) for x in f.det[r['id']].get('inputDatas') or []])
        if r['type_name']=='ACTION': print('--- write',r['name'],[(x['fieldId'],x.get('fieldValue'),x.get('fieldValueId'),x.get('nodeName')) for x in f.det[r['id']].get('fields') or [] if x.get('fieldValue') or x.get('fieldValueId')])
    unlock(i); print('==========')

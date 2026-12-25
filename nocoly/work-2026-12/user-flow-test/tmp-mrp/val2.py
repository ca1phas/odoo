import sys; sys.argv=['x','1500']; exec(open('tmp-mrp/val1.py').read())
import json
for i,st in (('6b28b7d2fde3866cd8b3fef2',['6b28b7d2fde3866cd8b3feed','6b28b857fde3866cd8b4051d']),('6b2905c2ffa867db91e50f29',['6b28b857fde3866cd8b4051d'])):
    print('=========',i); show(i,st)
for i in ('6b28b7d2fde3866cd8b3fef2','6b2905c2ffa867db91e50f29'):
    B=b(i)['details']
    for r in ('6b28b857fde3866cd8b4051e','6b28b857fde3866cd8b4051f','6b28b857fde3866cd8b40521'):
        print(i[-4:],B[r]['name'],[(x['fieldId'],x.get('fieldName'),x.get('fieldValue'),x.get('fieldValueId'),x.get('nodeName')) for x in B[r]['fields']])

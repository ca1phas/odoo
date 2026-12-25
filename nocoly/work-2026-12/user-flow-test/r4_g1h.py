from fixlib import *
import glob
d=json.load(open(sorted(glob.glob('fixes/backup/6ac5a9a7a7d67805999c1b2e.*.json'))[-1])); t=[x for x in d['details'].values() if x.get('pushType')==7 and x.get('promptType')==3][0]
f=Flow('6b2e1f2bfde3866cd8d10287','CRM-G1','crm')
try:
    old=f.id('The stage is still used'); f.added.add(old); no=[r['id'] for r in f.rows if r['type']==PATH and r['name']=='No'][0]
    x={k:v for k,v in t.items() if k not in('name','desc')}; x.update(title='Not archived',content='This stage still has opportunities, so it was not archived. Move them to another stage first, the lost ones too.')
    n=f.add(no,17,'Not archived: on the screen'); f.set(n,x); f.remove(old); f.show(); f.publish(['Not archived','The stage is still used'],'the refusal is shown on the screen at once')
except BaseException as e: print('ERR',repr(e)); f.drop()

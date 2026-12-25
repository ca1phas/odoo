import sys; sys.path.insert(0,'.')
from fixlib import *
f=Flow('6b175b917550ca82e60bd924','POS-B7','pos')
c=f.code('What the entry holds'); open('work-pos/entry_live.js','w').write(c)
d=f.d('What the entry holds'); print([(i['name'],i['value'][:90]) for i in d['inputDatas']])
f.show(); f.drop()

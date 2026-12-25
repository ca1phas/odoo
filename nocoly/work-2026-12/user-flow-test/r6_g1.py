from fixlib import *
f=Flow('6b2bac23fde3866cd84e16de','FINB-G1','finance')
try:
  c=f.code('What the closing entry is'); import re
  for l in c.split('\n'):
    if 'journal' in l.lower(): print(l[:400])
  open('r6_g1.js','w').write(c)
finally: f.drop()

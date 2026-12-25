from cj import *
f=Flow(sys.argv[1],'FIN-B11','finance')
try:
  for n in sys.argv[2:]:
    open('code_'+re.sub(r'\W+','_',n)+'.js','w').write(f.code(n)); print(n,[(x['name'],x['value']) for x in f.d(n)['inputDatas']], f.d(n).get('outputs') and [o.get('name') or o.get('controlName') for o in f.d(n)['outputs']])
  if '-b' in os.environ.get('B',''):
    for i,n in f.nodes.items():
      if n['type']==PATH: print(i,n['name'],cs(f.d(i).get('conditions'))[:300])
finally: f.drop()

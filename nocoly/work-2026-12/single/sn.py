import json,glob
for f in glob.glob('results/wmsc.jsonl'):
  for l in open(f):
    d=json.loads(l); k=(d.get('flow') or d.get('id'), d.get('step') or d.get('n'))
    if str(k[0]) in('WMS-12','WMS-22') and str(k[1]) in '1457': print({a:str(v)[:500] for a,v in d.items() if a!='shot'})

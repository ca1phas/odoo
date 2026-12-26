"""The hits of lost2.py, one line per workflow, field and writing step.   grp.py A,L [skip ids, comma]"""
import json,sys,collections
H=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/health/lost2.json')); ks=sys.argv[1].split(','); skip=(sys.argv[2] if len(sys.argv)>2 else '').split(',')
G=collections.OrderedDict()
for h in sorted(H,key=lambda h:(h['k'],h['mod'],h['name'])):
    if h['k'] in ks and h['on'] and h['wf'][-5:] not in skip: G.setdefault((h['k'],h['mod'],h['wf'][-5:],h['name'][:52],h['step'],h['what'][:70]),collections.OrderedDict()).setdefault(h['by'],set()).add(h['field'][:26])
for k,v in G.items(): print('|'.join(map(str,k[:4])),'|',str(k[4])[:36],'|',k[5],'->','; '.join(str(a)[:40]+' ['+','.join(sorted(b))[:60]+']' for a,b in list(v.items())[:7])+(' +%d'%(len(v)-7) if len(v)>7 else ''))

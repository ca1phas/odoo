import json,sys
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap'
menu=[m for m in json.load(open(S+'/menu.json')) if m['type']==0]; byname={}
for m in menu: byname.setdefault(m['name'],m['id'])
for n in sys.argv[1:]:
    d=json.load(open(f"{S}/ws/{byname[n]}.json")); cs={c['controlId']:c['controlName'] for c in d['info']['template']['controls']}
    print('==',n)
    for b in d['btns']:
        print(' ',b['name'],'| click',b.get('clickType'),'| write',b.get('writeType'),'obj',b.get('writeObject'),'wf',b.get('workflowType'),'| fields',[cs.get(x.get('controlId'),x.get('controlId')) for x in (b.get('writeControls') or [])][:5],'|',(b.get('desc') or '')[:90])

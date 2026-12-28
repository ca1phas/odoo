"""only the fields a write step really writes: fy_fields.py <wid> <step> …"""
import json,sys
D='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/fy/'
a=json.load(open(D+sys.argv[1]+'/all.json')); det=a['det']; name={r['id']:r['name'] for r in a['rows']}
import re
def nm(v):
    return re.sub(r'\$([0-9a-f]{24})-([0-9A-Za-z_]+)\$',lambda m:f"<{name.get(m[1],m[1])}|{m[2]}>",str(v))
for x in sys.argv[2:]:
    ids=[i for i in det if i==x or name[i]==x] or [i for i in det if x.lower() in name[i].lower()]
    for i in ids:
        d=det[i]; al={c['controlId']:c.get('controlName') for c in (d.get('controls') or [])+(d.get('addControls') or [])}
        print('##',name[i],i,'action',d.get('actionId'),'on',nm('$'+str(d.get('selectNodeId'))+'-x$') if d.get('selectNodeId') else '', 'execType',d.get('executeType'))
        for f in d.get('fields') or []:
            if f.get('fieldValue') in (None,'','[]') and not f.get('isClear') and not f.get('nodeId') and not f.get('fieldValueId'): continue
            print('   ',al.get(f['fieldId'],f['fieldId']),f['fieldId'],'=',nm(f.get('fieldValue')),{k:(name.get(v,v) if k=='nodeId' else v) for k,v in f.items() if k in('isClear','addType','nodeId','fieldValueId') and v} )

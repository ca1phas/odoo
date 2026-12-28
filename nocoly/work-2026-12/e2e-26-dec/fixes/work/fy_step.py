"""print steps' settings compactly: fy_step.py <wid> <step id or name> …"""
import json,sys
D='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/fy/'
wid=sys.argv[1]; a=json.load(open(D+wid+'/all.json')); rows=a['rows']; det=a['det']; name={r['id']:r['name'] for r in rows}
DROP={'appList','controls','flowNodeList','flowNodeAppDtos','addControls','selectNodeObj','relationControls','flowNodeMap','formulaMap','template','smsRelationList','accountList','processList','filedControls','code','iconName','iconColor','advancedSetting','avatar','desc','fullname','fullName'}
def cl(o):
    if isinstance(o,dict): return {k:cl(v) for k,v in o.items() if k not in DROP and v not in (None,'',[],{},False)}
    if isinstance(o,list): return [cl(x) for x in o]
    return o
def cname(d,cid):
    for c in (d.get('controls') or [])+(d.get('addControls') or []):
        if c.get('controlId')==cid: return c.get('controlName')
    return cid
for x in sys.argv[2:]:
    ids=[i for i in det if i==x or name[i]==x] or [i for i in det if x.lower() in name[i].lower()]
    for i in ids:
        d=det[i]; print('##',name[i],i,'type',d.get('typeId') or d.get('flowNodeType'),'action',d.get('actionId'))
        c=cl(d)
        for k in ('fields','inputDatas'):
            for f in c.get(k) or []:
                f['_n']=cname(d,f.get('fieldId')) if k=='fields' else f.get('name')
        fs=c.pop('fields',None); ins=c.pop('inputDatas',None)
        print(json.dumps(c,ensure_ascii=False)[:3500])
        for f in fs or []: print('   F',json.dumps({k:v for k,v in f.items() if k not in('fieldName',)},ensure_ascii=False)[:420])
        for f in ins or []: print('   IN',json.dumps(f,ensure_ascii=False)[:260])

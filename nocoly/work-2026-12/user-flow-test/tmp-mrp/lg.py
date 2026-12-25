import json,sys; L=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/live.json'))
# exact: field id in values other than the settings of relation fields
def strip(o):
    if isinstance(o,dict): return {k:strip(v) for k,v in o.items() if k not in('advancedSetting','processList')}
    if isinstance(o,list): return [strip(x) for x in o]
    return o
for i,w in L.items():
    h=[(n['name'],n['action'] or n['type']) for n in w['nodes'] if sys.argv[1] in json.dumps(strip(n['d']),ensure_ascii=False)]
    if h: print(i,'' if w['on'] else 'OFF',w['ws'],'|',w['name'],'|',h[:6])

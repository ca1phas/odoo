import json,sys
D=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/work_master/live/all.json'))
def cell(n,ws):
    s=[x for x in D[n]['sheets'] if x['sheetName']==ws][0]
    return f"r{s['readLevel']} e{s['editLevel']} d{s['removeLevel']} {'+' if s['canAdd'] else '-'} views[{', '.join(v['viewName']+':'+''.join(c for c,k in (('r','canRead'),('e','canEdit'),('d','canRemove')) if v[k]) for v in s['views'])}] off:{[b.get('name') or b for b in s['unableCustomButtons']]}"

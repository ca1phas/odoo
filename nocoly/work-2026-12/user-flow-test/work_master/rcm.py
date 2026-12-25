import json,glob
R={}
for f in glob.glob('/tmp/claude-0/s/904649822862/scratchpad/uat/work_master/rcroles/*.json'):
    d=json.load(open(f)); R[d['name']]=d
def code(s):
    v=[x for x in s['views']]; r=[x for x in v if x['canRead']]
    if not r: return '-' + ('+add' if s['canAdd'] else '')
    e=sum(x['canEdit'] for x in v); d=sum(x['canRemove'] for x in v)
    return f"R{s['readLevel']}({len(r)}v)"+(f"E{s['editLevel']}" if e else '')+('A' if s['canAdd'] else '')+(f"D{s['removeLevel']}" if d else '')
def sh(role,name): 
    return next((s for s in R[role]['sheets'] if s['sheetName']==name),None)

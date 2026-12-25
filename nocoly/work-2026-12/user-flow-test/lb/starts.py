"""python3 lb/starts.py <worksheet id>   workflows started by a change of this worksheet's records, with the fields that start them"""
import json,sys
import importlib.util
sys.argv=[sys.argv[0]]+sys.argv[1:]
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/lb/c.py').read().split("def main(")[0])
seen={}
for f in ('flows.jsonl','flows2.jsonl'):
    for l in open('/tmp/claude-0/s/904649822862/scratchpad/dates/'+f):
        o=json.loads(l); seen[o['id']]=o
ws=sys.argv[1]
for o in seen.values():
    n=[n for n in o['nodes'] if n['type']==0]
    if not n: continue
    d=n[0].get('d') or {}
    if d.get('appId')==ws and d.get('appType') in (1,None) and str(d.get('triggerId')) not in ('None',''):
        print(o['id'],'on ' if o['on'] else 'OFF',o['name'][:80],'| trig',d.get('triggerId'),'| fields',[N(x) for x in d.get('assignFieldIds') or []])

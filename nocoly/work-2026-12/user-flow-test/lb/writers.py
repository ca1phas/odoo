"""python3 lb/writers.py <field id> [value substring]   steps that write a field, from the dump of 19:00"""
import json,sys
seen={}
for f in ('flows.jsonl','flows2.jsonl'):
    for l in open('../dates/'+f):
        o=json.loads(l); seen[o['id']]=o
fid=sys.argv[1]; val=sys.argv[2] if len(sys.argv)>2 else ''
for o in seen.values():
    for n in o['nodes']:
        d=n.get('d') or {}
        for x in d.get('fields') or []:
            if x.get('fieldId')==fid and (x.get('fieldValue') or x.get('nodeId') or x.get('isClear')) and val in str(x.get('fieldValue')): print(o['id'],'on ' if o['on'] else 'OFF',o['name'],'|',n['name'],'|',str(x.get('fieldValue'))[:60],x.get('nodeName') or '',x.get('fieldValueName') or '')

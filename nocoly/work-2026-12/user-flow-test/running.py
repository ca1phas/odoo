#!/usr/bin/env python3
"""./running.py   which workers of the workflow runs are at work now"""
import json,glob,os,time
B='/root/.claude/projects/-home-user-odoo/ed308947-7961-59ee-a16a-55535c205df3/subagents/workflows/'
for p in sorted(glob.glob(B+'wf_*/journal.jsonl'),key=os.path.getmtime)[-3:]:
    if time.time()-os.path.getmtime(p)>7200: continue
    if any(x in p for x in ('wf_72bcf686-86a','wf_f8debf21-484','wf_ac2ec2d4-207','wf_655a933f-15b','wf_49d70de3-ea3')): continue   # ended, cut off at 16:16
    L={};D=set()
    for l in open(p,encoding='utf-8'):
        o=json.loads(l); k=o.get('agentId')
        if o['type']=='started': L[k]=o.get('label')
        elif o['type']=='result': D.add(k)
    print(os.path.basename(os.path.dirname(p)),'running:',sorted(v for k,v in L.items() if k not in D),'| finished',len(D))

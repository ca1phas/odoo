#!/usr/bin/env python3
"""What the work has used so far, by agent (tokens and list-price dollars), next to the plan meter."""
import json,glob,os
P=dict(i=3,o=15,r=.3,w5=3.75,w1=6); B='/root/.claude/projects/-home-user-odoo/'
def cost(p):
    seen={}
    for l in open(p,encoding='utf-8'):
        try: o=json.loads(l)
        except Exception: continue
        if o.get('type')=='assistant': seen[o['message'].get('id')]=o['message'].get('usage') or {}
    t=dict(i=0,o=0,r=0,w5=0,w1=0); top=0
    for u in seen.values():
        t['i']+=u.get('input_tokens',0); t['o']+=u.get('output_tokens',0); t['r']+=u.get('cache_read_input_tokens',0); c=u.get('cache_creation') or {}; t['w5']+=c.get('ephemeral_5m_input_tokens',0); t['w1']+=c.get('ephemeral_1h_input_tokens',0); top=max(top,u.get('cache_read_input_tokens',0)+u.get('cache_creation_input_tokens',0))
    return len(seen),top,t['o'],sum(t[k]*P[k] for k in t)/1e6
if __name__=='__main__':
    tot=0
    for p in glob.glob(B+'*.jsonl')+sorted(glob.glob(B+'*/subagents/*.jsonl'),key=os.path.getmtime):
        n,top,o,c=cost(p); tot+=c; m=p.replace('.jsonl','.meta.json'); d=json.load(open(m)).get('description','') if os.path.exists(m) else 'main'
        print(f'{d[:44]:44} calls {n:4} largest context {top/1000:5.0f}k written {o/1000:5.0f}k  ${c:6.2f}')
    print(f'total ${tot:.2f}')

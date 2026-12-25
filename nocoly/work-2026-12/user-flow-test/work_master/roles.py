#!/usr/bin/env python3
"""Read the role files saved by the MCP tool and compare them (read-only, offline)."""
import json,glob,os,sys
T='/root/.claude/projects/-home-user-odoo/ed308947-7961-59ee-a16a-55535c205df3/tool-results/'
U='/tmp/claude-0/s/904649822862/scratchpad/uat/'
menu=json.load(open(U+'snap/menu.json')); byid={m['id']:m for m in menu}
def roles():
    R={}
    for f in sorted(glob.glob(T+'mcp-Nocoly_MCP-get_role_details-*.txt'),key=os.path.getmtime):
        try: d=json.load(open(f))['data']
        except Exception as e: print('bad',f,e); continue
        R[d['name']]=d
    return R
if __name__=='__main__':
    R=roles(); print(len(R),list(R))
    d=list(R.values())[0]; w=d['worksheetPermissions'][0]
    print({k:(v if not isinstance(v,list) else f'list {len(v)}') for k,v in w.items()})
    print(json.dumps({k:v for k,v in w.items() if k!='fieldPermissions'},ensure_ascii=False)[:3000])

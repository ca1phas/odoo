# rights now, from rolemodels/ (the Roles page's own record), read 25 Dec 01:44
import json,glob
U='/tmp/claude-0/s/904649822862/scratchpad/uat/'
menu=json.load(open(U+'snap/menu.json')); byid={m['id']:m for m in menu}
def load(d): return {x['name']:x for x in (json.load(open(f)) for f in glob.glob(U+'work_master/'+d+'/*.json'))}
RM=load('rolemodels'); OLD=load('old/rolemodels_before')
def code(s):
    m={0:'0',20:'o',30:'t',100:'A'}
    r,e,d,a=s['readLevel'],s['editLevel'],s['removeLevel'],s['canAdd']
    v=s['views']; n=sum(1 for x in v if x.get('canRead'))
    v=s['views']; n=sum(1 for x in v if x.get('canRead'))
    if not(r or e or d or a) or n==0: return '-'
    return f"{m.get(r,r)}{m.get(e,e)}{m.get(d,d)}{'+' if a else ''}"+(f"[{n}/{len(v)}v]" if n!=len(v) else '')
def mat(R): return {n:{s['sheetName']:code(s) for s in x['sheets']} for n,x in R.items()}
M=mat(RM); O=mat(OLD)

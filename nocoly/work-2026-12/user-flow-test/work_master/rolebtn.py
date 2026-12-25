import json,glob,collections
U='/tmp/claude-0/s/904649822862/scratchpad/uat/'
menu=json.load(open(U+'snap/menu.json')); byid={m['id']:m for m in menu}
btn={}
for m in menu:
    if m['type']!=0: continue
    d=json.load(open(f"{U}snap/ws/{m['id']}.json")); btn[m['id']]={b['btnId']:b for b in d.get('btns') or [] if not b.get('disabled') and b.get('status',1)!=9}
RM={}
for f in glob.glob(U+'work_master/rolemodels/*.json'):
    x=json.load(open(f)); RM[x['name']]=x
def off(s): return {(b if isinstance(b,str) else (b.get('btnId') or b.get('id') or b.get('templateId') or b.get('buttonId'))) for b in s.get('unableCustomButtons') or []}
if __name__=='__main__':
    ex=[s for s in RM['Purchase User']['sheets'] if s['sheetName']=='Contacts'][0]; print('sample',json.dumps(ex['unableCustomButtons'],ensure_ascii=False)[:500])
    print('VIEW-ONLY roles that can still press buttons (record right: read, no edit)')
    tot=collections.Counter()
    for n,x in RM.items():
        if n in('Administrator','Operator','Developer','Member'): continue
        out=[]
        for s in x['sheets']:
            if s['readLevel']==0 or s['editLevel']>0 or not any(v.get('canRead') for v in s['views']): continue
            left=[b['name'] for k,b in btn.get(s['sheetId'],{}).items() if k not in off(s)]
            if left: out.append(f"{s['sheetName']}: {', '.join(left)}"); tot[s['sheetName']]+=1
        print('-',n,'|',' ; '.join(out) or 'none')
    print(tot.most_common(40))

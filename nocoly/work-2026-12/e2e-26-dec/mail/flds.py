import json,glob,re
U='/tmp/claude-0/s/540252497051/scratchpad/uft'; M={x['id']:x['name'] for x in json.load(open(f'{U}/snap/menu.json')) if x['type']==0}
FLD={}
for p in glob.glob(f'{U}/snap/ws/*.json'):
    w=p.split('/')[-1][:-5]
    try: C=json.load(open(p))['info']['template']['controls']
    except Exception as e: continue
    for c in C: FLD.setdefault(c['controlId'],[]).append((M.get(w,w),c['controlName'],c['type'],c.get('sourceControlType') or c.get('enumDefault2') or ''))
def name(i): return FLD.get(i,[('?',i,'')])[0]

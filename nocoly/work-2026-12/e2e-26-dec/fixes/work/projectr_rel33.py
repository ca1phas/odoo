import json,glob,os,base64
def conds(o):
    if isinstance(o,dict):
        if 'conditionId' in o and 'conditionValues' in o: yield o
        for v in o.values(): yield from conds(v)
    elif isinstance(o,list):
        for v in o: yield from conds(v)
seen=0
for f in glob.glob('health/wfd/*.json'):
    d=json.load(open(f)); N={x['id']:x for x in d['nodes'].values()}
    for i,x in d['det'].items():
        if N.get(i,{}).get('typeId') not in (9,13): continue
        for c in conds(x.get('filters') or []):
            for v in c.get('conditionValues') or []:
                src=N.get((v or {}).get('nodeId') or '',{})
                if src.get('typeId')==14 and c.get('filedTypeId')==29 and c.get('conditionId') in ('33','9','1','24'):
                    k=d['det'].get(src['id'],{}); 
                    try: code=base64.b64decode(k.get('code') or '').decode()
                    except Exception: code=''
                    out=[l.strip()[:260] for l in code.split('\n') if 'output' in l][:3]
                    ty=[(q.get('controlName'),q.get('type')) for q in k.get('controls') or [] if q.get('controlId')==v.get('controlId')]
                    print(os.path.basename(f)[:-5],d['name'][:50],'>',x.get('name')[:44],'| act',x.get('actionId'),'cond',c['conditionId'],c.get('filedValue'),'<-',src['name'][:30],v.get('controlId'),ty,'\n      ',out)

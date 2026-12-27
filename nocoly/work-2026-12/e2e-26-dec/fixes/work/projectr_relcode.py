"""code steps that read a relation field of a list step or of a single record (read only, from health/wfd)"""
import json,glob,os,re,base64
T={}
for f in glob.glob('snap/ws/*'):
    for c in json.load(open(f))['info']['template']['controls']: T[c['controlId']]=(c['type'],c['controlName'],c.get('enumDefault'))
out=[]
for f in glob.glob('health/wfd/*.json'):
    d=json.load(open(f)); N={x['id']:x for x in d['nodes'].values()}
    for i,x in d['det'].items():
        if N.get(i,{}).get('typeId')!=14: continue
        for a in x.get('inputDatas') or []:
            for nid,fid in re.findall(r'\$([0-9a-f]{24})-([0-9a-f]{24})\$',str(a.get('value') or '')):
                if T.get(fid,(0,))[0] in (29,) and N.get(nid,{}).get('typeId') in (13,7,0,6):
                    try: code=base64.b64decode(x.get('code') or '').decode()
                    except Exception: code=''
                    out.append((N[nid]['typeId'],d['name'],N[i]['name'],a['name'],T[fid][1],T[fid][2],os.path.basename(f)[:-5],code))
import collections
print(collections.Counter(o[0] for o in out))
for o in [o for o in out if o[0]==13][:14]:
    ls=[l.strip()[:200] for l in o[7].split('\n') if re.search(r'\b'+re.escape(o[3])+r'\b',l)]
    print(o[6],o[1][:60],'>',o[2][:50],'| in',o[3],'= list.',o[4],o[5]); print('     ','\n      '.join(ls[:4]))

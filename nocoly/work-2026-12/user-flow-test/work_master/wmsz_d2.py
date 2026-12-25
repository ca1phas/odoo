import sys,glob,json,collections
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
L={m['name']:m for m in (json.load(open(f)) for f in glob.glob(UAT+'/work_master/wmsz_live/*.json'))}
first={}
for f in sorted(glob.glob(FIX+'/backup/roles/*.json'),key=os.path.getmtime): first.setdefault(json.load(open(f))['name'],f)
def by_id(m):
    m=copy.deepcopy(m); nm=lambda x:x
    return m
def flat2(m):
    o={}
    for k,v in m.items():
        if k not in('sheets','pages','description'): o[(k,)]=json.dumps(v,sort_keys=True)
    for sh in m['sheets']:
        i=sh['sheetId']
        for k,v in sh.items():
            if k in('sheetName','sortIndex','iconUrl','navigateHide'): continue
            if k=='views':
                for x in v:
                    for a in('canRead','canEdit','canRemove'): o[(i,'v',x['viewId'],a)]=x.get(a)
            elif k in('fields','userFileds'):
                for x in v:
                    for a in('notRead','notEdit','notAdd','isDecrypt'):
                        if a in x: o[(i,'f',x.get('fieldId') or x.get('id'),a)]=x[a]
            elif k=='unableCustomButtons':
                for x in v: o[(i,'b',x['buttonId'])]=True
            else: o[(i,k)]=json.dumps(v,sort_keys=True)
    for p in m['pages']: o[('page',p['pageId'])]=p['checked']
    return o
names={}
for sh in L['Member']['sheets']:
    names[sh['sheetId']]=sh['sheetName']
    for x in sh['views']: names[x['viewId']]=x['viewName']
    for x in sh['fields']: names[x['fieldId']]=x['fieldName']
for p in L['Member']['pages']: names[p['pageId']]=p['name']
for r in sys.argv[1:]:
    a=json.load(open(first[r])); A,B=flat2(a),flat2(L[r])
    oldids={x['sheetId'] for x in a['sheets']}
    oldsub={x.get('viewId') or x.get('fieldId') for sh in a['sheets'] for x in sh['views']+sh['fields']}
    print('==',r,os.path.basename(first[r])); new=collections.Counter(); 
    for k in sorted(set(A)|set(B),key=str):
        if A.get(k)==B.get(k): continue
        if k[0]!='page' and k[0] not in oldids and len(k)>1: new['new list '+names.get(k[0],k[0])]+=1; continue
        if len(k)==4 and k[2] not in oldsub: 
            if (k[1]=='v' and B.get(k)): print('  NEW VIEW OPEN',names.get(k[0]),names.get(k[2]),k[3])
            new['new view/field']+=1; continue
        print('  ',[names.get(x,x) for x in k],str(A.get(k))[:70],'->',str(B.get(k))[:70])
    print('  ',dict(new))

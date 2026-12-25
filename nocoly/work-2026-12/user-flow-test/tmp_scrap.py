from fixlib import *
f=Flow('6ac5b702acc2cad9b03635ca','WMSC-B1','fixer')
try:
    A,B='6b2d9fb4ffa867db91303c98','6b2d9fb5fde3866cd87f031a'; path='6ac5b708f43c1c6efbf3dd74'
    a,b=f.d(A),f.d(B); print({k:(json.dumps(v,ensure_ascii=False)[:420]) for k,v in a.items() if v and k in('conditions','filters','sorts','executeType','fields','findFields')})
    others=[f.nodes[i]['name'] for i,d in f.det.items() if i not in(A,B) and (A in json.dumps(d) or B in json.dumps(d))]; print('read by later steps:',others)
    if others: raise Stop('a later step reads them')
    def again(old,after,name,keep):
        n=f.add(after,SEARCH,name,action=keep['actionId'],ws=keep['appId']); d=json.loads(json.dumps(keep).replace(old,n)); d.pop('id',None); return n,d
    na,da=again(A,path,'The usual scrap location ',a); f.set(na,lambda d:d.update({k:v for k,v in da.items() if k!='name'}))
    nb,db=again(B,na,'It gets the usual scrap location ',b); db=json.loads(json.dumps(db).replace(A,na)); f.set(nb,lambda d:d.update({k:v for k,v in db.items() if k!='name'}))
    f.remove(B,replaced=True); f.remove(A,replaced=True)
    mp=f.raw['flowNodeMap']; i='6ac5b702acc2cad9b03635cb'
    print('order now:',end=' ')
    for _ in range(7):
        n=mp.get(i); 
        if not n: break
        print(n.get('name') or 'path','->',end=' '); i=path if n.get('typeId')==1 else n.get('nextId')
    print(); d=f.diff(quiet=True); print('differs:',{k:v[:3] for k,v in d.items()}); print(f.check()[1][:200])
    f.publish(['usual scrap location'],'the two steps that fill in the usual scrap location stand behind the question whether the scrap exists, so a scrap with a location is validated again')
except Exception as e: print('ERR',repr(e)[:600]); f.drop()

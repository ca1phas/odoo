import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.argv=['x']
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/b22b.py').read().split("if __name__")[0])
f=Flow('6b2a0235ffa867db911675d4','MRP-B22','mrp')
try:
    st='6b2a0235ffa867db911675d6'; q=f.add('Its stock move (Draft)',MANY,'The lots that went through it',action='400',ws=LINE)
    ra=fn.get_nodes(s,f.wid)['flowNodeMap'][q]; print('fresh',ra.get('isException'))
    g=lambda w,n:(lambda d:{k:(v if len(str(v))<400 else str(v)[:400]) for k,v in d.get('data',d).items() if k not in('flowNodeList','appList','selectNodeObj','controls')})(fn.get_node_detail(s,w,n,MANY))
    fl=json.loads(json.dumps(EXC).replace('6b2a493ffde3866cd818b46a',q).replace('6b0f81ded8ba16a402f3b624',st))
    f.set(q,{'filters':fl}); print('filter only',fn.get_nodes(s,f.wid)['flowNodeMap'][q].get('isException'))
    A=g(f.wid,q); B=g(PL,'6b2a493ffde3866cd818b46a')
    for k in sorted(set(A)|set(B)):
        if A.get(k)!=B.get(k): print(k,'MINE',A.get(k),'| THEIRS',B.get(k))
    k=[x for x in fn.get_nodes(s,f.wid)['flowNodeMap'].values() if x.get('isException')]; print([(x['name']) for x in k])
except Exception as e: print('ERR',repr(e)[:600])
f.drop()

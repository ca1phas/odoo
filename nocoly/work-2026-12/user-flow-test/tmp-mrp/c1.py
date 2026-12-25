import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.argv=['x']
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/b22b.py').read().split("if __name__")[0])
f=Flow('6b2a022dffa867db9116646b','MRP-B21','mrp')
try:
    st='6b2a022dffa867db9116646d'
    c=put(f,"The product's stock move (Draft)",'Does the order name a lot?',[('lot',f'${st}-6b2de9a24c38d63d3e83c091$'),('qty',f'${st}-6b29ff743c113f17705ed42b$')],{'lot':'x','qty':'2'},ONE)
    m=lst(f,c,'The lot to take apart')
    g=lambda w,n:(lambda d:{k:(v if len(str(v))<150 else str(v)[:150]) for k,v in d.get('data',d).items() if k not in('flowNodeList','appList','selectNodeObj')})(fn.get_node_detail(s,w,n,MANY))
    A=g(f.wid,m); B=g(PL,'6b214f41663670b2ce5d5b34')
    for k in sorted(set(A)|set(B)):
        if A.get(k)!=B.get(k): print(k,'MINE',A.get(k),'| THEIRS',B.get(k))
    ra=fn.get_nodes(s,f.wid)['flowNodeMap'][m]; rb=fn.get_nodes(s,PL)['flowNodeMap']['6b214f41663670b2ce5d5b34']
    for k in sorted(set(ra)|set(rb)):
        if ra.get(k)!=rb.get(k): print('RAW',k,str(ra.get(k))[:150],'|',str(rb.get(k))[:150])
    print(re.findall(r'(code .*|nodeId .*|message .*)',f.check()[1]))
except Exception as e: print('ERR',repr(e)[:600])
f.drop()

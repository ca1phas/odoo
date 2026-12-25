import sys; GO='go' in sys.argv; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
O=optkeys('Work Orders','Status'); W=O['Waiting Another Operation']; R=O['Ready']; CONF=optkeys('Manufacturing Orders','State')
def run(wid,fn,names,what):
    f=Flow(wid,'MRP-B3','mrp')
    try:
        fn(f); f.show(); print(f.check()[1][-260:].replace('\n',' ')); 
        if GO: f.publish(names,what)
        else: f.drop()
    except BaseException as e: import traceback; traceback.print_exc(); f.drop(); sys.exit(1)
ST_R={'fieldId':WF['status'],'type':11,'enumDefault':0,'fieldValue':R}
def parent(f):
    sp=f.id('One work order per operation'); t='6b2932a6e4b29d3f7dd78370'
    q=search(f,sp,'The first of them',WO,[(WF['mo'],'Manufacturing Order',29,33,[val(t,'The order is confirmed',0)]),(WF['status'],'Status',11,9,[opt(W,'Waiting Another Operation')])],[(WF['seq'],True),('ctime',True)])
    y,n=branch(f,q,'Is there one?','Yes',[[cond(q,'The first of them',7,'406','rowid','Record ID',2,7)]],'No')
    write(f,y,'It is Ready, the others wait',WO,q,[ST_R])
def child(f):
    n=f.id('The work order (Ready)')
    def ch(d):
        x=next(x for x in d['fields'] if x['fieldId']==WF['status']); assert x['fieldValue']==R; x['fieldValue']=W; d['name']='The work order, it waits for the one before'
    f.set(n,ch)
def done(f):
    y=next(i for i,r in f.nodes.items() if r['name']=='Some left'); t='6b29332bffa867db91e70a13'
    src=f.d('Its order, if confirmed or in progress')
    q=f.add(y,SEARCH,'Its order, while it is being made',action='406',ws=MO)
    fl=json.loads(json.dumps(src['filters']).replace('6b2933b3fde3866cd8c569b0',q).replace('Its order, if confirmed or in progress','Its order, while it is being made'))
    f.set(q,{'appId':MO,'appType':1,'actionId':'406','executeType':2,'filters':fl,'sorts':src.get('sorts') or []})
    x=search(f,q,'The next work order, while it waits',WO,[(WF['mo'],'Manufacturing Order',29,33,[val(t,'按鈕觸發',0,WF['mo'],'Manufacturing Order')]),(WF['status'],'Status',11,9,[opt(W,'Waiting Another Operation')]),(WF['seq'],'Sequence',6,14,[val(t,'按鈕觸發',0,WF['seq'],'Sequence')])],[(WF['seq'],True),('ctime',True)])
    a,b=branch(f,x,'Does one wait?','Yes: it can start',[[cond(q,'Its order, while it is being made',7,'406','rowid','Record ID',2,7),cond(x,'The next work order, while it waits',7,'406','rowid','Record ID',2,7)]],'No')
    write(f,a,'The next one is Ready',WO,x,[ST_R])
run('6b2932a6e4b29d3f7dd78375',parent,['The first of them','Is there one?','Yes','No','It is Ready, the others wait'],'the first work order of an order becomes Ready, the others wait for the one before')
run('6b29332bffa867db91e70a12',done,['Its order, while it is being made','The next work order, while it waits','Does one wait?','Yes: it can start','No','The next one is Ready'],'a finished work order makes the next one Ready')
run('6b2932c8e4b29d3f7dd784a4',child,['The work order'],'a work order starts as Waiting Another Operation')

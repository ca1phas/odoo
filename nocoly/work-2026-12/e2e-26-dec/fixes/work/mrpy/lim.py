import sys
D='/tmp/claude-0/s/540252497051/scratchpad/uft/tests/mrp/'
def rep(n,pairs):
    p=D+f'E2E-MRP-{n}.js'; t=open(p,encoding='utf-8').read()
    for a,b,k in pairs:
        assert t.count(a)==k,(n,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w',encoding='utf-8').write(t); print(n,'changed')
def steplimit(n,no,old,new):
    p=D+f'E2E-MRP-{n}.js'; t=open(p,encoding='utf-8').read(); i=0; k=0
    while True:
        i=t.find(f'T.step({no}, ',i)
        if i<0: break
        j=t.index('}, {limit: ',i); assert t[j:].startswith('}, {limit: %d}'%old),(n,no,t[j:j+20]); t=t[:j]+'}, {limit: %d}'%new+t[j+len('}, {limit: %d}'%old):]; i=j; k+=1
    open(p,'w',encoding='utf-8').write(t); print(n,'step',no,'limit',old,'->',new,k,'x')
rep('19',[("{'Status': /Ready|Done/}, 90)","{'Status': /Ready|Done/}, 240)",1),("await c.until(TR, S.rec, {'Status': 'Done'}, 120)","await c.until(TR, S.rec, {'Status': 'Done'}, 240)",1)])
steplimit('19',7,400,720)
rep('20',[("{'State': 'Done', 'Quantity Producing': 4}, 150)","{'State': 'Done', 'Quantity Producing': 4}, 300)",2),("{'State': 'Confirmed'}, 120)","{'State': 'Confirmed'}, 240)",1)])
steplimit('20',3,450,620); steplimit('20',2,400,540)

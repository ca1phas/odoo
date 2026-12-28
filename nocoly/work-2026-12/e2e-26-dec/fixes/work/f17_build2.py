"""E2E-FIN-17: the other workflows that make a document line by line set the mark and take it off"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from f17_build1 import *
def go(wid,marks,clears,inline=()):
    try:
        f=Flow(wid,FIND,LANE); names=[]
        try:
            for n in marks: f.set(n,lambda d: fields(d,setm)); names.append(n)
            for n,node in inline:
                if f.det[f.id(n)].get('selectNodeId')!=f.id(node): raise Stop(f'{n} does not write to {node}')
                f.set(n,lambda d: fields(d,clr)); names.append(n)
            for after,name,node in clears:
                src=f.det[f.id(node[1:])]['selectNodeId'] if node.startswith('=') else f.id(node)
                a=f.add(after,ACTION,name,action='2',ws=INV); f.set(a,{'appId':INV,'appType':1,'actionId':'2','selectNodeId':src,'fields':[clr]}); names.append(name)
            f.publish(names,'The document says that its lines are still being made, until all of them are there; Confirm waits for it')
        except Exception as e:
            say('  !!',type(e).__name__,str(e)[:300]); f.drop(); fixlib.unlock(wid)
    except Exception as e: say('  !! not begun:',wid,str(e)[:260])
go('6b2e29d6ffa867db91768ca8',['Make the customer debit note','Make the vendor debit note'],[('Clear the form for next time','All its lines are there','Find the debit note just made')])
go('6aed2d6aba9d708102891429',['Make the invoice','Add the order to it'],[('One invoice line per order line','All its lines are there','Find the invoice just made'),('One line on it per order line','All lines of this order are there','=Add the order to it')])
go('6b1fb7dfa7d279fdd1b116cd',['Make the draft bill'],[],[('The Buyer owns the bill','Find the bill just made')])
go('6b2db3cbf628c04aa3a8aeb6',['Make the draft bill','The bill names this order'],[('One bill line per order line','All lines of this order are there','=The bill names this order')])
go('6b2b1b8bffa867db91d9c9dc',['Make the invoice'],[('Each service on the invoice','All its lines are there','Make the invoice')])
go('6b2a9d95becccd95cf7fb58a',['Make the down payment invoice'],[('A line for each tax','All its lines are there','Make the down payment invoice')])

"""E2E-PRJ-B5: the orders that only a task of the project names count too, as in Odoo (tasks' sale_line_id in _get_sale_order_items_query)"""
from projectr_b5_sub3 import *
T_P,T_O,T_I='6b201cbbe65be97d24838926','6b2b297260452c88e5560596','6b2b297260452c88e5560594'; O_T='6b2b297260452c88e5560597'
S0,L1='A task without an order','Its tasks that name an order'
asc=[dict(controlId='ctime',controlType=16,isAsc=True)]
def spare(f,after):
    """any task that names no order: with it the list after it is never empty (a sum whose filter looks at an empty list fails)"""
    return f.add(after,SEARCH,S0,dict(appId=ws_id('Tasks'),appType=1,actionId='406',executeType=2,filters=groups([cond('Tasks',T_O,32),cond('Tasks',T_I,32)])),action='406',ws=ws_id('Tasks'))
def tasks(f,after,name,first):
    z=spare(f,after); zv=val(f,z); return f.add(z,MANY,name,dict(appId=ws_id('Tasks'),appType=1,actionId='400',filters=groups(first,[cond('Tasks','rowid',1,zv)]),sorts=asc,numberFieldValue=number(100),execute=True),action='400',ws=ws_id('Tasks'))
if __name__=='__main__':
    f=Flow(SUBP,'E2E-PRJ-B5',lane='projectr'); p=val(f,'The project'); sale=lambda: cond('Orders',O_ST,1,SALE())
    l=tasks(f,'The project',L1,[cond('Tasks',T_P,33,p),cond('Tasks',T_O,31)])
    f.set(F1,dict(filters=groups([sale(),cond('Orders',O_P,33,p)],[sale(),cond('Orders',O_PS,33,p)],[sale(),cond('Orders',O_T,33,val(f,l))])))
    f.show(); say({k:[y[:120] for y in v[:4]] for k,v in f.diff(quiet=True).items()})
    f.publish([S0,L1,F1],'the orders that a task of the project names count too')
    S=json.load(open('state/E2E-PRJ-12.json'))['runs']; M=json.load(open('fixes/work/projectr_made.json'))
    say('tasks only:'); 
    M['tasksonly']=S['5']['p']; json.dump(M,open('fixes/work/projectr_made.json','w')); say(get('Orders',S['5']['o'],['Number','Status','Amount to Invoice (MYR)','Amount to invoice without own project (MYR)']))
    t=Sheet('Tasks'); say('a task without a line, and one with it',len([1 for x in rows('Tasks') if rel(x.get(T_I)) and not rel(x.get(T_O))]),'tasks name a line but no order')
    test(M['only'],P)

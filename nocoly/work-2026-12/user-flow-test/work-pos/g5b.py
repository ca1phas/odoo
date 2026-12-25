from gbtn import *
w=Sheet('POS Configs','POS-B5','pos'); old=w.button('Open Session'); new=copy.deepcopy(old)
a,c=new['filters'][0]['groupFilters'][0],new['filters'][1]['groupFilters'][0]
c['filterType']=7
for x in (a,c): x['spliceType']=1
new['filters']=[a,c]
new['desc']='Opens the till of this shop for selling. Offered while the shop has no open session.'
save_btn(w,old,new,'offered only while the shop is active and has no open session','POS-B5')

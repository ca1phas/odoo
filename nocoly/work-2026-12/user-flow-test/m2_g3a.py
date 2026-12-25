from fixlib import *
import sys
def lk(name, rel, src, styp, desc, alias, row, col=0):
    return dict(controlName=name,type=30,row=row,col=col,size=6,enumDefault=1,dataSource=f'${rel}$',sourceControlId=src,sourceControlType=styp,strDefault='00',desc=desc,fieldPermission='011',alias=alias,advancedSetting={'sorttype':'en'})
def ff(name, ex, desc, alias, row, col=0, perm='100', size=6, dot=2):
    return dict(controlName=name,type=53,row=row,col=col,size=size,dot=dot,enumDefault2=6,dataSource=json.dumps({'type':'mdfunction','expression':ex,'status':1}),desc=desc,fieldPermission=perm,alias=alias,
                advancedSetting={'analysislink':'1','sorttype':'zh','prefix':'RM','thousandth':'0','dotformat':'0','roundtype':'2'} if dot==2 else {'analysislink':'1','sorttype':'zh'})
IDS='m2_ids.json'
def load(): return json.load(open(IDS)) if os.path.exists(IDS) else {}
def keep(k,d): x=load(); x[k]={**x.get(k,{}),**d}; json.dump(x,open(IDS,'w'),indent=1)
S='$'
if __name__=='__main__':
    C='6b2b281ebb0a1fd6d9c2763d'; W='6b29326260452c88e554ae56'
    w=Sheet(C,'MRPB-G3','mrp2')
    P='6b2b28234c38d63d3e7f9a58'; U='6b2b28234c38d63d3e7f9a5b'; M='6b2b28234c38d63d3e7f9a5e'
    n=w.add([lk('Cost of the Product (Service)',P,'6aa90c69f363582dd37a6229',8,'What one costs, in the unit of the product.','x_product_cost',11,0),
             lk('Factor of the Product\'s Unit (Service)',P,'6b2a24cd60452c88e554f910',6,'How the unit of the product counts.','x_product_unit_factor',11,1),
             lk('Unit Factor (Service)',U,'6aa8d19a4a22ad87b728cb79',6,'How the unit of this line counts.','x_unit_factor',12,0),
             lk('Value Used (Service)',M,'6b1792347b41a95eb721163f',8,'What the goods that left the stock are worth.','x_move_value',12,1)],'look-ups for the planned and real cost of a component')
    keep('C',n)
    o=Sheet(W,'MRPB-G3','mrp2')
    ST='$6b29326260452c88e554ae62$'; EXP='SUM($6b29326260452c88e554ae6b$)'; REAL='SUM($6b29326260452c88e554ae6c$)'; RATE='SUM($6b2b3d773c113f1770605fe8$)'; MODE='$6b2b3d773c113f1770605fe9$'
    pl=f'IF({ST}=="Cancelled",0,{EXP}/60*{RATE})'
    mins=f'IF(AND({EXP}>0,CONCAT({MODE},"")=="Theoretical time",OR({ST}=="In Progress",{ST}=="Finished")),{EXP},IF({REAL}>0,{REAL},IF({ST}=="Finished",{EXP},0)))'
    rl=f'IF({ST}=="Cancelled",0,{mins}/60*{RATE})'
    n=o.add([ff('Planned Cost',pl,'The expected minutes at the hourly cost of the work center.','x_planned_cost',7), 
             ff('Real Cost',rl,'The real minutes at the hourly cost of the work center. An operation that is finished without recorded time, or whose cost is based on the theoretical time, counts its expected minutes.','x_real_cost',7,1)],'planned and real cost of a work order')
    keep('W',n)

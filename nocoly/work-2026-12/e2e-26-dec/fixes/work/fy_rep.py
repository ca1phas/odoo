"""own TEST repair orders, status New: fy_rep.py <n>  -> fixes/work/fy/reps.json [[id, reference]]"""
from fy_lib import *
RO=ws_id('Repair Orders'); CU=json.load(open(f'{FIX}/work/fy/cust.json'))['id']; o=one(RO,rows(RO,[],1,[{'controlId':'ctime','datatype':16,'isAsc':False}])[0]['rowid'])
def mk(i): return add(RO,{'Customer':CU,'Status':'New','Operation Type':sids(RO,'Operation Type',o),'Location':sids(RO,'Location',o),'Scheduled Date':f'{now():%Y-%m-%d %H:%M:%S}','Product Quantity':'1','Repair Description':f'TEST 28DEC FY deck {i}'})
ids=[mk(i) for i in range(int(sys.argv[1]))]; time.sleep(9); out=[]
for i in ids: x=one(RO,i); out.append([i,val(RO,'Repair Reference',x),val(RO,'Status',x)])
json.dump(out,open(f'{FIX}/work/fy/reps.json','w')); print(out)

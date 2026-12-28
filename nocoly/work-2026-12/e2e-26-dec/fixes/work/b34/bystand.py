"""How many order lines of the app hold stock figures (own test lines apart)"""
from log import *
AV=fid(LINES,'Availability',11); PV=fid(LINES,'Product',29); D=json.load(open('state.json')); out=[]; p=1
r=rows(LINES,[{'controlId':AV,'dataType':11,'spliceType':1,'filterType':8,'values':[]}],1000)
own=[x for x in r if any(i in (D['aV'],D['bV']) for i in ids(x.get(PV)))]; print((dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%H:%M:%S'),'lines with figures',len(r)-len(own),'own',len(own)); json.dump(sorted(x['rowid'] for x in r if x not in own),open('bystand.json' if len(sys.argv)<2 else sys.argv[1],'w'))

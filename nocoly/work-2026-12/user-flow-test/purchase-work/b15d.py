import sys; sys.path.insert(0,'.')
from fixlib import *
F=open('purchase-work/b15.id').read().strip()
f=Flow('6b1fcb477550ca82e61c367e','PURCHASE-B15','purchase')
try:
    def ch(d):
        c=d['code']; a="var kept = day(input.planned) && day(input.today) > day(input.planned);"; h="// today, planned: the day it is now and the order's Expected Arrival;"
        assert a in c and h in c
        c=c.replace(a,"var due = day(input.own) || day(input.planned), kept = due && day(input.today) > due;").replace(h,h[:-1]+" (for a line without a day); own: the line's own Expected Arrival;")
        d['code']=c
        i=copy.deepcopy([x for x in d['inputDatas'] if x['name']=='planned'][0]); i['name']='own'; i['value']='$6b1fcb527550ca82e61c36fd-'+F+'$'; d['inputDatas'].append(i)
    f.set("Received, in the line's unit",ch); open('purchase-work/ont.js','w').write(f.code("Received, in the line's unit")); f.diff()
    if 'go' in sys.argv: f.publish(["Received, in the line's unit"],"on time is judged by the day of the line, not of the order")
    else: f.drop()
except Exception as e: print('ERR',repr(e)[:600]); f.drop()

from fixlib import *
import sys
f=Flow(sys.argv[1],'CRM-G15','crm')
f.show()
for n in sys.argv[2:]: print('##',n); print(json.dumps(_clean(f.d(n)),ensure_ascii=False)[:2600])
f.drop()

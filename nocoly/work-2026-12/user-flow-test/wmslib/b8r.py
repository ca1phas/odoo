from fixlib import *
import sys
sys.path.insert(0,'/home/user/odoo/nocoly/build')
f=Flow('6afbeb761a2680294a38518f','WMS-B8','wms')
d=f.d('Lot from name - decide'); print(json.dumps(d.get('inputDatas') or d.get('input'))[:1500])
d=f.d(0) if False else None
st=f.d('Trigger by worksheet'); print(json.dumps(st.get('operateCondition'))[:1500], st.get('assignFieldIds'), st.get('triggerId'))

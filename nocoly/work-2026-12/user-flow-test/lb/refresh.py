import sys,json
from lib import *
st=Sheet('Stock'); C={c['controlName']:c['controlId'] for c in st.controls}
def val(b):
    x=s.api_call('Worksheet','GetRowDetail',{'worksheetId':st.id,'rowId':b,'getType':1,'appId':APP,'getTemplate':False}); r=json.loads(x.get('data',x)['rowData']); return {k:r.get(C[k]) for k in ('Incoming Posted Quantity','On Hand','Free To Use')}
b=sys.argv[1]; print('before',val(b)); r=s.api_call('Worksheet','RefreshSummary',{'worksheetId':st.id,'rowId':b,'controlId':C['Incoming Posted Quantity']}); print(str(r)[:200]); print('after',val(b))

from fixlib import *
import fixlib
_fn=fixlib._fn; S=fixlib.s
w=Sheet('Invoice Lines','FIN-B13','finance')
for n in ['Total','Discount taken off the tax base (Service)',"Document's discount off the tax base (Service)",'Tax ids']:
    c=w.c(n); print(n,c['controlId'],c['type'],c.get('dataSource'),c.get('sourceControlId'),c.get('dot'))
I=Sheet('Invoices','FIN-B13','finance')
for c in I.controls:
    if 'tax base' in c['controlName'].lower() or c['controlName']=='Currency Rate': print(c['controlName'],c['controlId'],c['type'],str(c.get('dataSource'))[:200])
i='6ab60da594093ab76b0e11fd'
for n in _fn.summarize_flow_nodes(_fn.get_nodes(S,i),i)['nodes']:
    if n['name']=="This line's taxes":
        d=_fn.get_node_detail(S,i,n['id'],13); d=d.get('data',d)
        json.dump(d,open('tmp_lt.json','w'),ensure_ascii=False)
        print({k:v for k,v in d.items() if k not in('controls','fields','flowNodeList','appList','selectNodeObj','formulaMap') and not isinstance(v,(list,dict))}); print(json.dumps(d.get('sorts')))
i='6b292f8bf628c04aa3162fb0'
f=Flow(i,'FIN-B13','finance')
d=f.d('Its share'); print(json.dumps(d['inputDatas'],ensure_ascii=False)); print({k:v for k,v in d.items() if k not in('code','inputDatas','controls')}); print([c['controlId'] for c in d.get('controls') or []])
f.show(); f.drop()

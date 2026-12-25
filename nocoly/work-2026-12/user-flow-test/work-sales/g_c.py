from fixlib import *
f=Flow('6ab2d2c0a2c872a5c14057fc','SALES-G2','sales')
f.show()
st=f.d(list(f.det)[0]); print({k:st.get(k) for k in('operateCondition','assignFieldIds','triggerId','selectNodeId')})
w=Sheet('Order Lines'); c=w.c('Order Status'); print(json.dumps(c,ensure_ascii=False)[:2500])

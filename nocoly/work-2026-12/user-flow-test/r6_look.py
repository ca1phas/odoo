from fixlib import *
w=Sheet('Invoices','FIN-B7','finance')
for i in('6adac5b08b55cec0572218ac','6adac5cdfe0c0b51fb8e4f5b','6adac5cdfe0c0b51fb8e4f5c','6adb2d4bcf181d9d8633cea0','6adb2d4bcf181d9d8633cea1','6aed46b2186fe0df05a459e6'):
  c=w.c(i); print(json.dumps({k:v for k,v in c.items() if v not in(None,'',[],{},False,0) and k not in('relationControls','sourceControl','deleteTime','lastEditTime')},ensure_ascii=False)[:420])
f=Flow('6aed2a4a25c83a31540eb6aa','FIN-B7','finance'); f.drop()

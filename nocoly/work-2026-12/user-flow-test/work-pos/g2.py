from fixlib import *
w=Sheet('POS Payment Methods','POS-B2','pos')
for c in w.controls: print(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission'),'req' if c.get('required') else '',c.get('alias'),(c.get('advancedSetting') or {}).get('filters','')[:700], (c.get('sourceControl') or {}).get('controlName') if c['type']==29 else '')
for r in w.rules(): print(r['name'],r['type'],r.get('checkType'),r['disabled'],json.dumps(r['filters'],ensure_ascii=False)[:500],json.dumps(r['ruleItems'],ensure_ascii=False)[:300])
C=Sheet('POS Configs'); c=C.c('Payment Methods'); print(c['controlId'],c['advancedSetting'].get('filters'))
J=w.c('Journal')['controlId'] if any(c['controlName']=='Journal' for c in w.controls) else ''

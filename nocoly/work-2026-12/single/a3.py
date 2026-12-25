from cj import *
for w in sys.argv[1:]:
  f=Flow(w,'FINB-B3','finance')
  try:
    f_steps=[l for l in f.steps] if hasattr(f,'steps') else []
    ids=re.findall(r'\((START|ACTION|SEARCH|GET_MORE_RECORD)[^)]*\) (\w{24})',open('/dev/null').read())
    for i in f.nodes if hasattr(f,'nodes') else []: pass
    import io,contextlib
    b=io.StringIO()
    with contextlib.redirect_stdout(b): f.show()
    for m in re.finditer(r'- (.*) \((\w+)[^)]*\) (\w{24})',b.getvalue()):
      n,t,i=m.groups()
      if t in('START','ACTION'):
        d=f.d(i)
        if t=='START': print('START',n,'fields',d.get('assignFieldIds'),'| cond',cs(d.get('operateCondition'))[:500])
        else: print(' ',n,'->',[ (x.get('fieldName') or x.get('alias'), x.get('nodeName'), x.get('fieldValueName') or x.get('fieldValue')) for x in d.get('fields',[])])
  finally: f.drop()

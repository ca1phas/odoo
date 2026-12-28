"""Messages that do not say which document they are about (read only, from the dump). A button pressed for several ticked records sends one message each: then nobody knows which one it was."""
import sys,json,re,collections; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import st,lost2; from lost2 import *
world(); TIT={}; BT={}
for p in glob.glob(WSD):
    d=json.load(open(p)); i=d['info']
    for c in i['template']['controls']:
        if c.get('attribute')==1: TIT[i['worksheetId']]=c['controlId']
    for b in d.get('btns') or []: BT[b['btnId']]=b
IDENT=re.compile(r'number|reference|name|title|description|summary|display|subject|key|session id|request|lot/|work order|lead|opportunity|product|employee|applicant',re.I); n=0
for o in sorted(ALL.values(),key=lambda o:(MOD(o.id),o.name)):
    if not ON(o.id): continue
    for i,_ in o.O:
        if o.N[i].get('typeId') not in (5,17,27): continue
        n+=1; f=set()
        def add(s,d=0):
            for a,c in o.R.get(s,()):
                f.add(FN.get(c,('',c))[1] if c in FN else c)
                if o.N.get(a,{}).get('typeId')==14 and d<4: add(a,d+1)
        x=o.D[i]
        for a,b,c,e in lost.REF.findall(' '.join(str(x.get(k) or '') for k in('title','sendContent','content'))):
            s,k=a or c,b or e; f.add(FN.get(k,('',k))[1])
            if o.N.get(s,{}).get('typeId')==14: add(s)
        if any(IDENT.search(str(q)) for q in f): continue
        b=BT.get((o.D.get(o.start) or {}).get('triggerId'),{}); a411=o.N[o.start].get('actionId')=='411'
        print(MOD(o.id),o.id[-5:],WS.get(o.ws,'?')[:20],'›',o.name[:30],'| t%s «%s» |'%(o.N[i]['typeId'],str(o.N[i].get('name'))[:30]),'MANY AT ONCE' if b.get('isBatch') and not a411 else ('once for all' if a411 else ('one record' if b else WI.get(o.id,{}).get('kind'))),'|',re.sub(r'\s+',' ',st.rd(x.get('sendContent') or x.get('content') or '',o.N))[:120])
print(n)

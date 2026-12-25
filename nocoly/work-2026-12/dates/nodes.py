import json,re,collections
from uses import F,date,ctl
TY={0:'start',1:'branch',2:'branch path',6:'write',7:'search',8:'webhook',9:'formula',10:'message',11:'email',12:'delay',13:'get many',14:'code',16:'sub-process',17:'push',18:'file',20:'pbp',21:'json',27:'notice',29:'loop',31:'ai'}
text=[]; copy=collections.Counter(); rows=[]
for w,o in F.items():
    for n in o.get('nodes') or []:
        d=n['d']
        if n['type']==14: continue
        s=json.dumps(d,ensure_ascii=False)
        for a,b in set(re.findall(r'\$([0-9a-f]{24})-([0-9a-f]{24})\$',s)):
            if b in date: text.append((o.get('on'),o['name'],n['name'],TY.get(n['type']),date[b][0],date[b][1]+' › '+date[b][2]))
        for f in (d.get('fields') or []):
            v=f.get('fieldValueId')
            if v in date:
                tgt=ctl.get(f.get('fieldId')); tt=tgt[1]['type'] if tgt else 'param'; copy[(TY.get(n['type']),date[v][0],tt)]+=1
                if tt not in(15,16): rows.append((o.get('on'),o['name'],n['name'],date[v][0],date[v][2],'->',tgt[1]['controlName'] if tgt else f.get('fieldId'),tt))
print('texts with a date inside:',len(text)); [print('  ',x) for x in text]
print('copied into a field (step, kind of the date, type of the target):',dict(copy))
print('copied into something that is no date:',len(rows)); [print('  ',x) for x in rows]

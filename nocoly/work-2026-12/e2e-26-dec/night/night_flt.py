# prints the conditions of a workflow's steps in short form (read-only helper of the night tester)
import sys,subprocess,re,json
OPS={'1':'is one of','2':'is not','3':'contains','4':'not contains','7':'not empty','8':'empty','9':'=','10':'!=','11':'<','12':'>','13':'<=','14':'>=','15':'between','17':'<date','18':'>date','40':'>=date','42':'<=date','29':'ticked','30':'not ticked','31':'rel set','32':'rel empty','33':'rel is','34':'rel is not'}
for w in sys.argv[1:]:
    t=subprocess.run(['./wf.py',w,'--detail'],capture_output=True,text=True).stdout
    for line in t.split('\n'):
        s=line.strip()
        if s.startswith('=== '): print(s[:150]); continue
        if s.startswith('- '): print('  '*((len(line)-len(line.lstrip()))//2)+s[:110]); continue
        if not s.startswith('{'): continue
        try: d=json.loads(s)
        except Exception: print('    (unreadable)',s[:200]); continue
        ind='      '+' '*(len(line)-len(line.lstrip()))
        def conds(fl):
            out=[]
            for f in fl or []:
                grp=[]
                for g in f.get('conditions') or []:
                    grp.append(' & '.join(f"{re.sub('«.*','',c.get('filedId',''))} {OPS.get(str(c.get('conditionId')),c.get('conditionId'))} {[v.get('value') or (re.sub('«.*','',str(v.get('controlName') or v.get('controlId') or '')) and (str(v.get('nodeName') or '')+'.'+re.sub('«.*','',str(v.get('controlName') or v.get('controlId') or '')))) for v in c.get('conditionValues') or []]}" for c in g))
                out.append(' OR '.join('('+x+')' for x in grp))
            return ' || '.join(out)
        if d.get('filters'): print(ind+'FILTER',conds(d['filters'])[:900])
        for k in ('operateCondition','conditions'):
            if d.get(k):
                try: print(ind+k,conds([{'conditions':d[k]}])[:900])
                except Exception as e: print(ind+k,json.dumps(d[k],ensure_ascii=False)[:500])
        if d.get('executeTime'): print(ind+'AT',d['executeTime'],'repeat',d.get('repeatType'),d.get('interval'))
        if d.get('formulaValue'): print(ind+'FORMULA',str(d['formulaValue'])[:300])
        for f in d.get('fields') or []:
            print(ind+'SET',re.sub('«.*','',str(f.get('fieldId'))),'=',str(f.get('fieldValue') or '')[:120],(str(f.get('nodeName') or '')+'.'+re.sub('«.*','',str(f.get('fieldValueName') or ''))) if f.get('fieldValueId') else '')
        if d.get('code'): print(ind+'CODE',str(d['code'])[:700].replace('\n',' '))

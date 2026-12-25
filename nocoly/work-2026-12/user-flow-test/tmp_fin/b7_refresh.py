# saves each category's own two accounts again, unchanged, without starting workflows, so that the new helper fields are worked out
import common, json, subprocess, sys, time
WS='6aaa60e17d58b0f44930f052'; A,B='6aab410b7d58b0f44930f5e5','6aab410b7d58b0f44930f5e7'
sid=lambda v:[x['sid'] for x in json.loads(v)] if v and str(v).startswith('[') else []
rows=common.all_rows(WS); depth=lambda r:str(r.get('6aaa6336805aef7032866545')).count(' / ')
pick=sys.argv[1:] 
for r in sorted(rows,key=depth):
    if pick!=['all'] and r['rowid'][:8] not in pick: continue
    f=json.dumps([{'id':A,'value':sid(r.get(A))},{'id':B,'value':sid(r.get(B))}])
    o=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',WS,r['rowid'],'-a','6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9','--fields-json',f,'--no-trigger-workflow','--ignore-rules'],capture_output=True,text=True)
    if o.returncode: print(r['rowid'][:8],(o.stdout+o.stderr)[-300:])
time.sleep(6); new={x['rowid']:x for x in common.all_rows(WS)}; F=json.load(open('tmp_fin/b7_ids.json'))
for r in rows:
    n=new[r['rowid']]; assert sid(n.get(A))==sid(r.get(A)) and sid(n.get(B))==sid(r.get(B)),'ACCOUNT CHANGED '+r['rowid']
    print(r['rowid'][:8],n.get('6aaa6336805aef7032866545')[-40:],'| own',[x[:6] for x in sid(n.get(A))+sid(n.get(B))],'| use',str(n.get(F['Income'][1]))[:6],str(n.get(F['Expense'][1]))[:6])

from fixlib import *
src=open('g15_b.py').read(); exec(src.split('nodes=[')[0].split('from fixlib import *')[1])
tail=[one('inv','The document as it stands now',I,[it('inv','rowid',2,'eq',fld('trigger','rowid'))]),
 {'nodeAlias':'cnt','nodeType':'branch','name':'Can it count for a team?','config':{'mode':'exclusive','paths':[
  path('c1','It is posted',[it('inv',ST,11,'eq',{'kind':'literal','value':'4524c691-8ce2-46bf-8a27-c2a857379a81'}),it('inv',TEAM,29,'eq',fld('trigger','rowid'))],[
   {'nodeAlias':'tm','nodeType':'get_relation','name':'Its team','config':{'worksheet':I,'target':{'node':'inv'},'fields':[{'fieldId':TEAM}]}}]),
  path('c2','Not yet',[],[])]}}]
pid=open('g15b.id').read().strip()
r=subprocess.run(['hap','--profile','nocoly','--json','workflow','node','batch-add',pid,'-a',I,'--after',sys.argv[1],'--nodes',json.dumps(tail)],capture_output=True,text=True)
j=json.loads(r.stdout) if r.stdout.strip().startswith('{') else {}; print(j.get('error') or j.get('aliasToNodeId') or r.stdout[-900:],r.stderr[-900:])

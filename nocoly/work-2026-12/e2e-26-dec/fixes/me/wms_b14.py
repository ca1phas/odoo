"""E2E-WMS-B14: a return of 1 of 5 serial numbers sent 2 back. The lines a return is made with (lots, serial numbers, packages, not yet reserved) stayed whatever the demand said.
Now: when they are more than the demand, they go, and the demand is planned anew (for a return: only from what the original transfer brought)."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
f=Flow('6b0f81ded8ba16a402f3b622','E2E-WMS-B14',lane='servicex'); N='Plan, plan again, keep or default?'
A="else if(on(k[i])||on(h[i])||typed||(!known&&!(num(r[i])>0)&&(has(l[i])||has(p[i]))))fixed.push([x,b]);"
B="else if(on(k[i])||on(h[i])||typed)fixed.push([x,b]);\n  else if(!known&&!(num(r[i])>0)&&(has(l[i])||has(p[i])))given.push([x,b]); // the lines a return or a backorder is made with"
C="var kept=0;fixed.forEach(function(x){kept+=x[1];});"
D=C+"\n// 28 Dec 2026: the demand decides (Odoo: a return of 1 of 5 serial numbers takes 1). When the given lines are more than the demand they go, and the demand is planned anew\nvar g=0;given.forEach(function(x){g+=x[1];});\nif(planable&&r6(kept+g)>r6(need)+1e-6)given.forEach(function(x){go.push(x[0]);});else given.forEach(function(x){fixed.push(x);kept+=x[1];});"
def ch(d):
    c=d['code']
    try: t=base64.b64decode(c,validate=True).decode(); enc=True
    except Exception: t=c; enc=False
    assert t.count(A)==1 and t.count(C)==1 and t.count("var fixed=[],mine=[],go=[];")==1,(t.count(A),t.count(C))
    t=t.replace(A,B).replace(C,D).replace("var fixed=[],mine=[],go=[];","var fixed=[],given=[],mine=[],go=[];"); open('/dev/shm/b14.js','w').write(t); d['code']=base64.b64encode(t.encode()).decode() if enc else t; print('stored as','base64' if enc else 'plain text'); return d
f.set(N,ch); f.diff()
import subprocess
T='''const fs=require('fs'),src=fs.readFileSync('/dev/shm/b14.js','utf8');function run(input){let output;const f=new Function('input','let output;'+src+';return output;');return f(input);}
const base={usage:'0dd190ef-13b5-416f-8ef0-cb9345fcdb6c',root:'r',move_unit:'[{"sid":"u"}]',base_unit:'[{"sid":"u"}]',keeps:'1',from:'',mf:'1',bf:'1',tracking:'serial',full_opt:'',mark:''};
const L=(n,x)=>Object.assign({id:JSON.stringify([...Array(n).keys()].map(i=>'l'+i)),qty:JSON.stringify(Array(n).fill(1)),res:JSON.stringify(Array(n).fill(0)),lot:JSON.stringify(Array(n).fill('[{"sid":"s"}]')),pkg:JSON.stringify(Array(n).fill('')),picked:JSON.stringify(Array(n).fill('0')),hand:JSON.stringify(Array(n).fill('0')),planned:JSON.stringify(Array(n).fill('')),uf:JSON.stringify(Array(n).fill('1')),pf:JSON.stringify(Array(n).fill('1'))},x||{});
const show=(t,i)=>{const o=run(Object.assign({},base,i));console.log(t,o.act,o.how,'gone',o.gone.length,'kept',o.kept,'plan',o.plan)};
show('return 1 of 5 numbers :',Object.assign({demand:'1'},L(5)));show('return all 5         :',Object.assign({demand:'5'},L(5)));show('2 given, demand 5    :',Object.assign({demand:'5'},L(2)));show('5 picked, demand 1   :',Object.assign({demand:'1'},L(5,{picked:JSON.stringify(Array(5).fill('1'))})));show('lot line of 10, want 3:',Object.assign({demand:'3'},L(1,{qty:'[10]'})));show('reserved 3, demand 2 :',Object.assign({demand:'2'},L(3,{res:'[1,1,1]',planned:'["1","1","1"]'})));'''
print(subprocess.run(['node','-e',T],capture_output=True,text=True).stdout or 'no output')
if 'go' in sys.argv: f.publish([N],'When the lines a return is made with are more than its demand, they go and the demand is planned anew')
else: f.drop()

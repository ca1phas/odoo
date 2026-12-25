import sys; sys.path.insert(0,'.')
from fixlib import *
OL=ws_id('Order Lines'); SEEN=open('work-sales/seen.id').read().strip(); PV='6aa90c161204328eb1af1b82'
hap=lambda *a: subprocess.run(['hap','--profile','nocoly',*a],capture_output=True,text=True)
wid=open("work-sales/seenwf.id").read().strip()


F=lambda i,n='trigger':{"kind":"field","node":n,"fieldId":i}
code="""// The key says what the line was last priced for, written the same way by *Order Lines: price from the pricelist*. With another
// product, quantity or unit in the line that workflow is at work on it, and tells the discount typed in the same save by this note.
function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = parseFloat(text(v).replace(/[^0-9.eE\\-]/g, '')); return isNaN(n) ? 0 : n; }
var key = text(input.dname) + '|' + num(input.qty) + '|' + num(input.lf);
if (num(input.place) > 0) key += '|' + num(input.share);
var same = key === text(input.pkey);
var noted = text(input.last) !== '' && Math.abs(num(input.last) - num(input.disc)) < 0.005;
output = { note: same && !noted ? '1' : '0', discount: num(input.disc).toFixed(2) };
"""
T='6ab0c864e43d174ab37535fb'
nodes=[
 {"nodeAlias":"prod","nodeType":"get_single","name":"The product","config":{"worksheetId":PV,"ifEmpty":"continue","filter":{"logic":"and","items":[{"node":"prod","field":"rowid","type":2,"op":"eq","value":F('6ab0c864e43d174ab37535f8')}]}}},
 {"nodeAlias":"code","nodeType":"code","name":"Was only the discount changed?","config":{"language":"javascript","inputs":[
   {"name":"dname","value":F('6aa90cd04720c515252bf923','prod')},{"name":"qty","value":F(T)},{"name":"lf","value":F('6abd25325e337edf2bf15973')},
   {"name":"place","value":F('6b2b9efc4c38d63d3e818d47')},{"name":"share","value":F('6b2b9efc4c38d63d3e818d46')},{"name":"pkey","value":F('6abd2a8e5e337edf2bf159b2')},
   {"name":"disc","value":F('6ab0ca1be43d174ab3753658')},{"name":"last","value":F(SEEN)}],
   "code":code,"test_values":{"dname":"A","qty":"2","lf":"1","pkey":"A|2|1","disc":"15"}}},
 {"nodeAlias":"br","nodeType":"branch","name":"Note it?","config":{"mode":"exclusive","paths":[
   {"alias":"y","name":"Only the discount","condition":{"logic":"and","items":[{"node":"code","field":"note","op":"eq","value":"1","type":2}]},"nodes":[]},
   {"alias":"n","name":"Nothing to note","nodes":[]}]}}]
r=hap('workflow','node','batch-add',wid,'-a',OL,'--trigger-worksheet',OL,'--trigger-event','update','--trigger-fields','6ab0ca1be43d174ab3753658',
  '--trigger-filter',json.dumps({"logic":"and","items":[{"node":"trigger","field":"6abd2a8e5e337edf2bf159b2","op":"not_empty"}]}),'--nodes',json.dumps(nodes))
print(r.stdout[-900:],r.stderr[-900:])

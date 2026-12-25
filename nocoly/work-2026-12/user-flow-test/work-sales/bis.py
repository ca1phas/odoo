import sys
from fixlib import *
from fixlib import _fn,_wf
wid='6b2e1d7ee4b29d3f7ddf1839'; m='6b2e1dc3fde3866cd8ce98fb'
CH='98745661-cff4-409f-8842-fade78783c32'
def q():
    r=subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','get','6ab0c740e43d174ab37535b2',CH],capture_output=True,text=True).stdout
    return re.search(r'"product_uom_qty": "([^"]*)"',r).group(1)
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-G4','sales',set(),set(); f._read(); lock(wid,'SALES-G4','sales')
full=copy.deepcopy(f.d(m)['filters'])
def go(name,flt):
    f.set(m,lambda d:d.update(filters=flt)); r=_wf.publish(s,wid,True); assert r.get('isPublish')
    subprocess.run(['work-sales/tog.sh'],capture_output=True); a=q()
    say('RESULT',name,a)
    if a!='2.00': subprocess.run(['hap','--profile','nocoly','worksheet','record','update','6ab0c740e43d174ab37535b2',CH,'-f','6ab0c864e43d174ab37535fb=2','--ignore-rules','--no-workflow'],capture_output=True)
    return a
try:
    one=lambda *i:[{'spliceType':1,'conditions':[[copy.deepcopy(b[k]) for k in i]]}]
    for name,flt in {'full':full}.items():
        if go(name,flt) and len(sys.argv)<2: pass
finally:
    f.set(m,lambda d:d.update(filters=full)); _wf.publish(s,wid,True); unlock(wid)

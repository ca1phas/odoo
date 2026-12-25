# B9/B12: codes for posted bills and vendor credit notes. m2.py try | go
from fixlib import *
import subprocess
def sub1(c,a,b,n=1):
    assert c.count(a)==n,(c.count(a),a[:70]); return c.replace(a,b)
HEAD_A="//   undo: lines (the bill's matched lines). Out: go, text."
def docs(c):
    c=sub1(c,"var mode = str(input.mode);","var mode = str(input.mode);\nvar credit = str(list(input.type)[0]) === 'Vendor Credit Note', doc = credit ? 'This credit note' : 'This bill';   // type: the document's Type\nvar small = credit ? 'this credit note' : 'this bill';")
    c=sub1(c,"'This bill has no product line left to match.'","doc + ' has no product line left to match.'")
    c=sub1(c,"'This bill has ' + MOST + ' product lines","doc + ' has ' + MOST + ' product lines")
    c=sub1(c,"'This bill has ' + MOST + ' matched lines","doc + ' has ' + MOST + ' matched lines")
    return c
def take(c):
    c=docs(c)
    c=sub1(c,"free.sort(nearest(ordered));","free.sort(nearest(credit ? billed : ordered));")
    c=sub1(c,"var left = ordered - billed, mine = [];","var left = credit ? billed : ordered - billed, mine = [];      // a credit note takes back what was billed")
    c=sub1(c,"newbilled: round(mine.reduce(function (sum, l) { return sum + l.qty; }, billed))","newbilled: round(mine.reduce(function (sum, l) { return sum + (credit ? -l.qty : l.qty); }, billed))")
    return c
def after(c):
    c=docs(c)
    c=sub1(c,"or nothing left to bill, for ' + (few || 'this bill')","or nothing ' + (credit ? 'billed' : 'left to bill') + ', for ' + (few || small)")
    c=sub1(c,"Every product line of this bill is matched.'","Every product line of ' + small + ' is matched.'")
    c=sub1(c,"or nothing left to bill for: ' + few","or nothing ' + (credit ? 'billed' : 'left to bill') + ' for: ' + few")
    return c
def release(c):
    c=docs(c)
    return sub1(c,"output = { left: Math.max(0, round(num(input.billed) - num(input.qty) * factor(input.factor) / factor(input.unit))) };",
     "var back = num(input.qty) * factor(input.factor) / factor(input.unit);\n  output = { left: credit ? round(num(input.billed) + back) : Math.max(0, round(num(input.billed) - back)) };")
def mk(fn,val,plus=True):
    def ch(d):
        d['code']=fn(d['code'])
        if not any(x['name']=='type' for x in d['inputDatas']):
            d['inputDatas'].append({**d['inputDatas'][0],'name':'type','value':val})
    return ch
TB='6aa9f847e54d2a34fa4dfeee'; TL='6ab2cb9ae54d2a34faaa9b98'
JOB=[('6b2a0550ffa867db911caa42',[('Can they be matched?',docs,'$6b2a0550ffa867db911caa43-'+TB+'$'),('How did it go?',after,'$6b2a0550ffa867db911caa43-'+TB+'$')]),
 ('6b2a0566e4b29d3f7d258c64',[('Which of them does it take?',take,'$6b2a0568e4b29d3f7d258f3b-'+TL+'$')]),
 ('6b2a0552e4b29d3f7d2539aa',[('Can they be unmatched?',docs,'$6b2a0552e4b29d3f7d2539ab-'+TB+'$')]),
 ('6b2a0592fde3866cd8f5d415',[('Its Billed Qty without this line',release,'$6b2a0592fde3866cd8f5d417-'+TL+'$')])]
if __name__=='__main__':
    mode=sys.argv[1]
    for wid,steps in JOB:
        f=Flow(wid,'PURCHASE-B12','purchase')
        try:
            if mode=='try':
                print(json.dumps(f.d(steps[0][0])['inputDatas'][0]))
                for n,fn,v in steps:
                    open(f'purchase-work/c_{fn.__name__}.js','w').write('module.exports=function(input){var output;'+fn(f.code(n))+'\nreturn output;}')
                unlock(wid); continue
            for n,fn,v in steps: f.set(n,mk(fn,v))
            f.diff(); f.publish([n for n,_,_ in steps],'Purchase Matching and Unmatch also work for vendor credit notes: they lower Billed Qty')
        except Exception as e:
            print('ERR',e); f.drop(); raise

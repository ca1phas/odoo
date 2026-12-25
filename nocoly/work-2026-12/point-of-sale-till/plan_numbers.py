import math
def R(x): return math.floor(abs(x)*100+0.5+1e-7)/100*(1 if x>=0 else -1)
def line(price,qty=1,disc=0,rate=0):
    g=price*qty*(1-disc/100); sub=R(g); tax=R(sub*rate/100); return sub,tax
S=[]
def order(name,lines,pays,refund=False,given=None):
    sub=R(sum(l[0] for l in lines)); tax=R(sum(l[1] for l in lines)); tot=R(sub+tax)
    S.append((name,sub,tax,tot,pays,lines,refund)); return tot
def L(price,qty,rate,key,disc=0): s,t=line(price,qty,disc,rate); return (s,t,key)
T='10% G';SV='8% S';Z='0% NA';N='none';EX='EX'
order('A1 2 Tea+Mug cash',[L(4.20,2,10,T),L(25,1,10,T)],{'cash':36.75})
order('A2 Mug card',[L(25,1,10,T)],{'card':27.50})
order('A3 2 Mug split',[L(25,2,10,T)],{'card':20,'cash':35})
order('A4 Tea cash',[L(4.20,1,10,T)],{'cash':4.60})
order('A5 Radio+Mug card',[L(150,1,10,T),L(25,1,10,T)],{'card':192.5})
order('A6 2 Honey+Shirt L cash',[L(18,2,0,Z),L(50,1,10,T)],{'cash':91})
order('A7 Wrapping cash',[L(8,1,8,SV)],{'cash':8.65})
order('A8 Postcard cash',[L(2,1,0,Z)],{'cash':2})
order('A9 discounts cash',[L(25,1,10,T,10),L(4.00,1,10,T),(-2.65,-0.27,T)],{'cash':26.25})
order('A10 eat in+tip card',[L(6,2,10,T),L(1.20,1,10,T),L(3,1,0,N)],{'card':17.52})
order('A11 member card',[L(20,1,10,T)],{'card':22})
order('A12 tourist cash',[L(25,1,0,EX)],{'cash':25})
order('A13 2 sets card',[L(34.25,2,10,T),L(5.75,2,10,T)],{'card':88})
order('A14 set Glass cash',[L(39.25,1,10,T),L(5.75,1,10,T),L(4.20,1,10,T),L(8,1,8,SV)],{'cash':62.75})
order('A15 Coffee cash',[L(6,1,10,T)],{'cash':6.60})
order('A16 parked: Shirt S+Tea card',[L(40,1,10,T),L(4.20,1,10,T)],{'card':48.62})
order('A17 Shirt M+Mug on account',[L(40,1,10,T),L(25,1,10,T)],{'acc':71.5})
order('A18 Mug cash+account',[L(25,1,10,T)],{'cash':7.5,'acc':20})
order('A19 Mug card->cash',[L(25,1,10,T)],{'cash':27.5})
order('R1 1 Mug of A3 cash',[(-25,-2.5,T)],{'cash':-27.5},True)
order('R2 1 Mug of A3 card',[(-25,-2.5,T)],{'card':-27.5},True)
order('R3 all of A9 cash',[(-22.5,-2.25,T),(-4.0,-0.40,T),(2.65,0.27,T)],{'cash':-26.25},True)
order('R4 Radio of A5 card',[(-150,-15,T)],{'card':-165},True)
order('R5 one set of A13 card',[(-34.25,-3.43,T),(-5.75,-0.58,T)],{'card':-44.01},True)
tot={'cash':0,'card':0,'acc':0}
for kind in (False,True):
    base={};tx={};rd=0;st=0;p={'cash':0,'card':0,'acc':0}
    for n,sub,tax,t,pays,ls,ref in S:
        if ref!=kind: continue
        paid=R(sum(pays.values())); r=R(paid-t); rd=R(rd+r); st=R(st+t)
        print(f'{n:32s} {sub:8.2f} {tax:7.2f} {t:8.2f} paid {paid:8.2f} round {r:5.2f}')
        for s,x,k in ls: base[k]=R(base.get(k,0)+s); tx[k]=R(tx.get(k,0)+x)
        for k,v in pays.items(): p[k]=R(p[k]+v); tot[k]=R(tot[k]+v)
    print('  ->','refunds' if kind else 'sales','total',st,'rounding',rd,'base',base,'tax',tx,'taxsum of base', {k:R(v*({'10% G':10,'8% S':8}.get(k,0))/100) for k,v in base.items()},'pays',p)
print('day',R(sum(x[3] for x in S)),tot)
print('drawer', R(200+tot['cash']+20-50))
cost={'Tea':1.5,'Mug':10,'Radio':90,'Honey':9,'Shirt':15,'Postcard':.5,'Coffee':2,'Glass':12}

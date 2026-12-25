from fixlib import *
R=['Credit notes, live (Service)','Refunds, live (Service)']; Z=['Revenue for projects (Service)','Costs for projects (Service)']
def w(): return Sheet('Analytic Accounts','PRJ-B13','service')
W=w(); keep={n:W.c(n)['advancedSetting']['filters'] for n in R}; src={n:W.c(n)['dataSource'] for n in Z}
def st(v): 
    def f(c): c['advancedSetting']={**c['advancedSetting'],'filters':v}
    return f
W.change({n:st('') for n in R},'filter off for a moment, so that old accounts are added up')
w().change({n:st(keep[n]) for n in R},'filter on again'); time.sleep(15)
w().change({n:{'dataSource':src[n]+'+0'} for n in Z},'computed for old accounts')
time.sleep(5); w().change({n:{'dataSource':src[n]} for n in Z},'computed for old accounts, expression as designed')

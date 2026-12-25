import json,sys
p='verdicts/service.json'; d=json.load(open(p))
def flow(i,v,w,r):
    d['flows']=[f for f in d['flows'] if f['id']!=i]+[{"id":i,"verdict":v,"why":w,"records":r}]
def finding(x):
    d['findings']=[f for f in d['findings'] if f['id']!=x['id']]+[x]
def save(): json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)

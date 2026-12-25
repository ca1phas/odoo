import sys; sys.argv=['x','a','b']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.py').read().split("if __name__")[0])
import os
K=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.json')); LOT=os.environ.get('LOT','925e7002-0c46-4a74-b777-8182c90c9b55'); LOC=[c for c in L.controls if c['type']==29 and c.get('dataSource')=='6ac322810e590eb436fe2d65']; print([(c['controlName'],c['controlId']) for c in LOC])
fr=[c for c in LOC if c['controlName'] in('From','Source','From Location','Source Location')]; to=[c for c in LOC if c['controlName'] in('To','Destination','To Location','Destination Location')]
if not to: raise SystemExit('which one is the destination?')
TO=to[0]['controlId']; FR=fr[0]['controlId'] if fr else None; a=K['lines'][0]
def upd(i,f): hap('worksheet','record','update',SML,i,'-a',APP,'--fields-json',json.dumps(f),'--ignore-rules')
upd(a,[{'id':LC['Lot/Serial Number'],'value':[LOT]},{'id':TO,'value':[SH[0]]},{'id':LC['Quantity'],'value':6}])
f=[{'id':LC['Transfer'],'value':[K['t']]},{'id':LC['Stock Move'],'value':[K['m']]},{'id':LC['Product'],'value':[PV]},{'id':LC['Unit'],'value':[UN]},{'id':LC['Lot/Serial Number'],'value':[LOT]},{'id':TO,'value':[SH[1]]},{'id':LC['Quantity'],'value':4}]
if FR: f.append({'id':FR,'value':[VEN]})
b=cli(SML,f); time.sleep(9); K['lines']=[a,b]; json.dump(K,open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.json','w'))
for i in (a,b): x=row(SML,i); print(i[:8],'qty',x.get(LC['Quantity']),'dest balance',sid(x.get(LC['Destination Stock Balance']))[:8],'lot',sid(x.get(LC['Lot/Serial Number']))[:8],'to',sid(x.get(TO))[:8])

"""what the deck should count: orders by the customers that a word finds, all of them (only reads)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from posx_words5 import *
O=Sheet('Orders','E2E-POS-B9','posx'); W=O.id; c=O.c('Customer')['controlId']; st=O.c('Status'); keys={o['value']:o['key'] for o in st['options']}; say(list(keys)[:8])
flt=lambda ids,names:rel(c,ids)+[{**rel(st['controlId'],[keys[n] for n in names if n in keys])[0],'dataType':st['type'],'filterType':2}]
for q in ('TEST','Sdn'):
    ids=every(ws_id('Contacts'),q); say(q,len(ids),'customers | quotations:',ask(W,'',flt(ids,['Quotation','Quotation Sent','Cancelled']),size=1)['count'],ask(W,'',flt(ids,['Quotation','Quotation Sent']),size=1)['count'],'| orders:',ask(W,'',flt(ids,['Sales Order']),size=1)['count'],'| all:',ask(W,'',rel(c,ids),size=1)['count'])

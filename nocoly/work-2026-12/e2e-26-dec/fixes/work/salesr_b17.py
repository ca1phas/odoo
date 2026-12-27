"""E2E-NEW-B17: what a customer owes is worked out again when he has paid.   trigger | lists"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from fixlib import *
T='6b2ad3e9fde3866cd880e457'; PS='6ab357f3bd43f55762240c93'
if 'trigger' in sys.argv:
    f=Flow(T,'E2E-NEW-B17','salesr'); st='6b2ad3e9fde3866cd880e458'; a=f.d(st)['assignFieldIds']; print('was',a)
    f.set(st,lambda d:d.update(assignFieldIds=[*a,PS] if PS not in a else a)); f.publish([f.nodes[st]['name']],'What a customer owes is worked out again also when the Payment Status of his document changes')
if 'lists' in sys.argv:
    import projectr_lib as P
    for w in ('6b1613c4406cffbe8ad9d1f5','6b16255b9f49f7a967bc502a'): P.may_start(w,[T],'E2E-NEW-B17','A payment and a match with a payment may start: Invoicing - What the customer of an invoice owes',lane='salesr')

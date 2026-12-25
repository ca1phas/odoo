p='build_flows.py'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:90]); s=s.replace(a,b)
sub("'The extra is offered but not counted in the total until the customer takes it (Odoo keeps it at quantity 0)',N)","'The extra is offered but not counted until the customer takes it (Odoo keeps it at quantity 0): the Total stays 832.20',N)")
sub("('Quote 10 chairs and 3 site visits to TEST UAT SALES Buyer and look at the chair line','Sales > Orders > New Quotation',","('Quote 10 chairs and 3 site visits to TEST UAT SALES Buyer, with Journal TEST UAT SALES Invoices, and look at the chair line','Sales > Orders > New Quotation (Other Info > Journal)',")
sub("'A draft of 6 x 120.00 + 1 x 150.00: 870.00 + 84.00 = 954.00. The order reads Nothing to Invoice again, because the rest is not delivered',N)","'A draft of 6 x 120.00 + 1 x 150.00: 870.00 + 84.00 = 954.00, in the Journal of the order. The order reads Nothing to Invoice again, because the rest is not delivered',N)")
sub("('Confirm both in our journal. Pay 500.00 on the first one, then the rest'","('Confirm both invoices. Pay 500.00 on the first one, then the rest'")
sub("['6 chairs in stock (SALES-01); the chair and the site visit are invoiced on delivered quantities'],","['6 chairs in stock (SALES-01); the chair and the site visit are invoiced on delivered quantities','From here on every order gets Journal TEST UAT SALES Invoices, so that no invoice of ours lands in the company\\'s own journal'],")
open(p,'w').write(s); print('patched')

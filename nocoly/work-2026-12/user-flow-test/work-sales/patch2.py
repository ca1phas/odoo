p='build_flows.py'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:90]); s=s.replace(a,b)
sub("addons/sale/wizard/sale_order_discount.py:32 (limit), :118 (every line, earlier discounts too), :100 (one line per tax)","addons/sale/wizard/sale_order_discount.py:33 (limit), :101 (every line, earlier discounts too), :56 (one line per tax)")
sub("addons/sale/models/sale_order.py:1696 (negative total becomes a credit note)","addons/sale/models/sale_order.py:1701 (negative total becomes a credit note)")
sub("addons/sale_stock/models/sale_order_line.py:80 (stock on a quotation)","addons/sale_stock/models/sale_order_line.py:78 (stock on a quotation)")
sub("addons/sale/wizard/sale_make_invoice_advance.py (percentage or fixed amount, one line per tax, deposit account)","addons/sale/wizard/sale_make_invoice_advance.py:112 (more than 0), :138 (percentage or fixed amount, one line per tax), :221 (wording and deposit account)")
sub("'addons/stock_dropshipping; addons/sale_stock","'addons/stock_dropshipping/models/sale.py:42; addons/sale_stock")
sub("sale_stock/models/sale_order.py:93; tests/test_sale_stock.py:246 test_03_sale_stock_delivery_partial')","sale_stock/models/sale_order.py:93, :136 (shipping policy); sale_stock/models/stock.py:283 (a delivery closed short is reported on the order); tests/test_sale_stock.py:246 test_03_sale_stock_delivery_partial')")
sub("('Compare Overdue invoices, Amount overdue and Received this month with the invoices. An invoice dated 2026-11-20 that is credited in full must not count as overdue','Sales Performance Dashboard; Invoices','They equal the posted customer invoices past their due date that still have something to pay, and what customers paid this month, our payments included',X)",
    "('Compare Overdue invoices, Amount overdue and Received this month with the invoices. Then make an invoice for the Buyer dated 2026-11-20 (due 2026-12-20) in our journal, confirm it, read the page, credit it in full and read the page again','Sales Performance Dashboard; Invoices','The figures equal the posted customer invoices past their due date that still have something to pay, and what customers paid this month, our payments included. Our late invoice adds 1 and its total; credited in full it no longer counts as overdue',X)")
open(p,'w').write(s); print('patched')

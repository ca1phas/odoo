import sys; sys.path.insert(0,'.')
from fixlib import *
log_fix('pos','POS-B13','done','The payment of a paid order can no longer be deleted, neither from the payment list, nor from the order. A payment of an order that is still unpaid can be deleted in the new view Unpaid Orders of POS Payments.',
'已付款订单的付款记录不能再删除，在付款列表和订单页面里都没有「删除」。未付清订单的付款，可以在 POS Payments 的新视图 Unpaid Orders 里删除。',
objects=['POS Payments: new view Unpaid Orders 6b2de56f60452c88e55a1c74','POS Payments: switches Delete (39) and batch delete (28) only in that view','POS Orders > POS Payments and Sessions > POS Payments: records open under the view All'],
undo='Put the switches 28 and 39 of POS Payments back to all views (backup in fixes/backup), empty viewId of the two relation fields; the view can stay.',
test='Sold a Mug for cash on TEST UAT POS Till, looked for Delete in the list, the payment page, the row menu of the order and the payment opened from the order. Then an unpaid order with 2.00 by card: deleted its payment in Unpaid Orders and cancelled the order.',
seen='No Delete in the four places for the paid order. For the unpaid order Delete worked, the card count went from 2.00 to 0.00 and Cancel Order went through.',
left='The administrators-only list Data Management still offers Delete, as everywhere in the app. The payment opened from the session page was not looked at.',
records=['POS Orders: POS/2026/12/00424','POS Orders: POS/2026/12/00425 (cancelled)','Sessions: POS/2026/00098'])

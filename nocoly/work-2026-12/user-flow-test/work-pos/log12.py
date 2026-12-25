import sys; sys.path.insert(0,'.')
from fixlib import *
log_fix('pos','POS-B12','done','When a card payment is corrected to cash (or to a customer account), the card amount expected in Counted by Method goes down within seconds.',
'把刷卡付款改成现金（或挂账）后，Counted by Method 里刷卡的应收金额几秒内就会减少。',
objects=['workflow POS - A payment moves the count of its bank method 6b18f2f67550ca82e6c9f859 (two steps added on the path No)'],
undo="undo('6b18f2f67550ca82e6c9f859','6b19f3af37de72479d9d7cd2')",
test='Sold a Mug by card on TEST UAT POS Till, then changed the payment from TEST UAT POS Card to TEST UAT POS Cash.',
seen='Expected of the card: 27.50 after the sale, 0.00 three seconds after the correction. All runs done, none failed.',
left='The count is now also refreshed after an ordinary cash sale, so each cash sale starts a few more short runs.',
records=['POS Orders: POS/2026/12/00426','POS Payments: PAY/2026/00468','Sessions: POS/2026/00098'])

import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
log_fix('sales','SALES-B2','done','A discount typed on a new order line now stays, also when the order gets its price list a few seconds after it was saved. The price list fills the discount again when the product, unit or quantity changes.','在新订单行上输入的折扣现在会保留，订单保存几秒后才带出价目表时也一样。之后更改产品、单位或数量时，折扣会按价目表重新计算。',
 objects=['workflow Order Lines: price from the pricelist 6abd2862acc2cad9b0e71c1e, step Work out the price'], undo="undo('6abd2862acc2cad9b0e71c1e','6b2db132e4b29d3f7d933040')",
 test='New quotation Buyer (list given after the save): desk 15 % and a chair; quantity 2 to 4; Dealer with rules, one line with 7 % typed; combo with 10 % typed and its choices; section line; another price list on a saved order; run history',
 seen='S00856: 15 % stays, 850.00; after quantity 4 it is 0 (no rule). S00854: 7 % stays, the other lines get the rule. S00860: combo keeps 10 % and its products get it. Dealer list on S00856 gives 450.00 and 5 %. No failed run.',
 left='A discount typed on a line that no price rule fitted also outlives the first change to another price list; after that the list decides. The same loss can still happen on a quotation in a currency that was waiting for its first exchange rate. Between 11:47 and 11:56 a version of this repair stopped a combo from getting its products; only the test order S00858 was hit, and it is right again.',
 records=['S00853 94401038','S00854 891e642e','S00856 98e1a658','S00858 31a5af94','S00860 1b514bc8'])

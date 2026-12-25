import sys; sys.path.insert(0,'.')
from fixlib import *
C='6b2ba3e1ffa867db912a63af'
log_fix('sales','SALES-B6','done','A new combo line no longer brings the message that its products were not added while they are added. The workflow waits for the price and then adds the products itself, or names the choice that is missing.','新增套餐行时，不会再出现「产品没有加上」的错误提示。流程会等价格算好，再自己把产品加上；如果有选项没选，会清楚说明缺哪一个。',
 objects=['workflow Sales - A combo brings its products '+C+': new steps Must it wait for its price?, Let the price be worked out (15 s), The line, as it stands now, Is it priced now?; the path Yes accepts the first or the second look'],
 undo="undo('"+C+"','6b2dfa77fde3866cd8b40ad5')",
 test='New quotations: 2 with the brass lamp, 2 without the choice, 1 of them with the dealer price list and an ordinary line; a changed quantity on a saved combo; the workflow runs read step by step',
 seen='S00881 and S00886: desk 486.96 and lamp 78.04, no message. S00885 and S00887: only the message that names the missing choice. No failed run',
 left='When the price is still not ready after 21 seconds the old message comes, and then it is true. A second change of a combo saved while its workflow is still running starts no run of its own (it was so before). A first version of this repair was live from 13:05:51 to 13:09:11 and did not add products; only two TEST orders ran in it (S00877, S00878)',
 records=['Order S00876 to S00888 (TEST UAT SALES Buyer / Dealer)'])
log_fix('sales','SALES-B7','done','Changing the choice in a combo leaves no failed runs any more: the price and the stock workflows end quietly when the line is already gone.','更改套餐的选项后，不会再留下失败的流程记录：如果该行已被删除，价格和库存流程会安静结束。',
 objects=['workflow Order Lines: price from the pricelist 6abd2862acc2cad9b0e71c1e: Write the taxes, Write the price and discount','workflow Stock availability: one line 6afabc62714186313dc4ab73: Write the figures, Clear the figures (each now finds the line and writes in one step)'],
 undo="undo('6abd2862acc2cad9b0e71c1e','6b2de954ffa867db9142a05e'); undo('6afabc62714186313dc4ab73','6b2c9325becccd95cf24bd9e')",
 test='Before: chair and lamp swapped three times on S00886, 6 failed runs. After: the same swap; then an ordinary quotation with the dealer price list, a changed quantity and a section line; run history',
 seen='After: no failed run, both runs on the deleted chair line went through to the write step; lines and total right (565.00). S00890: desk 450.00, chair 120.00 less 5 %, 100.00 from 12 pieces, taxes and In Stock written, no stray lines',
 left='Other workflows that write to a line deleted at the same moment were not changed', records=['Order S00886 88fa4232','Order S00890 f3035681'])

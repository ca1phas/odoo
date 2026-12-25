import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
log_fix('sales','MASTER-B8','done','A copied product gets its variant a few seconds after it is given a name, so it can be sold, bought and stocked like any other.','复制的产品在填写名称后几秒内就会自动生成规格，可以像其他产品一样销售、采购和入库。',
 objects=["workflow Product Variants: create a new product's variant 6aa9117ce589b8933dd933da, its start: created, or Name changed"], undo="undo('6aa9117ce589b8933dd933da','6b2be8dfe4b29d3f7dbdb154')",
 test='Row menu > Copy of TEST UAT SALES Chair, name the copy, sell it on an order; new product as usual, then rename it; run history',
 seen='Copy without a name: no variant; named: 1 variant after some seconds, S00864 sells it at 120.00. New product: 1 variant, still 1 after the new name. All runs done.',
 left='HAP still leaves the name of a copy empty, because names must be unique. Copies named before this repair get a variant when their name is changed once.',
 records=['Product fd7ba543 TEST UAT SALES Chair low','Product 55570bdb TEST UAT SALES B8 renamed','S00864 d4661200'])

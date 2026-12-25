import sys; sys.path.insert(0,'.')
from fixlib import *
O=['POS System > view Point of Sale 6aebdcdffe0c0b51fb913b7f, plug-in Point of Sale 6aebdcdfec7a57863c7f6d32, version 1.0.1']
T='Opened the plug-in page (Nocoly > Plugin > View > Point of Sale) and read the running code; not repeated in the browser today after the second check.'
S='The page only shows and releases submitted versions. The last submission is of 5 November 2026, so the fault is still in the running code.'
WHY=' New code only gets in with the plug-in developer tool from the source project. Neither is here, only the packed code, and a new version is released to the whole Nocoly organisation. Travis has to do it from his source project.'
ZH='新代码只能用插件开发工具从源代码项目提交。这里两样都没有，只有打包后的代码，而且新版本会发布给整个 Nocoly 组织。需要 Travis 从他的源代码项目修改。'
log_fix('pos','POS-B20','not_possible','Not repaired: the fault is in the code of the Point of Sale plug-in, which cannot be changed from here.'+WHY,'未修复：问题在 Point of Sale 插件的代码里，这里改不了。'+ZH,objects=O,undo='nothing was changed',test=T,seen=S,
 left='Change needed: the Park button empties cart, preset and note but not the customer; it must also set the customer to empty, as Clear should be checked for too. Until then use the Register tab for selling.')
log_fix('pos','POS-B18','not_possible','Not repaired: the fault is in the code of the Point of Sale plug-in, which cannot be changed from here.'+WHY,'未修复：问题在 Point of Sale 插件的代码里，这里改不了。'+ZH,objects=O,undo='nothing was changed',test=T,seen=S,
 left='Change needed: load only products with Available in POS, add the extra price of the variant, use the POS categories and the sets, or take the Register page out of the plug-in. Register was not made the first tab: that would open a till for everybody who opens POS System. Until then sell on the Register tab.')
log_fix('pos','POS-B19','not_possible','Not repaired: the fault is in the code of the Point of Sale plug-in, which cannot be changed from here.'+WHY,'未修复：问题在 Point of Sale 插件的代码里，这里改不了。'+ZH,objects=O,undo='nothing was changed',test=T,seen=S,
 left='Change needed: round the amount asked and paid out in cash with the rounding method of the shop and write Rounding on the order, as the script of the Register tab does. Until then sell on the Register tab.')

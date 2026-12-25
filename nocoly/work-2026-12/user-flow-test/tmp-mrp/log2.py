import sys; sys.path.insert(0,'.')
from fixlib import *
import re
js=open('tmp-mrp/b14.py').read().split("JS='''")[1].split("'''")[0].replace('\\\\-','\\-')
open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/set.js','w').write("function run(input){var output;"+js+"return output}\nconsole.log(JSON.stringify([run({bill:'B',line:'L2',chain:'L1/L2/',qty:'1',factor:'1'}),run({bill:'B',line:'L3',chain:'L1/L2/',qty:'2',factor:'0.5',size:'12',billSize:'1',billQty:'6'}),run({bill:'',line:'L',chain:'',qty:'3',factor:'1'})]))")
print(subprocess.run(['node','tmp-mrp/set.js'],capture_output=True,text=True))
log_fix('mrp','MRP-B14','done','A set inside a recipe is taken apart: a manufacturing order asks for the parts of the set, times its quantity, instead of the set. This also works for a set inside a set, and when the product is taken apart by its bill.','配方里含有套装时，生产单会直接列出套装里的零件和相应数量，不再要求套装本身；套装里再有套装也一样。按清单拆解产品时，退回的也是零件。',
 objects=['workflow Manufacturing Sub - A component for a line of the bill 6b2b292cffa867db91e36ac3','workflow Unbuild Orders Sub - A component of the bill comes back 6b2a0246becccd95cf16accf'],
 undo="undo('6b2b292cffa867db91e36ac3','6b2b2d54fde3866cd8cc3d96'); undo('6b2a0246becccd95cf16accf','6b2a14f5f628c04aa3536c22')",
 test='Browser: order of 2 Camping Crate, changed to 1 while a draft, Confirm, Produce All, then unbuild of 1 by its bill; stock and runs read. Guard against a set inside itself and units: the code run outside the app.',
 seen='WH/MO/00255: 2 Folding Table, 8 Folding Stool, 2 Crate; after the change 1, 4, 1 on the same lines; Ready, Done, crate made. UB/00042 Done: table, 4 stools and crate back in stock, no set. No failed runs.',
 left='Operations on the bill of the set itself do not become work orders. The lot check before an unbuild without an order looks at the bill\'s own lines, not at lots inside a set. Draft orders from before keep the set until their quantity or bill is changed; confirmed ones (WH/MO/00168, 00198) stay as they are. A set inside a set was not tried in the browser.', records=['WH/MO/00255','UB/00042'])

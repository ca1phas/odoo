import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from projectr_rep_3 import *
from fixlib import change_log
add('E2E-WMS-B10',' · the Operation Deck shows the planned activities of a manufacturing order too (`rows.js`, `tools/resolve.mjs`; plug-in version `6b309b14d6740cf1110e0b3f` → `6b30b031d6740cf1110e0b40` on all 16 pages; back: `python3 nocoly/deck/tools/show.py 6b309b14d6740cf1110e0b3f`) · tried: an activity typed for WH/MO/00396: the form asks for the manufacturing order only, *Document* names it, it stands on the order and on the deck')
change_log(kind='plug-in',id='6b2dfcac234ba14d93baa0b3',name='Operation Deck',finding='E2E-WMS-B10',lane='projectr',what='planned activities of a manufacturing order',before='6b309b14d6740cf1110e0b3f',after='6b30b031d6740cf1110e0b40')

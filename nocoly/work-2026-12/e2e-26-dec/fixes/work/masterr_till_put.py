"""the till's own screen: payment methods, price lists and quick notes with the same Sequence stand oldest first (as gift sets, sizes and presets since version 50).  stops when the live code is not the source this was made from"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
S = '/home/user/odoo/nocoly/screens/pos-terminals.terminal-cashier-screen.jsx'; old, new = [open(p, encoding='utf-8', newline='').read() for p in (S, 'fixes/work/masterr_till_new.jsx')]
w = Sheet('POS Terminals', 'E2E-POS-B4', 'masterr'); live = lambda: (w.c('Terminal Cashier Screen').get('advancedSetting') or {}).get('custom_js') or ''
if live() == new: sys.exit('live already')
if live() != old: sys.exit('STOPPED: the live code is not the source this change was made from')
if '--go' not in sys.argv: sys.exit('live = source, ready')
w.change({'Terminal Cashier Screen': {'advancedSetting': {'custom_js': new}}}, 'Payment methods, price lists and quick notes with the same Sequence: the one made first stands first'); w.load()
print('live is the new code:', live() == new, '| version', w.version); 
if live() == new: open(S, 'w', encoding='utf-8', newline='').write(new); print('source in the repository brought up to date (no git)')

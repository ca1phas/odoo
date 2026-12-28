"""puts a file live as the code of the till.  posx_put.py <the code it was made from> <new code> '<what>'   stops when the live code is no longer the first one"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
old,new=[open(p,encoding='utf-8',newline='').read() for p in sys.argv[1:3]]; w=Sheet('POS Terminals',sys.argv[4] if len(sys.argv)>4 else 'E2E-POS-B1','posx'); live=lambda: (w.c('Terminal Cashier Screen').get('advancedSetting') or {}).get('custom_js')
if live()!=old: sys.exit('STOPPED: the live code is not the one this change was made from')
if not new.startswith('function POSTerminal('): sys.exit('STOPPED: the component must stand first')
w.change({'Terminal Cashier Screen':{'advancedSetting':{'custom_js':new}}},sys.argv[3]); w.load()
say('live now is the new code:',live()==new,'| version',w.version,'|',len(new),'characters')

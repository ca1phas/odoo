"""python3 helper_store.py 10|00    Lot On Hand (Service) on the lines: 10 = only shown, 00 = stored"""
import sys,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
v=sys.argv[1]
for k in range(5):
    try:
        L=Sheet('Stock Move Lines','WMSD-B5','wms')
        if L.c('6b2deeaa60452c88e55a237a')['strDefault']==v: print('is',v); break
        L.change({'6b2deeaa60452c88e55a237a':{'strDefault':v}},'trial: only shown' if v=='10' else 'stored again'); break
    except Stop as e: print(str(e)[:160]); time.sleep(3)

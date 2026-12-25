import sys; sys.path.insert(0,'tmp-mrp'); from rl import *
for n in ['Manufacturing Orders','MO Components','Manufacturing Order Components']:
  try: print('=====',n); show_cols(n)
  except Exception as e: print('no',n,str(e)[:80])
print([ (k,v['id']) for k,v in __import__('fixlib')._menu.items() if any(x in k for x in ('Compon','Work','Bill','BoM','Manuf','Stock Moves','Operat'))])

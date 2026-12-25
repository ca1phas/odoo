import sys,time
from lib import *
rid,ago=sys.argv[1],int(sys.argv[2])
x=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',TR,rid,'-a',APP,'-f',f'{NOW_}=a run that was broken off','-f',f'{SINCE}={int(time.time())-ago}','--ignore-rules','--no-defaults'],capture_output=True,text=True); print(x.returncode,x.stderr[-200:])

from fixlib import *
i='6b152b6c406cffbe8acf6637'
print({k:wf_info(i)[k] for k in ('last','by','version')})
f=None
t=subprocess.run(['./wf.py',i,'--detail'],capture_output=True,text=True).stdout
open('tmp_book.txt','w').write(t)

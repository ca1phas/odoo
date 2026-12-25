from fixlib import *
for i in ['6b292f8bf628c04aa3162fb0','6b292f35e4b29d3f7dd7308a']:
    print(i, json.dumps(wf_info(i),ensure_ascii=False,default=str)[:700])

from fixlib import *
f=Flow('6ac5aa4facc2cad9b0341471','WMS-B8','wms'); f.show()
for n in f.det:
    d=f.det[n]
    c=json.dumps(d)
    t=''
    try: t=f.code(n)
    except Exception: pass
    if t and re.search(r'requires a lot|use_existing|create_lots',t,re.I): print('=====',d.get('name'),n); print(t); 
    if '6ac326446f62fbbb4fe6e70' in c: print('OPTION in',d.get('name'),n)

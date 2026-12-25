from fixlib import *
f=Flow('6b2b76dff628c04aa3466c6a','MRP-B2','mrp2')
try:
    for r in f.rows:
        if r['type']==CODE:
            c=f.code(r['name'])
            if 'B' in c and 'V' in c: print('#####',r['name']); print(c[:2600])
finally: f.drop()

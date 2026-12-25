p='build_flows.py'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:90]); s=s.replace(a,b)
sub("'All three are To Invoice: 550.00, 172.80, 550.00',N)","'All three are To Invoice: 550.00, 172.80, 550.00. C keeps the delivery address chosen by hand on the new form',N)")
open(p,'w').write(s); print('patched')

import sys,json
from hap_cli.core.session import Session
from hap_cli.core import worksheet as w
s=Session.load('nocoly')
fn=[n for n in dir(w) if 'rule' in n.lower()]
print(fn)

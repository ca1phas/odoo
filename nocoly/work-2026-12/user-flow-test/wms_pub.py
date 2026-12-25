import sys,pickle
from fixlib import *
# wms_pub.py <pkl> <what> <step names...>
st=pickle.load(open(sys.argv[1],'rb')); wid=sys.argv[2]; 
f=Flow.__new__(Flow); f.wid=wid; f.finding=sys.argv[3]; f.lane='wms'; f.info=st['info']; f.before=st['before']; f.backup=st['backup']; f.added=st['added']; f.replaced=set(); f._read()
f.publish(sys.argv[5:], sys.argv[4])

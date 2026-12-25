# continue a draft of my own lane: R('<wid>',finding)
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import fixlib, copy, json, glob
def R(wid,finding,bak):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,finding,'finance',set(),set()
    lock(wid,finding,'finance'); f.info=wf_info(wid); f.backup=bak; b=json.load(open(bak)); f.info=b['info']; f.before=b['details']; f._read(); f.order=list(b['details']); return f

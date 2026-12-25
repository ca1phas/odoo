"""the lot's total once more, now that the helper is filled on every line (a changed definition makes HAP work it out for all lots)"""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/dates')
src=open('/tmp/claude-0/s/904649822862/scratchpad/dates/lotfix4.py').read().split('again(one)')[0]; exec(src)
def off(): T=Sheet('Lots & Serial Numbers','WMSD-B5','wms'); T.change({OH:lambda c:c['advancedSetting'].update(filters='')},'worked out again for all lots (1 of 2)')
again(off); time.sleep(6); again(two)

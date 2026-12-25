from fixlib import *
f=Flow('6b291f69e4b29d3f7dd68b97','SVC-B3','service')
try:
    # shown for a moment on test requests only: the number the step gives
    def ch(d): d['code']=d['code']+"\nif(/ZZ/.test(s(input.name))) throw new Error('left='+s(input.left)+' until='+until+' go='+output.go);"; d['inputDatas']=d['inputDatas']+[{'name':'name','value':'$6b291f69e4b29d3f7dd68b91-6b201b64a62994a5e39a450d$','type':None,'nodeId':''}]
    f.set('Within the End Date?',ch); f.publish(['Within the End Date?'],'for a moment: a test request with ZZ in its name shows the number')
except BaseException as e: print('ERR',repr(e)[:600]); f.drop()

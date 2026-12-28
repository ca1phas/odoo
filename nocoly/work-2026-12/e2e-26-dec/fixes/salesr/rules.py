import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
ORD='Orders'; ST='6ab0a847e54d2a34fa4e7b96'; NO='6ab0a141805aef703286cf7f'; EXP='6ab0a141805aef703286cf82'; INV='6ab0c5eae54d2a34fa4e8131'; SIG='6ab10089e54d2a34fa4e88c5'; BY='6ab10089e54d2a34fa4e88c6'; ON='6ab10089e54d2a34fa4e88c7'
SO,CAN,QU,QS='df9b6145-8288-489c-b823-e572fd22a5cb','a3d06913-ae24-4a9e-8082-6994f2e18025','e43e8565-506a-47c9-9883-29aabeded2c0','9dee5df2-d1d3-4382-aa22-37fedeabcba0'
def f(cid,typ,op,values=(),splice=1,**k): return {"controlId":cid,"dataType":typ,"spliceType":splice,"filterType":op,"dateRange":0,"dateRangeType":0,"value":"","values":list(values),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0,**k}
def g(items,splice=1): return {**f("",1,0,splice=splice),"isGroup":True,"groupFilters":items}
def item(t,ids=(),msg=''): return {"type":t,"isAll":False,"controls":[{"isCustom":False,"controlId":i,"childControlIds":[],"permission":[],"type":"","value":""} for i in ids],"message":msg}
def put(name,filters,items,what,rtype=0,check=0,hint=0,rid='',finding='E2E-NEW-B1',ws=ORD,disabled=False):
    w=Sheet(ws,finding,'salesr'); return w.save_rule({"ruleId":rid,"name":name,"type":rtype,"checkType":check,"hintType":hint,"filters":filters,"ruleItems":items,"disabled":disabled},what)

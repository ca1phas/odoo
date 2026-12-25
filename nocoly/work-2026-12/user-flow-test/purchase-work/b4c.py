import sys
from fixlib import *
L=Sheet('Purchase Order Lines','PURCHASE-B4','purchase'); o=L.c('Order Reference')['controlId']
def ch(c):
    a=c['advancedSetting']; f=json.loads(a['resultfilters'])
    for x in f:
        if x['controlId'] in('rowid',o):
            x.update(controlId=o,dataType=29,filterType=25,emptyRule=int(sys.argv[1])); x['dynamicSource'][0]['cid']=o
    a['resultfilters']=json.dumps(f,ensure_ascii=False,separators=(',',':'))
L.change({'The Same Product on Other Orders':ch},'other orders: compared by the order, not by the line, so that a line that is not saved yet shows them too')
print([(x['controlId'][-6:],x['filterType'],x['emptyRule'],x['dynamicSource']) for x in json.loads(L.c('The Same Product on Other Orders')['advancedSetting']['resultfilters'])])

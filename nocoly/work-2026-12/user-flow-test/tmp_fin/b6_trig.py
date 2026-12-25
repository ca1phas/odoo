from fixlib import *
f=Flow('6b281f7bfde3866cd8a39fc9','FIN-B6',lane='finance')
try:
    st=[x for x in ["A document's lines change"]][0]; d=f.d(st); print(d.get('assignFieldIds'),d.get('triggerId'),d.get('operateCondition'))
    fid=sys.argv[1]
    def ch(d):
        if fid not in d['assignFieldIds']: d['assignFieldIds'].append(fid)
    f.set(st,ch); f.diff(); f.publish([st],"A document's amounts are summed again when its terms change how much tax is charged")
except BaseException as e:
    print('ERR',repr(e)[:400]); f.drop()

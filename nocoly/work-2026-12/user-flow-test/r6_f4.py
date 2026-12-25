from fixlib import *
j=Sheet('Journals','FIN-B7','finance')
src=j.c('6aa9dabcbd43f55762c6f431'); c={k:copy.deepcopy(v) for k,v in src.items() if k not in('controlId','relationControls','sourceControl','deleteTime','lastEditTime')}
c.update(controlName='Dedicated Debit Note Sequence',alias='debit_sequence',desc="Check this box if you don't want to share the same sequence for invoices and debit notes made from this journal")
c['advancedSetting']['defsource']='[{"cid": "", "rcid": "", "staticValue": "1"}]'
i=list(j.add([c],'own number series for debit notes').values())[0]
j.change({i:{'row':8,'col':2,'size':6,'sectionId':src['sectionId']}},'placed beside the one for credit notes')
r=j.rule('6aa9dae67d58b0f44930e6d0'); k=r['ruleItems'][0]['controls']; k.append({**k[0],'controlId':i}); j.save_rule(r,'the same for the debit note series')
print(i)

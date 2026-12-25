from fixlib import *
ids=json.load(open('r6_ids.json')); new=open('r6_einv_new.js').read(); old=open('r6_einv_17dc.js').read()
MAP={'number':'Debited document number (Service)','uuid':'Debited document MyInvois ID (Service)','state':'Debited document MyInvois State (Service)','doc_name':'Debited document MyInvois document name (Service)','doc_number':'Debited document MyInvois document number (Service)'}
for wid in('6adad07bc097d7e1213817dc','6adad1e14c214f5981c58123'):
  try: f=Flow(wid,'FIN-B7','finance')
  except Stop as e: print('STOP',e); continue
  try:
    N='Check and build the e-invoice'; assert f.code(N)==old
    def ch(d):
      d['code']=new
      for k,n in MAP.items():
        src=next(i for i in d['inputDatas'] if i['name']=='orig_'+k); x=copy.deepcopy(src); x['name']='deb_'+k; x['value']=src['value'].rsplit('-',1)[0]+'-'+ids[n]+'$'; d['inputDatas'].append(x)
    f.set(N,ch); d=f.d(N); print(len(d['inputDatas']),d['inputDatas'][-1], f.code(N)==new, [c.get('controlName') or c.get('controlId') for c in d.get('controls') or []])
    f.publish([N],'a debit note goes to LHDN as 03 (self-billed 13) and names the document it debits')
  except Exception as e: print('ERR',str(e)[:600]); f.drop()

import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import requests, io, docx
W=sys.argv[1]; rid=sys.argv[2]; name=sys.argv[3]
i=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':W,'getTemplate':False,'appId':APP}); i=i.get('data',i); base=i['downLoadUrl']; me='f6e0fd6a-2667-4397-a758-e7333e49f24d'
L=s.api_call('Worksheet','GetPrintList',{'worksheetId':W}); L=L.get('data',L) if isinstance(L,dict) else L; t=[x for x in L if x['name']==name][0]; print('template',t['id'],t.get('type'))
tok=s.api_call('AppManagement','GetToken',{'worksheetId':W,'tokenType':5}); tok=tok.get('data',tok) if isinstance(tok,dict) else tok
r=s._post(base+'/ExportWord/GetWordPath',{'id':t['id'],'rowId':rid,'accountId':me,'worksheetId':W,'appId':APP,'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','t':int(time.time()*1000),'viewId':'','token':tok,'download':0},60); u=r.get('data') if isinstance(r,dict) else r
b=requests.get(u,timeout=60,verify=os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE') or True).content; d=docx.Document(io.BytesIO(b)); print('\n'.join(p.text for p in d.paragraphs if p.text.strip())); [print(' | '.join(c.text for c in r.cells)) for tb in d.tables for r in tb.rows]

"""E2E-SVC-B2: Parts of a repair offers goods only, the same two conditions as Product to Repair"""
import json,sys,copy; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
src=json.loads(Sheet('Repair Orders').c('6b20174da62994a5e39a4493')['advancedSetting']['filters']); w=Sheet('Repair Parts','E2E-SVC-B2','mrpr'); c=w.c('6b2017596833155b66a63dac'); now_=json.loads(c['advancedSetting']['filters'])
assert len(src)==2 and len(now_)==1 and now_[0]['controlId']==src[0]['controlId'], 'not as read before'
v=[x for x in Sheet('Product Variants').controls if x['controlId']==src[1]['controlId']][0]; say('second condition:',v['controlName'],'is',[o['value'] for o in v.get('options') or [] if o['key'] in src[1]['values']],'kinds',[o['value'] for o in v.get('options') or []])
if '--save' in sys.argv: w.change({'6b2017596833155b66a63dac':{'advancedSetting':{'filters':json.dumps(src,ensure_ascii=False)}}},'The picker of a part offers goods only, no services'); say('stored:',len(json.loads(w.c('6b2017596833155b66a63dac')['advancedSetting']['filters'])),'conditions')

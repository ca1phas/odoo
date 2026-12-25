from fixlib import *
L=Sheet('Leads','CRM-G6','crm'); K=L.c('Record key (Service)')['controlId']
def ch(c):
    f=json.loads(c['advancedSetting']['resultfilters']); x=f[1]['groupFilters'][0]; x['controlId']=K; x['dynamicSource'][0]['cid']=K
    c['advancedSetting']={**c['advancedSetting'],'resultfilters':json.dumps(f)}
L.change({'Similar Leads':ch},'not itself, by its record key')

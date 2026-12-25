from fixlib import *
L=Sheet('Leads','CRM-G6','crm')
def ch(c):
    f=json.loads(c['advancedSetting']['resultfilters'])
    for x in f[0]['groupFilters']: x['dataType']=2
    c['advancedSetting']={**c['advancedSetting'],'resultfilters':json.dumps(f)}
L.change({'Similar Leads':ch},'comparison as text')

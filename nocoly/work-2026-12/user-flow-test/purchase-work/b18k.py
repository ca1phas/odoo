from b18i import *
f=[{**cond(n('Vendor Key'),2,dt=2,dyn='rowid',er=3)},cond(n('Received Qty'),13,['0'],'0'),cond(n('Order Status'),2,['0a9b5b45-1744-4211-b0e2-084338acd1d6'],dt=11)]
num=lambda F: s.api_call('Worksheet','GetFilterRowsTotalNum',{'worksheetId':L.id,'appId':APP,'viewId':L.id,'filterControls':F,'searchType':1,'fastFilters':[],'navGroupFilters':[]})
A=[k for k,v in json.load(open('purchase-work/b18.names.json')).items() if 'Alpha' in v][0] if os.path.exists('purchase-work/b18.names.json') else sys.argv[1]
g=json.loads(json.dumps(f)); g[0]['dynamicSource']=[]; g[0]['value']=A; g[0]['values']=[A]
print('all three',num(g),'vendor',num(g[:1]),'received',num(g[1:2]),'status 2',num(g[2:])); g[2]['filterType']=51; print('status 51',num(g[2:]))
C.change({'On-time Delivery':{'advancedSetting':{'resultfilters':json.dumps(f,separators=(',',':'))}}},'the vendor is compared by its key')

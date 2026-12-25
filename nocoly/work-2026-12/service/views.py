import json,sys
sys.argv=[sys.argv[0]]+sys.argv[1:]
exec(open('rb.py').read().split("def main(ids)")[0])
VT={0:'table',1:'board',2:'hierarchy',3:'gallery',4:'calendar',5:'gantt',6:'detail',7:'map',8:'resource'}
for i in sys.argv[1:]:
    d=json.load(open(f'{U}/ws/{i}.json')); inf=d['info']
    print('\n##',inf['name'])
    for v in inf.get('views') or []:
        print('  VIEW',v['name'],v['viewId'],VT.get(v.get('viewType'),v.get('viewType')),'| board by',names.get(v.get('viewControl'),v.get('viewControl')),'| filter:',cond(v.get('filters')),'| quick:',[names.get(f.get('controlId'),f.get('controlId')) for f in v.get('fastFilters') or []],'| sort',[(names.get(x.get('controlId'),x.get('controlId')),x.get('isAsc')) for x in v.get('moreSort') or []],'| cols',[names.get(x,x) for x in (v.get('showControls') or v.get('displayControls') or [])][:16])

import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/g2.py').read().split("if __name__")[0])
J=json.load(open('tmp-mrp/g1w.json')); f=Flow(J['plan'],'MRPB-G1','mrp')
try:
    d=f.id('The hours of the schedules'); src=open('tmp-mrp/plan.js').read()
    def ch(x):
        x['code']=src
        if not any(i['name']=='dayHours' for i in x['inputDatas']): x['inputDatas'].append({'name':'dayHours','value':f'${d}-6b2a77ecbb0a1fd6d9c21ac1$'})
    f.set(J['k'],ch); f.publish(['When can each run?'],'a day of a schedule with only a number of hours counts around noon')
except BaseException as e: print('ERR',repr(e)[:500]); f.drop()

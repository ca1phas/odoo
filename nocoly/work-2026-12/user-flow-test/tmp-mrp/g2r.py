exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
S_=optkeys('Manufacturing Orders','State'); w=Sheet('Manufacturing Orders','MRPB-G2','mrp'); ST='6b200bba6833155b66a63a42'
r=w.rule('An order is fixed once confirmed'); it=r['ruleItems'][0]; n=len(it['controls']); it['controls']=[c for c in it['controls'] if c['controlId']!=ST]; 
tpl=copy.deepcopy(r)
if len(it['controls'])<n: w.save_rule(r,'Start stays open on a confirmed order')
if not any(x['name']=='The start is fixed once the work is over' for x in w.rules()):
    src=copy.deepcopy(w.rule('A cancelled order is closed')); q={k:v for k,v in src.items() if k not in('ruleId','updateTime','createTime','updateAccountId','createAccountId')}; q['name']='The start is fixed once the work is over'
    q['ruleItems'][0]['controls']=[dict(copy.deepcopy(q['ruleItems'][0]['controls'][0]),controlId=ST)]
    def fx(fs):
        for f in fs:
            if f.get('groupFilters'): fx(f['groupFilters'])
            elif f['controlId']=='6b200bba6833155b66a63a39': f['values']=[S_['To Close'],S_['Done'],S_['Cancelled']]; f['value']=''
    fx(q['filters']); w.save_rule(q,'Start is read-only when the order is To Close, Done or Cancelled')

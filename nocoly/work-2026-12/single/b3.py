from cj import *
KEY='6ac340af5e337edf2bf1c29d'; TOK='6ac34e7a0e590eb436fe35a5'; TAX='6aad1419bd43f55762c758ab'
MODE=sys.argv[1]; PUB=len(sys.argv)>2
W={'new':'6aab44254f2a99acac0f026f','chg':'6aab447416473257ad590b41'}[MODE]
f=Flow(W,'FINB-B3','finance')
def conds(d): return d.get('conditions') or []
def find(name,ctrl,node=None):
    for g in conds(f.d(name)):
        for c in g:
            if c['filedValue']==ctrl and (node is None or c['nodeName'].startswith(node)): return copy.deepcopy(c)
    raise Stop(f'{ctrl} not in {name}')
start=[i for i,n in f.nodes.items() if n['type']==0][0]
def txt(fid,name,op):
    c=find('The product\'s taxes (customer document)','Product','When'); c.update(filedId=fid,filedValue=name,filedTypeId=2,enumDefault=0 if fid!=TAX else 2,sourceType=0,conditionId=op,conditionValues=[],advancedSetting={}); return c
def taxempty():
    c=find('The product\'s taxes (customer document)','Product','When'); c.update(filedId=TAX,filedValue='Taxes',conditionId='8',conditionValues=[],advancedSetting={},enumDefault=2,sourceType=2); return c
SIDES=[('customer document','Income','Sales Taxes'),('vendor document','Expense','Purchase Taxes')]
def show(f):
  import io,contextlib
  b=io.StringIO()
  with contextlib.redirect_stdout(b): f.show()
  return b.getvalue()
try:
  keyf=copy.deepcopy([x for x in f.d("Write the line's taxes")['fields'] if x['fieldId']==KEY][0]); keyf['fieldValue']='product'
  touched=[]
  for side,inc,taxn in SIDES:
    S='Customer' if inc=='Income' else 'Vendor'
    pstep=f"Take the product's {taxn} ({side})"; base=f.d(pstep); taxf=copy.deepcopy([x for x in base['fields'] if x['fieldId']==TAX][0])
    # 1 the account steps write the account only
    for st in (f"Take the product's {inc} Account",f"Take the category's {inc} Account"):
      def ch(d): d['fields']=[x for x in d['fields'] if x['fieldId']!=TAX]
      f.set(st,ch); touched.append(st)
    # 2 the tax steps note that the taxes were proposed
    for st in (pstep, f"Take the account's default {taxn.lower()} ({side})"):
      def ch(d):
        if not any(x['fieldId']==KEY for x in d['fields']): d['fields'].append(copy.deepcopy(keyf))
      f.set(st,ch); touched.append(st)
    if MODE=='chg':
      for br in (f"The product's taxes ({side})",f"The account's default taxes ({side})"):
        def ch(d):
          d['conditions']=[copy.deepcopy(g)+[x] for g in d['conditions'] for x in (txt(TOK,'Remap token','8'),txt(KEY,'Taxes key','7'))]
        f.set(br,ch); touched.append(br)
  # 3 one branch after the account for the lines whose account came from the product or its category
  gw=f.add('Which account does the line take?',BRANCH,'Which taxes come with the product?',extra={'gatewayType':2,'moveType':0})
  if not gw: raise Stop('no gateway came')
  extra=2 if MODE=='chg' else 1
  for k in range(extra): f.add(gw,PATH,f'path {k}') if True else None
  paths=[i for i,n in f.nodes.items() if i in f.added and n['type']==PATH]
  import fixlib as F
  order=[m for m in re.findall(r'\(BRANCH_ITEM\) (\w{24})',__import__('subprocess') and show(f)) if m in paths]
  assert len(order)==len(paths)==2+extra, (order,paths)
  plan=[]
  if MODE=='chg': plan.append(('Only the fiscal position came: chosen taxes stay',[[txt(TOK,'Remap token','7'),txt(KEY,'Taxes key','8')]],'keep'))
  for side,inc,taxn in SIDES:
    S='Customer' if inc=='Income' else 'Vendor'
    src=conds(f.d(f"{S} document — the category's {inc} Account"))+conds(f.d(f"{S} document — the product's {inc} Account"))
    def pick(ctrl,node,op=None):
      for g in src:
        for c in g:
          if c['filedValue']==ctrl and c['nodeName'].startswith(node) and (op is None or c['conditionId']==op): return copy.deepcopy(c)
      raise Stop('no '+ctrl+' '+node)
    prod=find(f"The product's taxes ({side})",'Product','When'); inv=pick('Invoice','When'); typ=pick('Type','Get the invoice')
    pa=pick(f'{inc} Account','Get the product','7') if any(c['filedValue']==f'{inc} Account' and c['nodeName']=='Get the product' and c['conditionId']=='7' for g in src for c in g) else None
    ca=[copy.deepcopy(c) for g in src for c in g if c['filedValue']==f'{inc} Account' and c['nodeName']=="Get the product's category" and c['conditionId']=='7'][0]
    pa=[copy.deepcopy(c) for g in src for c in g if c['filedValue']==f'{inc} Account' and c['nodeName']=="Get the product" and c['conditionId']=='7'][0]
    guard=[[txt(TOK,'Remap token','8')],[txt(KEY,'Taxes key','7')]] if MODE=='chg' else [[taxempty(),copy.deepcopy(find(f"The product's taxes ({side})",taxn))]]
    plan.append((f'The {taxn} of the product ({side})',[copy.deepcopy([prod,inv,typ,acc]+g) for acc in (pa,ca) for g in guard],(side,taxn)))
  plan.append(('The taxes stay as they are',[],None))
  names=['Which taxes come with the product?']
  for pid,(nm,cond,act) in zip(order,plan):
    names.append(nm)
    def ch(d):
      if cond: d['conditions']=cond
      d['name']=nm
    f.set(pid,ch)
    if act=='keep':
      st='Forget the fiscal position token'; kf=copy.deepcopy(keyf); kf.update(fieldId=TOK,fieldValue='',isClear=True)
    elif act:
      side,taxn=act; st=f"Write the product's {taxn} ({side})"; b=f.d(f"Take the product's {taxn} ({side})")
    else: continue
    cfg={'selectNodeId':start,'fields':[kf] if act=='keep' else copy.deepcopy(b['fields'])}
    f.add(pid,ACTION,st,cfg,action='2',ws=ws_id('Invoice Lines')); names.append(st)
  # 4 the swap leaves alone what the app did not propose
  def ch(d):
    c=d['code']; o='if (stamp !== want) {'; assert c.count(o)==1
    d['code']=c.replace(o,"// an empty key: the taxes were chosen by the clerk or came with the line, they are kept\nif (stamp !== want && stamp !== '') {")
    assert not [x for x in d['inputDatas'] if x['name']=='stamp']
    n=copy.deepcopy([x for x in d['inputDatas'] if x['name']=='fpid'][0]); n['name']='stamp'; n['value']='$'+f.id('The line as filled')+'-'+KEY+'$'; d['inputDatas'].append(n)
  f.set('Swap the taxes',ch)
  print(show(f)[show(f).index('- Which taxes come'):][:1500])
  for pid,(nm,c,a) in zip(order,plan): print(f.d(pid).get('name'),'\n    ',cs(f.d(pid).get('conditions')))
  for n in names:
    try: 
      d=f.d(n); 
      if 'fields' in d: print(n,d.get('selectNodeId')==start,d.get('appId'),[(x['fieldId'],x.get('fieldValue'),x.get('fieldValueName'),x.get('isClear')) for x in d['fields']])
    except Exception as e: print(n,'ERR',str(e)[:100])
  print([ (x['name'],x['value']) for x in f.d('Swap the taxes')['inputDatas']][-2:])
  if PUB: f.publish(names+touched+['Swap the taxes','Which account does the line take?'],"Taxes chosen on a line stay; the product's taxes are proposed only while Taxes is empty (new line) or when the product changes"); f.pub=True
except BaseException as e:
  import traceback; traceback.print_exc()
finally:
  if not getattr(f,'pub',False): f.drop()

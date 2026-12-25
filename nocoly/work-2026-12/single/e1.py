from cj import *
def one(c,o,n):
  assert c.count(o)==1,(c.count(o),o[:60]); return c.replace(o,n)
def addin(d,like,m):
  r=[x for x in d['inputDatas'] if x['name']==like][0]; src=re.match(r'\$(\w+)-',r['value'])[1]
  for n,fid in m.items():
    assert not any(x['name']==n for x in d['inputDatas']); x=copy.deepcopy(r); x['name']=n; x['value']=f'${src}-{fid}$'; d['inputDatas'].append(x)
AFF='6aad104e7d58b0f449314206'; BYP='6aad104e7d58b0f449314207'; SEQ='6aad104e7d58b0f4493141fe'
PUB=len(sys.argv)>1
def book(d):
  c=d['code']
  c=one(c,"rg: at(list(input.trg), t),","rg: at(list(input.trg), t), aff: yes(at(list(input.taff), t)), aby: yes(at(list(input.taby), t)),")
  c=one(c,"// Every tax, by id.\n","// Every tax, by id. A tick box comes as \"1\" or \"1.0\".\nfunction yes(v) { return /^(1(\\.0+)?|true)$/i.test(str(v)); }\n")
  c=one(c,"lineTaxes.sort(function (a, b) { return a.seq - b.seq || a.pos - b.pos; });","lineTaxes.sort(function (a, b) { return a.seq - b.seq || (b.aff ? 1 : 0) - (a.aff ? 1 : 0) || a.pos - b.pos; });")
  c=one(c,"  var left = tax;\n","  // a tax that affects the base of the next ones raises it (Odoo account_tax.py, _propagate_extra_taxes_base), and its\n  // own item then carries those taxes and their base grids\n  var left = tax, raised = 0, raisedM = 0;\n")
  c=one(c,"C(left) : C(baseC * x.amt / 100);","C(left) : C((baseC + (x.aby ? raised : 0)) * x.amt / 100);")
  c=one(c,"ttags = tags(refund ? x.rg : x.g).join(', ');","own = tags(refund ? x.rg : x.g), after = x.aff ? share.slice(k + 1).filter(function (y) { return y.aby; }) : [];\n    after.forEach(function (y) { tags(refund ? y.rbg : y.bg).forEach(function (g) { if (own.indexOf(g) < 0) own.push(g); }); });\n    var ttags = own.join(', '), next = after.map(function (y) { return y.id; }).join(',');")
  c=one(c,"var key = x.id + '|' + tacc + '|' + ttags;","var key = x.id + '|' + tacc + '|' + ttags + (next ? '|' + next : '');")
  c=one(c,"{tax: x, account: tacc, grids: ttags, balance: 0,","{tax: x, account: tacc, grids: ttags, taxes: next, balance: 0,")
  c=one(c,"    groups[key].base += dsign * base;\n","    groups[key].base += dsign * (base + (x.aby ? raisedM : 0));\n    if (x.aff) { raised += amount; raisedM += M(amount); }\n")
  c=one(c,"base: money(g.base), taxes: '', grids: g.grids, product: ''","base: money(g.base), taxes: g.taxes, grids: g.grids, product: ''")
  d['code']=c; addin(d,'tseq',{'taff':AFF,'taby':BYP})
def prt(d):
  c=d['code']
  c=one(c,"var out = [], at = {};\n","""// a tax that affects the base of the next ones raises their share of the line's tax: 2% and then 10% share as 2 and 10.2
var seqs = list(input.seq), affs = list(input.affects), abys = list(input.affected), eff = rates.map(num);
function yes(v) { return /^(1(\\.0+)?|true)$/i.test(text(v)); }
function pct(i) { return text(kinds[i]).indexOf('Percentage') === 0; }
for (var a = 0; a < groups.length; a++) {
  if (!yes(affs[a]) || !pct(a)) continue;
  for (var b = 0; b < groups.length; b++) if (b !== a && pct(b) && yes(abys[b]) && !yes(affs[b]) && num(seqs[b]) >= num(seqs[a])) eff[b] += num(rates[b]) * num(rates[a]) / 100;
}
var out = [], at = {};
""")
  c=one(c,"indexOf('Percentage') === 0 ? num(rates[i]) : 0;","indexOf('Percentage') === 0 ? eff[i] : 0;")
  d['code']=c; addin(d,'rate',{'seq':SEQ,'affects':AFF,'affected':BYP})
for wid,fnd,step,fn,what in [('6b152b6c406cffbe8acf6637','FIN-B2','Work out the journal items',book,'A tax that affects the base of the next taxes raises their base, on the journal items too'),('6ab60da594093ab76b0e11fd','FIN-B2',"This line's tax groups",prt,'The printed tax lines share the tax with the raised base')]:
  f=Flow(wid,fnd,'finance'); ok=False
  try:
    f.set(step,fn); open('new_'+wid[-4:]+'.js','w').write(f.code(step)); print([(x['name'],x['value']) for x in f.d(step)['inputDatas']][-3:])
    if PUB: f.publish([step],what); ok=True
  finally:
    if not ok: f.drop()

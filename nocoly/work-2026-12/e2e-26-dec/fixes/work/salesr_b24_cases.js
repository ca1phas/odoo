const fs=require('fs'); const mk=p=>{const c=fs.readFileSync(p,'utf8'); return i=>new Function('input',c+'\nreturn output;')(i)};
const O=mk(__dirname+'/salesr_b24_old.js'), N=mk(__dirname+'/salesr_b24_new.js');
const J=JSON.stringify; const base={qty:'1',lf:'1',pf:'1',dname:'Chair',pname:'Chair',pcode:'',list:'100',plist:'100',cost:'60',dtype:'Product',incl:'0',rate:'10',retax:'0',date:'2026-12-27 10:00:00',disc_now:'0',token:'',priced:'',pkey:'',computed:'',invoiced:'0'};
const rule10={pl:J(['1']),other:J(['']),cat:J(['']),prod:J(['']),pref:J(['']),variant:J(['']),apply:J(['Discount']),fixed:J(['0']),disc:J(['10']),sur:J(['0']),base:J(['Sales Price']),round:J(['0']),fee:J(['0']),minm:J(['0']),maxm:J(['0']),minq:J(['0']),start:J(['']),end:J(['']),no:J(['7']),label:J(['']),ocur:J([''])};
const rule20={...rule10,pl:J(['5']),disc:J(['20'])};
const show=o=>`price ${(+o.price).toFixed(2)} disc ${o.discount} computed ${o.computed||'-'} skip ${o.skip} token ${o.token||'-'} list ${o.list||'-'}`;
// a line as it is stored after a run: what the workflow writes back (an empty computed price is stored as 0)
const after=(i,o)=>o.skip==='1'?i:{...i,price:String(+o.price),disc_now:String(+o.discount),computed:String(+(o.computed||0)),priced:o.token,pkey:o.key,rule_now:o.rule,disc_last:o.discount,list_last:o.list||''};
const run=(name,F,first,second)=>{let i={...base,...first},o=F(i),r=[show(o)]; if(second){i={...after(i,o),...second}; o=F(i); r.push(show(o));} console.log('  '+name.padEnd(4),r.join('  →  '));};
const cases=[
 ['typed 200, no list yet, then list 1 without rule',{price:'200'},{token:'1',plkey:'1'}],
 ['typed 200, no list yet, then list 1 with 10 %',{price:'200'},{token:'1',plkey:'1',...rule10}],
 ['not typed, no list yet, then list 1 with 10 %',{price:'100'},{token:'1',plkey:'1',...rule10}],
 ['typed 200, first run saw list 1 already, then its token',{price:'200',plkey:'1',...rule10},{token:'1'}],
 ['not typed, first run saw list 1 already, then its token',{price:'100',plkey:'1',...rule10},{token:'1'}],
 ['typed 200 on list 1, a person chooses list 5 (20 %)',{price:'200',plkey:'1',...rule10},{token:'5',plkey:'5',...rule20}],
 ['typed discount 3, no list, then list 1 with 10 %',{price:'100',disc_now:'3'},{token:'1',plkey:'1',...rule10}],
 ['typed discount 3, list 1 seen, then its token',{price:'100',disc_now:'3',plkey:'1',...rule10},{token:'1'}],
 ['typed discount 3 on list 1, a person chooses list 5',{price:'100',disc_now:'3',plkey:'1',...rule10},{token:'5',plkey:'5',...rule20}],
 ['old line (no note), typed 200, a person chooses list 5',{price:'200',plkey:'1',...rule10},{token:'5',plkey:'5',list_last:'',...rule20}],
 ['typed 200, no list, token 1 and quantity 3 at once',{price:'200'},{token:'1',plkey:'1',qty:'3',...rule10}],
 ['typed 200, first run comes with the token already',{price:'200',token:'1',plkey:'1',...rule10}],
 ['combo line on list 1',{price:'0',ptype:'Combo',plkey:'1',...rule10}],
 ['invoiced line, a person chooses list 5',{price:'200',plkey:'1',...rule10},{token:'5',plkey:'5',invoiced:'1',...rule20}]];
for(const [n,a,b] of cases){console.log(n); run('old',O,a,b); run('new',N,a,b);}
console.log('--- zero');
for(const [n,a,b] of [['typed 0.00, no list, then list 1',{price:'0'},{token:'1',plkey:'1',...rule10}],['no price at all, no list, then list 1',{price:''},{token:'1',plkey:'1',...rule10}],['product without a price, list 1 gives 50 fixed',{price:'0',list:'0',plist:'0',plkey:'1',...rule10,apply:J(['Fixed Price']),fixed:J(['50'])}],['typed 0.00, then quantity 3',{price:'0',plkey:'1'},{qty:'3'}],['typed 0.00, a person chooses list 5',{price:'0',plkey:'1'},{token:'5',plkey:'5',...rule20}]]){console.log(n); run('old',O,a,b); run('new',N,a,b);}
const TO=mk(__dirname+'/salesr_tax_old.js'),TN=mk(__dirname+'/salesr_tax_new.js'); console.log('--- taxes');
const tb={vkey:'V',fpid:J([]),stamp:'',now_ids:J(['g10']),now_rate:'10',pos_ids:J([]),pos_keys:J([]),pos_amt:J([]),pos_kind:J([]),prod_ids:J(['g10']),prod_n:J(['0']),prod_amt:J(['10']),prod_kind:J(['Percentage']),prod_active:J(['1'])};
const exp={fpid:J(['3']),pos_ids:J(['z0']),pos_keys:J(['g10']),pos_amt:J(['0']),pos_kind:J(['Percentage'])}, dom={fpid:J(['1']),pos_ids:J(['g10','s8']),pos_keys:J(['','']),pos_amt:J(['10','8']),pos_kind:J(['Percentage','Percentage'])};
const tl=(F,steps)=>{let i={...tb},r=[]; for(const st of steps){i={...i,...st}; const o=F(i); r.push(`${o.ids||'none'} ${o.rate}% swap ${o.swap} changed ${o.changed} key ${o.key}`); if(o.swap==='1') i={...i,now_ids:J(o.ids?o.ids.split(','):[]),now_rate:o.rate,stamp:o.key};} return r.join('  →  ');};
for(const [n,...st] of [['own tax, then domestic',{},dom],['own tax, export at once',exp],['own tax, then export',{},exp],['typed 8 %, then domestic',{now_ids:J(['s8']),now_rate:'8'},dom],['typed 8 %, domestic at once',{now_ids:J(['s8']),now_rate:'8',...dom}],['typed 8 %, then domestic, then a person takes export',{now_ids:J(['s8']),now_rate:'8'},dom,exp],['typed 8 %, then another product',{now_ids:J(['s8']),now_rate:'8',...dom},{vkey:'W'}],['no tax at all, domestic',{now_ids:J([]),now_rate:'0',...dom}],['product with an archived tax beside its own',{now_ids:J(['old','g10']),now_rate:'16',prod_ids:J(['old','g10']),prod_n:J(['0','0']),prod_amt:J(['6','10']),prod_kind:J(['Percentage','Percentage']),prod_active:J(['0','1'])}]]) {console.log(n); console.log('  old',tl(TO,st)); console.log('  new',tl(TN,st));}

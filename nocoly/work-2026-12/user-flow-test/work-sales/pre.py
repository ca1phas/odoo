import json,sys
d=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/flows/sales.json'))
f=[x for x in d['flows'] if x['id']==sys.argv[1]][0]
print('const FL='+json.dumps({'id':f['id'],'steps':[[s['do'],s['expect']] for s in f['steps']]},ensure_ascii=False)+';')
print(r'''
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const st=async(no,seen,res,note)=>log(await ems.step(FL.id,no,FL.steps[Math.floor(no)-1][0],FL.steps[Math.floor(no)-1][1],seen,res,note||''));
const J=x=>JSON.stringify(x);
const LF=['Sequence','Display Type','Product','Description','Quantity','Unit','Unit Price','Discount','Taxes','Subtotal','Tax Amount','Total','Quantity Delivered','Quantity To Invoice','Quantity Invoiced','Lead Time'];
const lines=async(id,f)=>{const r=await api.related('Orders',id,'Order Lines',f||LF);return r;};
const OF=['Number','Status','Invoice Status','Delivery Status','Untaxed Amount','Tax','Total'];
const ord=async(id,f)=>api.get('Orders',id,f||OF);
const T=async(n,f)=>{try{const r=await f();return r;}catch(e){log('!! '+n+': '+String(e.message).split('\n')[0].slice(0,300));await ems.shot('fail-'+n).catch(()=>{});return {failed:String(e.message).split('\n')[0]};}};
''')
print(r'''
if(!ems._p1){ const orig=ems.pickRelation; ems._p1=1; ems.pickRelation=async function(b,c,v){ const many=Array.isArray(v)?v:[v]; for(const one of many){ let e; for(let i=0;i<5;i++){ try{ await orig.call(ems,b,c,one); e=null; break; }catch(x){ e=x; if(!/does not offer|does not list|Timeout/.test(x.message)) throw x; await sl(900*(i+1)); } } if(e) throw e; } }; }
''')
print(r'''
if(!ems._p2){ const sn=ems.startNew; ems._p2=1; ems.startNew=async function(ws,view){ if(ws) await ems.list(ws,view); let e; for(let i=0;i<14;i++){ try{ await sn.call(ems); await sl(700); return true; }catch(x){ e=x; if(!/New button|Timeout/.test(x.message)) throw x; await sl(1300); } } throw e; }; }
''')
print(r'''
// open a price list, type one new rule, save, tell what was said, and throw the change away
const badRule=async(id,name,vals)=>{ const o={ws:'Price Rules'}; await ems.open('Pricelists',id); const {loc}=await ems.item('Rules'); await loc.locator('.addRowByLine').first().click(); await sl(600); await ems.openRow('Rules','last'); const got={}; for(const [k,v] of Object.entries(vals)) { try{ got[k]=await ems.set(k,v,o);}catch(e){got[k]='!! '+e.message.slice(0,80);} } const inRow=await ems.formErrors().catch(()=>[]); await ems.shot('S02-2-'+name+'-row'); await ems.closeRow().catch(()=>{}); await sl(400); const r=await ems.save(); const txt=await page.locator('.hap-modal:visible, .mdModal:visible').last().innerText().catch(()=>''); const seen=[...inRow,...(r.errors||[]),...(r.messages||[]),txt.replace(/\s+/g,' ').slice(0,200)]; await ems.shot('S02-2-'+name); log(name, J({ok:r.ok,got,seen}).slice(0,700)); await page.locator('button').filter({hasText:/^Edit Now$/}).last().click({timeout:1500}).catch(()=>{}); await ems.discard().catch(()=>{}); return r.ok; };
''')
print(r'''
// a single relation that already has a value: take it off first (a click on the value opens the linked record)
if(!ems._p4){ const pr=ems.pickRelation; ems._p4=1; ems.pickRelation=async function(b,c,v){ if(v!==''&&v!==null&&c.enumDefault===1){ const s=b.locator('.hap-select').first(); if(await s.count()&&await s.locator('.hap-select-content-has-value').count()&&await s.locator('.hap-select-clear').count()){ await s.hover().catch(()=>{}); await s.locator('.hap-select-clear').click({timeout:3000}).catch(()=>{}); await sl(500); } } return pr.call(ems,b,c,v); }; }
''')
print(r'''
const TF=['Reference','6ac313b75e337edf2bf1ba0a','Operation Type','Contact','Source Location','Destination Location','Scheduled Date','Source Document','Sales Order','Responsible','Carrier','Tracking Reference','Weight','Shipping Cost','Backorder Of','Return Of','Effective Date'];
const tr=(id,f)=>api.get('Transfer',id,f||TF);
const MF=['Product','Demand','Quantity','Unit','6ac322a60e590eb436fe2d95','Reserved Quantity','6ac327555e337edf2bf1bf4c','6ac327555e337edf2bf1bf48'];
const mvs=async(id,f)=>{const r=await api.related('Transfer',id,'6ac327555e337edf2bf1bf5d',f||MF); return r;};
const m3=l=>l.map(x=>[(x.Product||'').replace('TEST UAT SALES ',''),x.Demand,x.Quantity,x.Unit,x['6ac322a60e590eb436fe2d95'],x['Reserved Quantity']].join(' / '));
const dels=(id,f)=>api.related('Orders',id,'Deliveries',f||['Reference','6ac313b75e337edf2bf1ba0a','Contact','Source Location','Destination Location','Scheduled Date','Source Document','Return Of','Backorder Of']);
const brief=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>v!==''&&v!==null&&v!==undefined));
''')
print(r'''
const IF=['Number','6aa9f847e54d2a34fa4dfeef','Type','Customer / Vendor','Delivery Address','Invoice Date','Due Date','Delivery Date','Accounting Date','Payment Terms','Journal','Customer Reference','Source Document','Untaxed Amount','Tax','Total','Amount Due','Payment Status','Currency','MyInvois State','Fiscal Position','Salesperson','Payment Reference'];
const iv=(id,f)=>api.get('Invoices',id,f||IF);
const ivl=(id,f)=>api.related('Invoices',id,'6aaa2baae43d174ab3749de9',f||undefined);
const invs=(oid,f)=>api.related('Orders',oid,'Invoices',f);
''')

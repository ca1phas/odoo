const fs=require('fs'); let base=JSON.parse(fs.readFileSync('../finb/lock/in.json')); if(Array.isArray(base)) base=Object.fromEntries(base.map(x=>[x.name,x.value]));
const run=(f,inp)=>{const RD=Date; const F=new Function('input','require','crypto','Buffer','Date',"var output;\n"+fs.readFileSync(f,'utf8')+"\nreturn output;"); class D extends RD{constructor(...a){a.length?super(...a):super(1798187000000)}}; D.now=()=>1798187000000; return F(JSON.parse(JSON.stringify(inp)),require,require('crypto'),Buffer,D);};
const O='r6_einv_17dc.js',N='r6_einv_new.js';
const cases={invoice:{type:'Customer Invoice',status:'Posted'},credit:{type:'Customer Credit Note',status:'Posted',orig_number:'INV/1',orig_uuid:'U1',orig_state:'Valid'},bill:{type:'Vendor Bill',status:'Posted'}};
for(const [k,v] of Object.entries(cases)){const i={...base,...v}; const a=run(O,i),b=run(N,i); console.log(k,'same',JSON.stringify(a)===JSON.stringify(b),b.ok,b.type_code,b.type_name,(b.errors||'').slice(0,200));}
const show=(k,v)=>{const b=run(N,{...base,...v}); let r=b.document?JSON.parse(b.document):null; const g=r&&JSON.stringify(r).match(/"BillingReference":.{0,260}/); const t=r&&JSON.stringify(r).match(/"InvoiceTypeCode":.{0,60}/); console.log(k,b.ok,b.type_code,b.type_name,b.errors,t&&t[0],g&&g[0]);};
show('debit valid',{type:'Customer Invoice',status:'Posted',deb_number:'TFS/1',deb_uuid:'UU1',deb_state:'Valid',deb_doc_name:'TFS/1',deb_doc_number:'TFS/1',orig_doc_invoices:''});
show('debit orig not sent',{type:'Customer Invoice',status:'Posted',deb_number:'TFS/1',deb_uuid:'',deb_state:'',deb_doc_name:'',deb_doc_number:''});
show('bill debit',{type:'Vendor Bill',status:'Posted',deb_number:'TFP/1',deb_uuid:'UU2',deb_state:'Valid',deb_doc_name:'TFP/1',deb_doc_number:'V-9'});

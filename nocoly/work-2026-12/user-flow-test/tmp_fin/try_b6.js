const fs=require('fs'); const run=(f,i)=>new Function('input','var output;'+fs.readFileSync('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp_fin/'+f,'utf8')+';return output')(i);
const base={type:'Customer Invoice',inv:'2026-12-25',acc:'2026-12-25',due:'2026-12-25',today:'2026-12-25 10:00:00',pid:'P',prec:'REC',ppay:'PAY',payref:'X1',cur:'',closs:'LOSS',cgain:'GAIN',terms:'T',tlval:['Percent'],tlamt:['100'],tlafter:['30'],tldelay:['Days after invoice date'],tlnext:[''],
 tid:['A','B','F'],tname:['8% S','10%','fix'],tcomp:['Percentage','Percentage','Fixed'],tamt:['8','10','5'],tseq:['1','2','3'],tbg:['+B8','+B10',''],tg:['+T8','+T10',''],trbg:['-B8','-B10',''],trg:['-T8','-T10',''],taff:['','',''],taby:['1','1','1'],tacc:['TAX','TAX','TAX'],tracc:['TAX','TAX','TAX'],
 lid:['l1','l2'],lname:['a','b'],lqty:['10','1'],lacc:['INC','INC'],lprod:['p','q'],lseq:['10','20'],lcount:'2'};
const cases={
 'plain, one tax':{lsub:['1000','50.05'],ltot:['1080','54.05'],ltax:['["A"]','["A"]'],epd:'',epct:'2',emode:'On early payment'},
 'on early payment':{lsub:['1000','50.05'],ltot:['1080','54.05'],ltax:['["A"]','["A"]'],epd:'1',epct:'2',emode:'On early payment'},
 'never':{lsub:['1000','50.05'],ltot:['1080','54.05'],ltax:['["A"]','["A"]'],epd:'1',epct:'2',emode:'Never'},
 'two taxes, affects':{taff:['1','',''],lsub:['1000','50.05'],ltot:['1188','55.06'],ltax:['["A","B"]','["B"]'],epd:'',epct:'2',emode:'Never'},
 'ALWAYS 2%':{lsub:['1000','50'],ltot:['1078.40','50'],ltax:['["A"]','[]'],epd:'1',epct:'2',emode:'Always (upon invoice)'},
 'ALWAYS credit note':{type:'Customer Credit Note',lsub:['1000','50'],ltot:['1078.40','50'],ltax:['["A"]','[]'],epd:'1',epct:'2',emode:'Always (upon invoice)'},
 'ALWAYS bill, two taxes USD':{type:'Vendor Bill',cur:'USD',curkey:'U',rate:'4.5',cround:'0.01',lsub:['100','50'],ltot:['117.64','53.92'],ltax:['["A","B"]','["A"]'],epd:'1',epct:'2',emode:'Always (upon invoice)'},
};
for(const k in cases){const i={...base,...cases[k]};const o=JSON.stringify(run('book_live.js',i)),n=run('book_b6.js',i);
 if(k.startsWith('ALWAYS')){console.log('==',k,n.error||'ok','Dr',n.debit,'Cr',n.credit,'early',n.eamount,'untaxed',n.untaxedmyr,'tax',n.taxmyr,'total',n.totalmyr);n.items.forEach(x=>console.log('  ',x.account,x.name,'Dr',x.debit,'Cr',x.credit,x.base,x.taxes,x.grids,x.amtc));console.log('  e',n.elines)}
 else console.log(k, o===JSON.stringify(n)?'SAME as before':'DIFFERENT');}

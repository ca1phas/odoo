const fs=require('fs'); const run=(f,i)=>new Function('input','var output;'+fs.readFileSync('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp_fin/'+f,'utf8')+';return output')(i);
const base={type:'Customer Invoice',inv:'2026-12-25',acc:'2026-12-25',due:'2026-12-25',today:'2026-12-25 10:00:00',pid:'P',prec:'REC',ppay:'PAY',payref:'X1',cur:'',closs:'LOSS',cgain:'GAIN',terms:'T',tlval:['Percent'],tlamt:['100'],tlafter:['30'],tldelay:['Days after invoice date'],tlnext:[''],
 tid:['A','B','F'],tname:['8% S','10%','fix'],tcomp:['Percentage','Percentage','Fixed'],tamt:['8','10','5'],tseq:['1','2','3'],tbg:['+B8','+B10',''],tg:['+T8','+T10',''],trbg:['-B8','-B10',''],trg:['-T8','-T10',''],taff:['','',''],taby:['1','1','1'],tacc:['TAX','TAX','TAX'],tracc:['TAX','TAX','TAX'],
 lid:['l1','l2'],lname:['a','b'],lqty:['10','1'],lacc:['INC','INC'],lprod:['p','q'],lseq:['10','20'],lcount:'2'};
const two={tlval:['Percent','Percent'],tlamt:['30','70'],tlafter:['0','30'],tldelay:['Days after invoice date','Days after invoice date'],tlnext:['','']};
const L=(a)=>({lid:['l'],lname:['a'],lqty:['1'],lacc:['INC'],lprod:['p'],lseq:['1'],lcount:'1',lsub:[a],ltot:[a],ltax:['[]']});
const cases={'30/70 no method':{...two,...L('123.45')},'one term no method':L('123.45'),'early, no method':{...L('123.45'),epd:'1',epct:'2',emode:'Never'},
 'R 30/70 5 sen nearest':{...two,...L('123.45'),rstep:'0.05',rhow:'Nearest'},'R 30/70 up':{...two,...L('123.45'),rstep:'0.05',rhow:'Up'},'R 30/70 down credit note':{...two,...L('123.45'),type:'Customer Credit Note',rstep:'0.05',rhow:'Down'},
 'R exact stays':{...two,...L('123.50'),rstep:'0.05',rhow:'Up'},'R early 2%':{...L('123.45'),epd:'1',epct:'2',emode:'Never',rstep:'0.05',rhow:'Nearest'},
 'R USD':{...two,...L('123.45'),cur:'USD',curkey:'U',rate:'4.5',cround:'0.01',rstep:'0.05',rhow:'Nearest'}};
for(const k in cases){const i={...base,...cases[k]};const o=JSON.stringify(run('book_b6.js',i)),n=run('book_b4.js',i);
 if(k.startsWith('R ')){console.log('==',k,n.error||'ok','Dr',n.debit,'Cr',n.credit,'early',n.eamount,'untaxed',n.untaxedmyr,'tax',n.taxmyr,'total',n.totalmyr);n.items.forEach(x=>console.log('  ',x.account,x.name,'Dr',x.debit,'Cr',x.credit,x.base,x.taxes,x.grids,x.amtc));console.log('  e',n.elines)}
 else console.log(k, o===JSON.stringify(n)?'SAME as before':'DIFFERENT');}

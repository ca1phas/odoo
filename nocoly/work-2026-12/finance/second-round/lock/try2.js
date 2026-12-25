const f=require('../../fin/confirm_step.js');const b={mode:'confirm',state:'Draft',name:'Draft',partner:'x',total:'108',lines:'108',products:'1',noacc:'0',today:'2026-12-25 02:15:00',hastax:'1'};
const t=(n,o)=>console.log(n,JSON.stringify(f({...b,...o})).slice(0,120));
t('sale 28 Sep, global 30 Sep',{type:'Customer Invoice',jtype:'Sales',inv:'2026-09-28',acc:'2026-09-28',glock:'2026-09-30'});
t('bill 28 Sep, global 30 Sep',{type:'Vendor Bill',jtype:'Purchase',inv:'2026-09-28',acc:'2026-09-28',glock:'2026-09-30'});
t('sale two locks',{type:'Customer Invoice',jtype:'Sales',inv:'2026-08-28',acc:'2026-08-28',glock:'2026-09-30',slock:'2026-10-31'});

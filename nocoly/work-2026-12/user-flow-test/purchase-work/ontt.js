const c=require('fs').readFileSync(__dirname+'/ont.js','utf8');const f=new Function('input','var output;'+c+'\nreturn output;');
const b={factor:'1',got:'["5"]',gotSizes:'["1"]',back:'',backSizes:'',before:'0',today:'2026-12-25 13:00'};
for(const x of [{planned:'2026-12-19 09:00',own:'2026-12-26 09:00'},{planned:'2026-12-19 09:00',own:''},{planned:'2026-12-19',own:'2026-12-25'},{planned:'2026-12-26',own:'2026-12-24'},{planned:'',own:''}])console.log(JSON.stringify(x),JSON.stringify(f({...b,...x})));

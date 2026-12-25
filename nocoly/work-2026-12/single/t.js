const c=require('fs').readFileSync('/tmp/claude-0/s/904649822862/scratchpad/uat/svc3_dates.js','utf8');
const run=i=>new Function('input','var output;'+c+';return output')(i);
const T={mode:'dates',today:9863,tstart:'2027-01-01',tend:'2027-01-31'};
console.log(run({...T,start:'2027-02-01',end:'',copy:'0'}),run({...T,start:'',end:'',copy:''}),run({...T,start:'',end:'',copy:'1'}));

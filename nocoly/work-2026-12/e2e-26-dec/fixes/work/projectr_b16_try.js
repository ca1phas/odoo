const cases=[
 ['one allocation until 31/12/2026, asks 30/12 to 04/01',{name:'Ali',type:'Annual Leave',byday:'9861:8,9862:8,9863:8,9866:8',first:9861,last:9866,starts:'["9500"]',ends:'["9862"]',unit:'Day'}],
 ['only one day open',{name:'Ali',type:'Annual Leave',byday:'9861:8,9862:8,9866:8',starts:'["9500"]',ends:'["9862"]',unit:'Day'}],
 ['none at all',{name:'Ali',type:'Annual Leave',byday:'9861:8',starts:'[]',ends:'[]',unit:'Day'}],
 ['none, empty inputs',{name:'Ali',type:'Annual Leave',byday:'',first:'9861',last:'9862',starts:'',ends:'',unit:'Day'}],
 ['two gaps',{name:'Ali',type:'Annual Leave',byday:'9861:8,9862:8,9866:8,9867:8,9868:8',starts:'["9500","9867"]',ends:'["9861","9867"]',unit:'Day'}],
 ['all days valid, too few left',{name:'Ali',type:'Annual Leave',byday:'9861:8,9862:8,9866:8',starts:'["9500","9863"]',ends:'["9862","0"]',unit:'Hours'}]];
const code=require('fs').readFileSync(0,'utf8'); for(const [n,i] of cases){ const o=new Function('input','var output;'+code+';return output;')(i); console.log('-',n,'\n   ',JSON.stringify(o.why),'\n   ',JSON.stringify(o.tell)); }
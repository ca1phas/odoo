const fs=require('fs');const code=fs.readFileSync(__dirname+'/who.js','utf8');
const F=Object.getPrototypeOf(async function(){}).constructor;const p=n=>String(n).padStart(2,'0');
const m=ms=>{const d=new Date(Date.now()-ms+8*3600e3);return `${d.getUTCFullYear()}-${p(d.getUTCMonth()+1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;};
(async()=>{for(const [t,made] of [['just made',m(0)],['made an hour ago',m(3600e3)]]){const input={a_key:'["K"]',a_path:'["X/Stock"]',a_qty:'["5"]',a_bf:'["1"]',id_5883d:'["r"]',m_id:'["m"]',m_key:'["K"]',m_path:'["X/Stock"]',m_dem:'["5"]',m_qty:'["0"]',m_f:'["1"]',m_to:'["T1"]',m_pri:'["Normal"]',m_due:'["2026-12-25"]',m_made:JSON.stringify([made]),m_for:'["-"]',m_touch:JSON.stringify([m(3600e3)])};
const t0=Date.now();const o=await new F('input','var output;'+code+'\nreturn output;')(input);console.log(t,Date.now()-t0+' ms',Object.keys(o).join(),o.go,JSON.stringify(o.items),o.info);}})();

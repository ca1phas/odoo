import fs from 'fs';
const code=fs.readFileSync('/tmp/claude-0/s/904649822862/scratchpad/uat/work_hr/g2phone.js','utf8');
const f=p=>{let output;const input={phone:p};eval(code.replace(/\bconst /g,'var ').replace(/^output/m,'output'));return output.phone};
for(const p of ['03-5555 0633 ext 12','+60 3-5555 0633','+6535550633','','03-5555 0633 / 0634','03-5555 0633 x12','12-34 ext 5','(03) 5555 0633','03-5555 0633, 012-3456789']) console.log(JSON.stringify(p),'->',JSON.stringify(f(p)));

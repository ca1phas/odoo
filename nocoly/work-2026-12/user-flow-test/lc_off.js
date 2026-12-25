const fs=require('fs'); const code=fs.readFileSync('lc_parent_code.js','utf8');
const input=JSON.parse(fs.readFileSync('lc_parent_in.json','utf8')); let output; eval(code); console.log(JSON.stringify(output));

import http from 'node:http'; import fs from 'node:fs';
http.createServer((q,r)=>{ r.writeHead(200,{'content-type':'application/javascript','access-control-allow-origin':'*','cache-control':'no-store'}); fs.createReadStream('/tmp/claude-0/s/904649822862/scratchpad/deck/plugin/dist/bundle.js').pipe(r); }).listen(3377);
setTimeout(()=>process.exit(0),1800000);
